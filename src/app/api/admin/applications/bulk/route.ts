import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { moveApplications, PipelineError } from '@/lib/pipeline';

// POST /api/admin/applications/bulk - move several applications to one stage.
// Body: { ids: string[], status, comment?, email?: { subject, body } }. {{firstName}} etc. are filled per applicant.
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { ids, status, comment, email } = await request.json();
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string')) {
    return NextResponse.json({ error: 'ids must be a list' }, { status: 400 });
  }

  try {
    const results = await moveApplications({
      ids: [...new Set(ids as string[])],
      status,
      comment,
      email,
      sender: { email: session.user.email ?? '', name: session.user.name ?? 'The CosmoBits team' },
    });
    return NextResponse.json({ results });
  } catch (error) {
    if (error instanceof PipelineError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('Bulk update failed:', error);
    return NextResponse.json({ error: 'Failed to update applications' }, { status: 500 });
  }
}
