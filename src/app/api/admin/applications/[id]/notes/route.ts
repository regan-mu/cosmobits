import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { noteSelect, parseNote } from '@/lib/application-notes';

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/applications/[id]/notes - add a note. Body: { kind, body }
export async function POST(request: NextRequest, { params }: Ctx) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const note = parseNote(await request.json().catch(() => null));
  if ('error' in note) return NextResponse.json({ error: note.error }, { status: 400 });

  const application = await prisma.jobApplication.findUnique({
    where: { id: (await params).id },
    select: { id: true, currentStatus: true },
  });
  if (!application) return NextResponse.json({ error: 'Application not found' }, { status: 404 });

  const created = await prisma.applicationNote.create({
    data: {
      applicationId: application.id,
      kind: note.kind,
      body: note.body,
      stage: application.currentStatus,
      authorEmail: session.user.email,
      authorName: session.user.name ?? null,
    },
    select: noteSelect,
  });
  return NextResponse.json(created, { status: 201 });
}
