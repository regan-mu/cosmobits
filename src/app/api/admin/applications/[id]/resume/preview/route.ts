import { NextRequest, NextResponse } from 'next/server';
import mammoth from 'mammoth';
import sanitizeHtml from 'sanitize-html';
import { auth } from '@/lib/auth';
import { getResume } from '@/lib/resume-storage';

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

// GET /api/admin/applications/[id]/resume/preview - a .docx CV as sanitised HTML for the admin viewer.
// PDFs use ?inline=1 on the resume route instead; old .doc files can't be converted, so they're download-only.
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const file = await getResume((await params).id);
  if (!file) return NextResponse.json({ error: 'CV not found' }, { status: 404 });
  if (file.mimeType !== DOCX) {
    return NextResponse.json({ error: 'This file type can only be downloaded.' }, { status: 415 });
  }

  try {
    const { value } = await mammoth.convertToHtml({ buffer: Buffer.from(file.data) });
    const html = sanitizeHtml(value, {
      allowedTags: [
        'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's',
        'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'blockquote', 'sup', 'sub', 'img',
      ],
      allowedAttributes: { a: ['href'], img: ['src', 'alt'], td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan'] },
      // Embedded images arrive as data: URIs; nothing is fetched from elsewhere
      allowedSchemes: ['http', 'https', 'mailto'],
      allowedSchemesByTag: { img: ['data'] },
      transformTags: { a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' }) },
    });
    return NextResponse.json({ html }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('DOCX preview failed:', error);
    return NextResponse.json({ error: "This document couldn't be previewed. Download it instead." }, { status: 422 });
  }
}
