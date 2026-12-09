import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { noteSelect, parseNote } from '@/lib/application-notes';

type Ctx = { params: Promise<{ id: string; noteId: string }> };

/** Only the note's author may change or delete it, so the record stays trustworthy. */
async function ownNote(params: Ctx['params']) {
  const session = await auth();
  if (!session?.user?.email) return { response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  const { id, noteId } = await params;
  const note = await prisma.applicationNote.findFirst({ where: { id: noteId, applicationId: id } });
  if (!note) return { response: NextResponse.json({ error: 'Note not found' }, { status: 404 }) };
  if (note.authorEmail !== session.user.email) {
    return { response: NextResponse.json({ error: 'Only the person who wrote a note can change it' }, { status: 403 }) };
  }
  return { note };
}

// PATCH /api/admin/applications/[id]/notes/[noteId] - edit your own note. Body: { kind, body }
export async function PATCH(request: NextRequest, { params }: Ctx) {
  const found = await ownNote(params);
  if ('response' in found) return found.response;

  const note = parseNote(await request.json().catch(() => null));
  if ('error' in note) return NextResponse.json({ error: note.error }, { status: 400 });

  const updated = await prisma.applicationNote.update({
    where: { id: found.note.id },
    data: { kind: note.kind, body: note.body, editedAt: new Date() },
    select: noteSelect,
  });
  return NextResponse.json(updated);
}

// DELETE /api/admin/applications/[id]/notes/[noteId] - delete your own note
export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const found = await ownNote(params);
  if ('response' in found) return found.response;
  await prisma.applicationNote.delete({ where: { id: found.note.id } });
  return NextResponse.json({ ok: true });
}
