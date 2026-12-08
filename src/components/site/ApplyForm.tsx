'use client';

import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { CONTACT } from '@/lib/contact';

const MAX_MB = 4;
const ACCEPT = '.pdf,.doc,.docx';

const url = (host: RegExp, message: string) =>
  z
    .string()
    .trim()
    .optional()
    .refine((v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return u.protocol === 'https:' && host.test(u.hostname);
      } catch {
        return false;
      }
    }, message);

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name.'),
  email: z.string().trim().email('Enter an email like name@example.com.'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{7,20}$/, 'Enter a phone number like +254 712 345 678.'),
  githubUrl: url(/^(www\.)?github\.com$/i, 'Enter a GitHub link like https://github.com/yourname.'),
  linkedinUrl: url(/^([a-z]{2,3}\.)?linkedin\.com$/i, 'Enter a LinkedIn link like https://www.linkedin.com/in/yourname.'),
  cv: z
    .custom<FileList>()
    .refine((files) => files?.length === 1, 'Attach your CV.')
    .refine((files) => !files?.[0] || files[0].size <= MAX_MB * 1024 * 1024, `Your CV must be under ${MAX_MB} MB.`)
    .refine(
      (files) => !files?.[0] || /\.(pdf|docx?)$/i.test(files[0].name),
      'Your CV must be a PDF or Word document (.pdf, .doc or .docx).',
    ),
  consent: z.literal(true, { message: 'Tick the box to agree to us storing your application.' }),
  // Honeypot: hidden from people, filled in by bots
  website: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;
type Status = { kind: 'idle' } | { kind: 'sent' } | { kind: 'error'; message: string };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="cb-small mt-2 flex items-start gap-1.5 text-cb-brand">
      <AlertCircle size={16} aria-hidden="true" className="mt-px shrink-0" />
      {message}
    </p>
  );
}

type Props = { jobId: string; jobTitle: string; askGithub: boolean; askLinkedin: boolean };

