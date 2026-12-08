import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { Prisma } from '@/generated/prisma/client';
import { closedReason, isLive, revalidateCareers } from '@/lib/jobs';
import { jobData, jobInputSchema } from '@/lib/job-input';

// GET /api/admin/jobs - every job with its application count and public state
export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const jobs = await prisma.jobPost.findMany({
    orderBy: [{ updatedAt: 'desc' }],
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      employmentType: true,
      workplaceType: true,
      maxApplications: true,
      closesAt: true,
      closedReason: true,
      publishedAt: true,
      updatedAt: true,
      _count: { select: { applications: true } },
    },
  });

  const now = new Date();
  return NextResponse.json({
    jobs: jobs.map(({ _count, ...job }) => ({
      ...job,
      applicationCount: _count.applications,
      live: isLive(job, _count.applications, now),
      closedReason: closedReason(job, _count.applications, now),
    })),
  });
}

// POST /api/admin/jobs - create a job
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = jobInputSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid job' }, { status: 400 });
  }
  const data = jobData(parsed.data);
  if (!data.slug) return NextResponse.json({ error: 'The title needs at least one letter or number.' }, { status: 400 });

  try {
    const job = await prisma.jobPost.create({
      data: {
        ...data,
        status: parsed.data.status,
        publishedAt: parsed.data.status === 'OPEN' ? new Date() : null,
        closedReason: parsed.data.status === 'CLOSED' ? 'MANUAL' : null,
        createdBy: session.user.email ?? null,
      },
      select: { id: true, slug: true },
    });
    revalidateCareers(job.slug);
    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: `Another job already uses the link /careers/${data.slug}.` }, { status: 409 });
    }
    console.error('Error creating job:', error);
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 });
  }
}
