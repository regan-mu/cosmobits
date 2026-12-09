/**
 * Pipeline emails to applicants (owner, 9 Dec 2026). Shared by the admin drawer
 * (to pre-fill the editor) and the API (to fill tokens per applicant on send).
 *
 * Two kinds of blanks:
 * - {{token}}  filled automatically, per applicant, at send time
 * - [[blank]]  the admin must replace before sending (the API refuses otherwise).
 *               Only the offer has these: everything else can go out as written (owner).
 *
 * Tone: plain, warm, specific; no stock phrases (spec 8). Nothing promised that
 * the owner hasn't confirmed: retention periods, timelines and pay are blanks.
 */

export type PipelineStatus = 'NEW' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFER' | 'HIRED' | 'REJECTED';

export type TemplateContext = {
  firstName: string;
  jobTitle: string;
  senderName: string;
  startDate?: string | null; // already formatted, e.g. "14 December 2026"
  duration?: string | null;
  compensation?: string | null;
  workplace?: string | null; // e.g. "Hybrid, Nairobi (APA Arcade, Hurlingham)"
  /** Has this applicant reached the interview stage? Changes the rejection wording. */
  interviewed?: boolean;
};

export type EmailDraft = { subject: string; body: string };

const escape = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Signed by the company, not a person: the admin adds their own name if they want to (owner).
const SIGN_OFF = `<p>Kind regards,<br>CosmoBits Technologies</p>`;

function offerSummary(raw: TemplateContext) {
  const e = (v: string | null | undefined) => (v ? escape(v) : v);
  const ctx = { ...raw, workplace: e(raw.workplace), startDate: e(raw.startDate), duration: e(raw.duration) };
  const rows = [
    `<li><strong>Role:</strong> {{jobTitle}}</li>`,
    ctx.workplace ? `<li><strong>Where:</strong> ${ctx.workplace}</li>` : '',
    `<li><strong>Start date:</strong> ${ctx.startDate ?? '[[start date]]'}</li>`,
    ctx.duration ? `<li><strong>Duration:</strong> ${ctx.duration}</li>` : '',
    `<li><strong>${ctx.compensation && /stipend/i.test(ctx.compensation) ? 'Stipend' : 'Pay'}:</strong> KES [[amount]] per month</li>`,
    `<li><strong>Reporting to:</strong> [[name and role]]</li>`,
  ];
  return `<ul>${rows.filter(Boolean).join('')}</ul>`;
}

/** The pre-filled email for moving an applicant to `status`, or null when that stage has no standard email. */
export function templateFor(status: PipelineStatus, ctx: TemplateContext): EmailDraft | null {
  switch (status) {
    case 'SHORTLISTED':
      return {
        subject: 'Next steps: your application for {{jobTitle}}',
        body: [
          `<p>Dear {{firstName}},</p>`,
          `<p>Thank you for applying for the {{jobTitle}} role at CosmoBits. We've reviewed your application and we'd like to take it to the next stage.</p>`,
          `<p>The next step is a short call with our team, so we can get to know you and answer any questions you have about the role. Please reply with two or three times that suit you over the coming week, Monday to Friday between 9:00 and 17:00 (Nairobi time), and we'll confirm one.</p>`,
          `<p>If you have any questions before then, just reply to this email.</p>`,
          SIGN_OFF,
        ].join(''),
      };

    case 'INTERVIEW':
      return {
        subject: 'Interview invitation: {{jobTitle}} at CosmoBits',
        body: [
          `<p>Dear {{firstName}},</p>`,
          `<p>We'd like to invite you to an interview for the {{jobTitle}} role.</p>`,
          `<p>We'll talk through your experience, a project you're proud of, and how you'd approach the kind of problems we work on for clients. There's nothing to prepare beyond being ready to talk about your own work.</p>`,
          `<p>The interview can be at our office at APA Arcade, Level 1, Hurlingham, or on a video call, whichever suits you better. Please reply with two or three times that work for you over the coming week, Monday to Friday between 9:00 and 17:00 (Nairobi time), and we'll confirm one and send you the details.</p>`,
          SIGN_OFF,
        ].join(''),
      };

    case 'OFFER':
      return {
        subject: 'Offer: {{jobTitle}} at CosmoBits',
        body: [
          `<p>Dear {{firstName}},</p>`,
          `<p>I'm pleased to offer you the {{jobTitle}} position at CosmoBits Technologies. We enjoyed getting to know you, and we think you'll do well here.</p>`,
          `<p>Here's a summary of the offer:</p>`,
          offerSummary(ctx),
          `<p>The offer is subject to [[conditions, e.g. signing the internship agreement and a confidentiality agreement]], which we'll send separately for you to review.</p>`,
          `<p>Please let us know by [[reply-by date]] whether you accept. If anything is unclear, or you'd like to talk it through, reply to this email or call us on +254 119 699 617.</p>`,
          `<p>We're looking forward to working with you.</p>`,
          SIGN_OFF,
        ].join(''),
      };

    case 'REJECTED':
      return {
        subject: 'Your application for {{jobTitle}} at CosmoBits',
        body: [
          `<p>Dear {{firstName}},</p>`,
          ctx.interviewed
            ? `<p>Thank you for interviewing with us for the {{jobTitle}} role, and for the time and thought you put into the process. We enjoyed our conversation.</p>`
            : `<p>Thank you for applying for the {{jobTitle}} role at CosmoBits, and for the time you put into your application.</p>`,
          ctx.interviewed
            ? `<p>After a lot of consideration, we've decided to offer the role to another candidate. It was a close decision, and it says nothing about your potential.</p>`
            : `<p>We've now reviewed every application, and we've decided not to take yours further this time. We had more strong applicants than places, so this was not an easy decision.</p>`,
          `<p>If a role that suits your experience opens later, we'd welcome another application from you. We post new roles at <a href="https://www.cosmobits.tech/careers">cosmobits.tech/careers</a>.</p>`,
          `<p>We wish you every success with your search.</p>`,
          SIGN_OFF,
        ].join(''),
      };

    default:
      return null;
  }
}

/** Stages that have a standard email. Emailing is always off until the admin switches it on (owner). */
export const TEMPLATED_STAGES: PipelineStatus[] = ['SHORTLISTED', 'INTERVIEW', 'OFFER', 'REJECTED'];

/** Replace {{tokens}}. Values are HTML-escaped; unknown tokens are left as they are. */
export function fillTokens(text: string, ctx: Partial<TemplateContext>, { html = true } = {}): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    const value = (ctx as Record<string, unknown>)[key];
    if (typeof value !== 'string' || !value) return match;
    return html ? escape(value) : value;
  });
}

/** [[blanks]] still in the text, for the "fill these in first" check. */
export function unfilledBlanks(text: string): string[] {
  return [...text.matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1]);
}

/** {{tokens}} we don't know how to fill (a typo would otherwise reach the applicant). */
export function unknownTokens(text: string): string[] {
  const known = new Set(['firstName', 'jobTitle', 'senderName']);
  return [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).filter((k) => !known.has(k));
}

export function firstNameOf(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}
