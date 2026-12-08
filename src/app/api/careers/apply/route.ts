import { NextRequest, NextResponse } from 'next/server';
import { render } from '@react-email/components';
import { Resend } from 'resend';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { Prisma } from '@/generated/prisma/client';
import { verifyRecaptcha } from '@/lib/recaptcha';
import { isLive, revalidateCareers } from '@/lib/jobs';
import { saveResume, validateResume, MAX_RESUME_BYTES } from '@/lib/resume-storage';
import { SITE_URL } from '@/lib/seo';
import ApplicationReceivedEmail from '@/emails/ApplicationReceivedEmail';
import AdminApplicationEmail from '@/emails/AdminApplicationEmail';

const resend = new Resend(process.env.RESEND_API_KEY);

const optionalUrl = (host: RegExp, message: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((v) => v || undefined)
    .refine((v) => {
      if (!v) return true;
      try {
        const url = new URL(v);
        return url.protocol === 'https:' && host.test(url.hostname);
      } catch {
        return false;
      }
    }, message);

const schema = z.object({
  jobId: z.string().min(1),
  name: z.string().trim().min(2, 'Enter your name.').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(200),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{7,20}$/, 'Enter a phone number like +254 712 345 678.'),
  githubUrl: optionalUrl(/^(www\.)?github\.com$/i, 'Enter a GitHub link like https://github.com/yourname.'),
  linkedinUrl: optionalUrl(/^([a-z]{2,3}\.)?linkedin\.com$/i, 'Enter a LinkedIn link like https://www.linkedin.com/in/yourname.'),
  consent: z.literal('yes', { message: 'Tick the box to agree to us storing your application.' }),
});

class ApplyError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const CLOSED_MESSAGE = 'This role has closed and is no longer taking applications.';

/** POST /api/careers/apply: multipart form with the CV. Checks run cheapest first. */
export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: `The upload could not be read. Make sure your CV is under ${MAX_RESUME_BYTES / 1024 / 1024} MB.` },
      { status: 400 },
    );
  }

  const text = (key: string) => {
    const v = form.get(key);
    return typeof v === 'string' ? v : undefined;
  };

  // Honeypot: answer as if it worked, save nothing
  if (text('website')) return NextResponse.json({ success: true });

  const recaptchaToken = text('recaptchaToken');
  if (!recaptchaToken) {
    return NextResponse.json({ error: 'reCAPTCHA verification required.' }, { status: 400 });
  }
  if (!(await verifyRecaptcha(recaptchaToken)).success) {
    return NextResponse.json({ error: 'reCAPTCHA verification failed. Please try again.' }, { status: 400 });
  }

  const parsed = schema.safeParse({
    jobId: text('jobId'),
    name: text('name'),
    email: text('email'),
    phone: text('phone'),
    githubUrl: text('githubUrl'),
    linkedinUrl: text('linkedinUrl'),
    consent: text('consent'),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Check the form and try again.' }, { status: 400 });
  }
  const data = parsed.data;

  const resume = await validateResume(form.get('cv') instanceof File ? (form.get('cv') as File) : null);
  if ('error' in resume) {
    const message = {
      missing: 'Attach your CV.',
      too_large: `Your CV is over ${MAX_RESUME_BYTES / 1024 / 1024} MB. Save a smaller copy and try again.`,
      wrong_type: 'Your CV must be a PDF or Word document (.pdf, .doc or .docx).',
    }[resume.error];
    return NextResponse.json({ error: message }, { status: 400 });
  }

  let result: { applicationId: string; job: { slug: string; title: string }; count: number; cap: number | null; filled: boolean };
  try {
    result = await prisma.$transaction(
      async (tx) => {
        // Lock the job row so two applications can't both take the last place
        const locked = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "JobPost" WHERE id = ${data.jobId} FOR UPDATE`;
        if (locked.length === 0) throw new ApplyError(404, 'This role could not be found.');

        const job = await tx.jobPost.findUniqueOrThrow({
          where: { id: data.jobId },
          select: { id: true, slug: true, title: true, status: true, closesAt: true, maxApplications: true, askGithub: true, askLinkedin: true },
        });
        const count = await tx.jobApplication.count({ where: { jobId: job.id } });
        if (!isLive(job, count)) throw new ApplyError(410, CLOSED_MESSAGE);

        const application = await tx.jobApplication.create({
          data: {
            jobId: job.id,
            name: data.name,
            email: data.email,
            phone: data.phone,
            // Only keep links the advert asked for
            githubUrl: job.askGithub ? (data.githubUrl ?? null) : null,
            linkedinUrl: job.askLinkedin ? (data.linkedinUrl ?? null) : null,
            consentAt: new Date(),
            statusHistory: { create: { status: 'NEW', comment: 'Application received through the website' } },
          },
          select: { id: true },
        });
        await saveResume(tx, application.id, resume);

        const newCount = count + 1;
        const filled = job.maxApplications != null && newCount >= job.maxApplications;
        if (filled) {
          await tx.jobPost.update({ where: { id: job.id }, data: { status: 'CLOSED', closedReason: 'CAP_REACHED' } });
        }
        return { applicationId: application.id, job, count: newCount, cap: job.maxApplications, filled };
      },
      { timeout: 15000 },
    );
  } catch (error) {
    if (error instanceof ApplyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json(
        { error: "You've already applied for this role with this email address." },
        { status: 409 },
      );
    }
    console.error('Application save failed:', error);
    return NextResponse.json({ error: 'Your application could not be saved. Please try again.' }, { status: 500 });
  }

  if (result.filled) revalidateCareers(result.job.slug);

  // Emails: a failure is recorded but doesn't fail the application (same as /api/contact)
  let emailSent = false;
  let emailError: string | null = null;
  try {
    const submittedAt = new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'Africa/Nairobi',
    }).format(new Date());
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || SITE_URL;

    const adminHtml = await render(
      AdminApplicationEmail({
        jobTitle: result.job.title,
        name: data.name,
        email: data.email,
        phone: data.phone,
        githubUrl: data.githubUrl,
        linkedinUrl: data.linkedinUrl,
        submittedAt,
        adminUrl: `${baseUrl}/admin/applications?id=${result.applicationId}`,
        countLine: result.cap ? `Application ${result.count} of ${result.cap}` : `Application ${result.count}`,
        closedJob: result.filled,
      }),
    );
    const { error: adminError } = await resend.emails.send({
      from: 'CosmoBits Careers <hello@cosmobits.tech>',
      to: process.env.CONTACT_EMAIL || 'hello@cosmobits.tech',
      replyTo: data.email,
      subject: `New application: ${result.job.title} - ${data.name}`,
      html: adminHtml,
    });
    if (adminError) throw new Error(adminError.message);

    const applicantHtml = await render(ApplicationReceivedEmail({ name: data.name, jobTitle: result.job.title, baseUrl }));
    const { error: applicantError } = await resend.emails.send({
      from: 'CosmoBits Technologies <hello@cosmobits.tech>',
      to: data.email,
      subject: `Your application for ${result.job.title}`,
      html: applicantHtml,
    });
    if (applicantError) throw new Error(applicantError.message);
    emailSent = true;
  } catch (error) {
    console.error('Application email error:', error);
    emailError = error instanceof Error ? error.message : 'Unknown email error';
  }

  await prisma.jobApplication
    .update({ where: { id: result.applicationId }, data: { emailSent, emailError } })
    .catch((error) => console.error('Failed to record email status:', error));

  return NextResponse.json({ success: true });
}
