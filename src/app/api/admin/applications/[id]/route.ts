import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { moveApplications, PipelineError } from '@/lib/pipeline';
import { noteSelect } from '@/lib/application-notes';

type Ctx = { params: Promise<{ id: string }> };

const detailSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  githubUrl: true,
  linkedinUrl: true,
  consentAt: true,
  source: true,
  addedBy: true,
  currentStatus: true,
  emailSent: true,
  emailError: true,
  createdAt: true,
  job: {
    select: {
      id: true,
      title: true,
      slug: true,
      startDate: true,
      duration: true,
      compensation: true,
      workplaceType: true,
      location: true,
      officeAddress: true,
    },
  },
  resume: { select: { fileName: true, mimeType: true, size: true, sha256: true } },
  statusHistory: { orderBy: { createdAt: 'asc' as const } },
  notes: { orderBy: { createdAt: 'desc' as const }, select: noteSelect },
};

// GET /api/admin/applications/[id] - one application with history (CV metadata only)
export async function GET(_request: NextRequest, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const application = await prisma.jobApplication.findUnique({
    where: { id: (await params).id },
    select: detailSelect,
  });
  if (!application) return NextResponse.json({ error: 'Application not found' }, { status: 404 });
  return NextResponse.json(application);
}

// PATCH /api/admin/applications/[id] - change stage, optionally emailing the applicant
// Body: { status, comment?, email?: { subject, body } }
export async function PATCH(request: NextRequest, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = (await params).id;
  const { status, comment, email } = await request.json();
  try {
    const [result] = await moveApplications({
      ids: [id],
      status,
      comment,
      email,
      sender: { email: session.user.email ?? '', name: session.user.name ?? 'The CosmoBits team' },
    });
    const application = await prisma.jobApplication.findUnique({ where: { id }, select: detailSelect });
    return NextResponse.json({ application, result });
  } catch (error) {
    if (error instanceof PipelineError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('Error updating application:', error);
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 });
  }
}
