import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getResume } from '@/lib/resume-storage';

// GET /api/admin/applications/[id]/resume - download the CV (admins only, never cached)
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const file = await getResume((await params).id);
  if (!file) return NextResponse.json({ error: 'CV not found' }, { status: 404 });

  return new NextResponse(Buffer.from(file.data), {
    headers: {
      'Content-Type': file.mimeType,
      'Content-Length': String(file.size),
      // Always a download, never rendered in the admin's origin
      'Content-Disposition': `attachment; filename="${file.fileName.replace(/"/g, '')}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  });
}
