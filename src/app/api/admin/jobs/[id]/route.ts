import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Prisma } from '@/generated/prisma/client';
import { closedReason, isLive, revalidateCareers } from '@/lib/jobs';
import { fromNairobiDate, jobData, jobInputSchema } from '@/lib/job-input';

type Ctx = { params: Promise<{ id: string }> };

// GET /api/admin/jobs/[id] - one job in the shape the admin form edits
export async function GET(_request: NextRequest, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const job = await prisma.jobPost.findUnique({
    where: { id: (await params).id },
    include: { _count: { select: { applications: true } } },
  });
  if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

  const { _count, startDate, closesAt, ...rest } = job;
  return NextResponse.json({
    ...rest,
    startDate: fromNairobiDate(startDate, false),
    closesAt: fromNairobiDate(closesAt, true),
    applicationCount: _count.applications,
    live: isLive(job, _count.applications),
    closedReason: closedReason(job, _count.applications),
  });
}

// PATCH /api/admin/jobs/[id] - save the whole form
export async function PATCH(request: NextRequest, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = (await params).id;
  const existing = await prisma.jobPost.findUnique({
    where: { id },
    select: { slug: true, status: true, publishedAt: true, closedReason: true },
  });
  if (!existing) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

  const parsed = jobInputSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid job' }, { status: 400 });
  }
  const data = jobData(parsed.data);
  if (!data.slug) return NextResponse.json({ error: 'The title needs at least one letter or number.' }, { status: 400 });

  // The link is fixed once a job has been published, so shared links keep working
  if (existing.publishedAt && data.slug !== existing.slug) data.slug = existing.slug;

  const status = parsed.data.status;
  const statusChanged = status !== existing.status;

  try {
    const job = await prisma.jobPost.update({
      where: { id },
      data: {
        ...data,
        status,
        publishedAt: status === 'OPEN' && !existing.publishedAt ? new Date() : existing.publishedAt,
        closedReason:
          status === 'CLOSED' ? (statusChanged ? 'MANUAL' : existing.closedReason) : null,
      },
      select: { id: true, slug: true },
    });
    revalidateCareers(job.slug);
    if (existing.slug !== job.slug) revalidateCareers(existing.slug);
    return NextResponse.json(job);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: `Another job already uses the link /careers/${data.slug}.` }, { status: 409 });
    }
    console.error('Error updating job:', error);
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 });
  }
}

// DELETE /api/admin/jobs/[id] - only while nobody has applied; otherwise close it
export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = (await params).id;
  const job = await prisma.jobPost.findUnique({
    where: { id },
    select: { slug: true, _count: { select: { applications: true } } },
  });
  if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  if (job._count.applications > 0) {
    return NextResponse.json(
      { error: 'This job has applications, so it can only be closed, not deleted.' },
      { status: 409 },
    );
  }

  await prisma.jobPost.delete({ where: { id } });
  revalidateCareers(job.slug);
  return NextResponse.json({ success: true });
}
