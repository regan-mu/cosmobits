import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { ApplicationStatus } from '@/generated/prisma/enums';

type Ctx = { params: Promise<{ id: string }> };

const detailSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  githubUrl: true,
  linkedinUrl: true,
  consentAt: true,
  currentStatus: true,
  emailSent: true,
  emailError: true,
  createdAt: true,
  job: { select: { id: true, title: true, slug: true } },
  resume: { select: { fileName: true, mimeType: true, size: true, sha256: true } },
  statusHistory: { orderBy: { createdAt: 'asc' as const } },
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

// PATCH /api/admin/applications/[id] - change status, with an optional comment
export async function PATCH(request: NextRequest, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { status, comment } = await request.json();
  if (!(Object.values(ApplicationStatus) as string[]).includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  try {
    const application = await prisma.jobApplication.update({
      where: { id: (await params).id },
      data: {
        currentStatus: status,
        statusHistory: {
          create: {
            status,
            comment: typeof comment === 'string' && comment.trim() ? comment.trim().slice(0, 2000) : null,
            updatedBy: session.user.email || 'Admin',
          },
        },
      },
      select: detailSelect,
    });
    return NextResponse.json(application);
  } catch (error) {
    console.error('Error updating application:', error);
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 });
  }
}
