import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getResume } from '@/lib/resume-storage';

// GET /api/admin/applications/[id]/resume - the CV (admins only, never cached).
// ?inline=1 shows a PDF in the browser's viewer; everything else is a download.
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const file = await getResume((await params).id);
  if (!file) return NextResponse.json({ error: 'CV not found' }, { status: 404 });

  // Only PDFs open inline (their first bytes were checked on upload, so this can't be HTML in disguise)
  const inline = request.nextUrl.searchParams.get('inline') === '1' && file.mimeType === 'application/pdf';
  const name = file.fileName.replace(/"/g, '');

  return new NextResponse(Buffer.from(file.data), {
    headers: {
      'Content-Type': file.mimeType,
      'Content-Length': String(file.size),
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${name}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  });
}