/** Job application form. Posts multipart to /api/careers/apply with a reCAPTCHA v3 token. */
export default function ApplyForm({ jobId, jobTitle, askGithub, askLinkedin }: Props) {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = useCallback(
    async (values: FormValues) => {
      setStatus({ kind: 'idle' });
      if (!executeRecaptcha) {
        setStatus({ kind: 'error', message: 'The form is still loading. Wait a moment and try again.' });
        return;
      }
      try {
        const body = new FormData();
        body.set('jobId', jobId);
        body.set('name', values.name);
        body.set('email', values.email);
        body.set('phone', values.phone);
        if (askGithub && values.githubUrl) body.set('githubUrl', values.githubUrl);
        if (askLinkedin && values.linkedinUrl) body.set('linkedinUrl', values.linkedinUrl);
        body.set('cv', values.cv[0]);
        body.set('consent', 'yes');
        if (values.website) body.set('website', values.website);
        body.set('recaptchaToken', await executeRecaptcha('job_application'));

        const response = await fetch('/api/careers/apply', { method: 'POST', body });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Your application could not be sent.');
        reset();
        setStatus({ kind: 'sent' });
      } catch (error) {
        setStatus({
          kind: 'error',
          message: error instanceof Error ? error.message : 'Your application could not be sent.',
        });
      }
    },
    [executeRecaptcha, jobId, askGithub, askLinkedin, reset],
  );

  if (status.kind === 'sent') {
    return (
      <div
        role="status"
        className="flex flex-col items-center rounded-xl border border-cb-border bg-cb-bg px-6 py-14 text-center lg:px-10"
      >
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-cb-brand/10">
          <CheckCircle2 size={40} strokeWidth={1.75} aria-hidden="true" className="text-cb-brand" />
        </span>
        <h3 className="cb-h4 mt-6 text-cb-text">Application Sent</h3>
        <p className="mt-2 max-w-[44ch] text-cb-muted">
          Thanks for applying for {jobTitle}. We&apos;ve emailed you a confirmation, and we&apos;ll be in touch if
          you&apos;re shortlisted.
        </p>
      </div>
    );
  }

  const field = (name: keyof FormValues) => ({
    id: `apply-${name}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `apply-${name}-error` : undefined,
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-labelledby="apply-heading"
      className="rounded-xl border border-cb-border bg-cb-bg p-6 lg:p-8"
    >
      <p className="cb-small text-cb-muted">All fields are required unless marked optional.</p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="apply-name" className="mb-2 block font-medium">
            Full name
          </label>
          <input type="text" autoComplete="name" className="cb-field" {...field('name')} {...register('name')} />
          <FieldError id="apply-name-error" message={errors.name?.message} />
        </div>

        <div>
          <label htmlFor="apply-email" className="mb-2 block font-medium">
            Email
          </label>
          <input type="email" autoComplete="email" className="cb-field" {...field('email')} {...register('email')} />
          <FieldError id="apply-email-error" message={errors.email?.message} />
        </div>

        <div>
          <label htmlFor="apply-phone" className="mb-2 block font-medium">
            Phone
          </label>
          <input
            type="tel"
            autoComplete="tel"
            placeholder="+254"
            className="cb-field"
            {...field('phone')}
            {...register('phone')}
          />
          <FieldError id="apply-phone-error" message={errors.phone?.message} />
        </div>

        {askGithub && (
          <div className={askLinkedin ? '' : 'sm:col-span-2'}>
            <label htmlFor="apply-githubUrl" className="mb-2 block font-medium">
              GitHub profile <span className="font-normal text-cb-muted">(optional)</span>
            </label>
            <input
              type="url"
              inputMode="url"
              placeholder="https://github.com/"
              className="cb-field"
              {...field('githubUrl')}
              {...register('githubUrl')}
            />
            <FieldError id="apply-githubUrl-error" message={errors.githubUrl?.message} />
          </div>
        )}

        {askLinkedin && (
          <div className={askGithub ? '' : 'sm:col-span-2'}>
            <label htmlFor="apply-linkedinUrl" className="mb-2 block font-medium">
              LinkedIn profile <span className="font-normal text-cb-muted">(optional)</span>
            </label>
            <input
              type="url"
              inputMode="url"
              placeholder="https://www.linkedin.com/in/"
              className="cb-field"
              {...field('linkedinUrl')}
              {...register('linkedinUrl')}
            />
            <FieldError id="apply-linkedinUrl-error" message={errors.linkedinUrl?.message} />
          </div>
        )}

        <div className="sm:col-span-2">
          <label htmlFor="apply-cv" className="mb-2 block font-medium">
            CV
          </label>
          <input
            type="file"
            accept={ACCEPT}
            className="cb-field cursor-pointer py-2.5 file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-cb-brand file:px-3 file:py-1.5 file:font-medium file:text-cb-bg"
            {...field('cv')}
            {...register('cv')}
          />
          <p className="cb-small mt-2 text-cb-muted">PDF or Word, up to {MAX_MB} MB.</p>
          <FieldError id="apply-cv-error" message={errors.cv?.message as string | undefined} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="apply-consent" className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[var(--color-cb-brand)]"
              {...field('consent')}
              {...register('consent')}
            />
            <span className="text-[0.9375rem] text-cb-muted">
              I agree to CosmoBits storing my application and CV to assess me for this role. I can ask for them to be
              deleted at any time by emailing {CONTACT.email}.{' '}
              <a href="/privacy" className="cb-link">
                Privacy policy
              </a>
            </span>
          </label>
          <FieldError id="apply-consent-error" message={errors.consent?.message} />
        </div>

        {/* Honeypot: off-screen and skipped by keyboard and screen readers */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="apply-website">Website</label>
          <input id="apply-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </div>
      </div>

      {status.kind === 'error' && (
        <p role="alert" className="mt-6 flex items-start gap-2 rounded-md border border-cb-brand p-3 text-[0.9375rem]">
          <AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-cb-brand" />
          {status.message}
        </p>
      )}

      <button type="submit" disabled={isSubmitting} className="cb-btn cb-btn--lg mt-6 w-full">
        {isSubmitting ? (
          <Loader2 size={18} aria-hidden="true" className="animate-spin" />
        ) : (
          <Send size={18} aria-hidden="true" />
        )}
        {isSubmitting ? 'Sending…' : 'Send application'}
      </button>
    </form>
  );
}
