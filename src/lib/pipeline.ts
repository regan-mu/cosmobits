import { render } from '@react-email/components';
import { Resend } from 'resend';
import prisma from '@/lib/prisma';
import { sanitizeDescription } from '@/lib/jobs';
import { SITE_URL } from '@/lib/seo';
import { fillTokens, firstNameOf, unfilledBlanks, unknownTokens } from '@/lib/hiring-templates';
import { ApplicationStatus } from '@/generated/prisma/enums';
import CandidateEmail from '@/emails/CandidateEmail';

/**
 * Move one or more applications to a new stage, optionally emailing each
 * applicant a personalised copy of the same draft. The status change is always
 * saved; a failed email is recorded on the history entry and reported back.
 */

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = 'CosmoBits Technologies <hello@cosmobits.tech>';
const REPLY_TO = 'hello@cosmobits.tech';

export type MoveInput = {
  ids: string[];
  status: string;
  comment?: string | null;
  email?: { subject: string; body: string } | null;
  sender: { email: string; name: string };
};

export type MoveResult = { id: string; emailed: boolean; emailError: string | null };

export class PipelineError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function validate(input: MoveInput) {
  if (!(Object.values(ApplicationStatus) as string[]).includes(input.status)) {
    throw new PipelineError(400, 'Invalid status');
  }
  if (input.ids.length === 0) throw new PipelineError(400, 'Choose at least one application');
  if (input.ids.length > 100) throw new PipelineError(400, 'Move at most 100 applications at a time');
  if (!input.email) return null;

  const subject = input.email.subject?.trim();
  const body = input.email.body?.trim();
  if (!subject || !body) throw new PipelineError(400, 'The email needs a subject and a message');

  const blanks = unfilledBlanks(subject + body);
  if (blanks.length) {
    throw new PipelineError(400, `Fill in the [[ ]] parts before sending: ${blanks.map((b) => `[[${b}]]`).join(', ')}`);
  }
  const unknown = unknownTokens(subject + body);
  if (unknown.length) {
    throw new PipelineError(400, `Unknown placeholder${unknown.length > 1 ? 's' : ''}: ${unknown.map((t) => `{{${t}}}`).join(', ')}`);
  }
  return { subject, body: sanitizeDescription(body) };
}

export async function moveApplications(input: MoveInput): Promise<MoveResult[]> {
  const email = validate(input);
  const status = input.status as ApplicationStatus;

  const apps = await prisma.jobApplication.findMany({
    where: { id: { in: input.ids } },
    select: { id: true, name: true, email: true, job: { select: { title: true } } },
  });
  if (apps.length !== new Set(input.ids).size) throw new PipelineError(404, 'Some applications were not found');

  // Personalise and send first, so each history entry records what actually happened
  const outcome = new Map<string, { subject: string; body: string; error: string | null }>();
  if (email) {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || SITE_URL;
    const messages = await Promise.all(
      apps.map(async (app) => {
        const ctx = { firstName: firstNameOf(app.name), jobTitle: app.job.title, senderName: input.sender.name };
        const subject = fillTokens(email.subject, ctx, { html: false });
        const body = fillTokens(email.body, ctx);
        outcome.set(app.id, { subject, body, error: null });
        return {
          from: FROM,
          to: app.email,
          replyTo: REPLY_TO,
          subject,
          html: await render(CandidateEmail({ subject, body, baseUrl })),
        };
      }),
    );

    try {
      if (messages.length === 1) {
        const { error } = await resend.emails.send(messages[0]);
        if (error) throw new Error(error.message);
      } else {
        // One request for the lot (Resend allows 100 per batch), so free-plan rate limits don't bite
        const { error } = await resend.batch.send(messages);
        if (error) throw new Error(error.message);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Email could not be sent';
      console.error('Pipeline email error:', error);
      for (const o of outcome.values()) o.error = message;
    }
  }

  const updatedBy = input.sender.email || 'Admin';
  const comment = input.comment?.trim() ? input.comment.trim().slice(0, 2000) : null;
  await prisma.$transaction(
    apps.map((app) => {
      const sent = outcome.get(app.id);
      return prisma.jobApplication.update({
        where: { id: app.id },
        data: {
          currentStatus: status,
          statusHistory: {
            create: {
              status,
              comment,
              updatedBy,
              emailSubject: sent?.subject ?? null,
              emailBody: sent?.body ?? null,
              emailError: sent?.error ?? null,
            },
          },
        },
      });
    }),
  );

  return apps.map((app) => {
    const sent = outcome.get(app.id);
    return { id: app.id, emailed: Boolean(sent && !sent.error), emailError: sent?.error ?? null };
  });
}
