import { z } from 'zod';
import { sanitizeDescription } from '@/lib/sanitize';

export const NOTE_KINDS = ['NOTE', 'CV_REVIEW', 'QUESTION', 'INTERVIEW'] as const;

export const noteSelect = {
  id: true,
  kind: true,
  body: true,
  stage: true,
  authorEmail: true,
  authorName: true,
  createdAt: true,
  editedAt: true,
} as const;

const schema = z.object({
  kind: z.enum(NOTE_KINDS),
  body: z.string().max(100_000, 'This note is too long'),
});

/** Validate and sanitise a note from the admin. Returns an error message or the clean values. */
export function parseNote(input: unknown): { error: string } | { kind: (typeof NOTE_KINDS)[number]; body: string } {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid note' };
  const body = sanitizeDescription(parsed.data.body);
  if (!body.replace(/<[^>]*>/g, '').trim()) return { error: 'The note is empty' };
  return { kind: parsed.data.kind, body };
}
