import { revalidatePath } from 'next/cache';
import sanitizeHtml from 'sanitize-html';
import prisma from '@/lib/prisma';
import type { EmploymentType, JobClosedReason, WorkplaceType } from '@/generated/prisma/enums';

/**
 * Careers rules in one place. A job is public ("live") only while it is OPEN,
 * before its closing date, and under its application cap. The list, the job
 * page, the sitemap and the apply API all go through isLive, so a job that
 * stops being live disappears everywhere at once (owner, 8 Dec 2026).
 */

/** Cached careers pages refresh at least this often, so a passed deadline takes effect within 5 minutes. */
export const CAREERS_REVALIDATE_SECONDS = 300;

type LiveFields = {
  status: string;
  closesAt: Date | null;
  maxApplications: number | null;
};

export function isLive(job: LiveFields, applicationCount: number, now = new Date()): boolean {
  if (job.status !== 'OPEN') return false;
  if (job.closesAt && job.closesAt <= now) return false;
  if (job.maxApplications != null && applicationCount >= job.maxApplications) return false;
  return true;
}

/** Why a job isn't live, for the admin list. Null while it's live or a draft. */
export function closedReason(
  job: LiveFields & { closedReason: JobClosedReason | null },
  applicationCount: number,
  now = new Date(),
): JobClosedReason | null {
  if (job.status === 'DRAFT') return null;
  if (job.status === 'CLOSED') return job.closedReason ?? 'MANUAL';
  if (job.maxApplications != null && applicationCount >= job.maxApplications) return 'CAP_REACHED';
  if (job.closesAt && job.closesAt <= now) return 'DEADLINE';
  return null;
}

const publicJobSelect = {
  id: true,
  slug: true,
  title: true,
  department: true,
  location: true,
  officeAddress: true,
  workplaceType: true,
  employmentType: true,
  startDate: true,
  duration: true,
  compensation: true,
  salaryMin: true,
  salaryMax: true,
  summary: true,
  description: true,
  askGithub: true,
  askLinkedin: true,
  status: true,
  maxApplications: true,
  closesAt: true,
  publishedAt: true,
  updatedAt: true,
  _count: { select: { applications: true } },
} as const;

/** Live jobs, newest first. Never throws: a database problem shows as "no open roles". */
export async function getLiveJobs() {
  try {
    const now = new Date();
    const jobs = await prisma.jobPost.findMany({
      where: { status: 'OPEN', OR: [{ closesAt: null }, { closesAt: { gt: now } }] },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      select: publicJobSelect,
    });
    return jobs.filter((j) => isLive(j, j._count.applications, now));
  } catch (error) {
    console.error('getLiveJobs failed:', error);
    return [];
  }
}

/** One live job by slug, or null (draft, closed, past deadline, full or unknown). */
export async function getLiveJob(slug: string) {
  const job = await prisma.jobPost.findUnique({ where: { slug }, select: publicJobSelect });
  if (!job || !isLive(job, job._count.applications)) return null;
  return job;
}

export type PublicJob = NonNullable<Awaited<ReturnType<typeof getLiveJob>>>;

export const EMPLOYMENT_LABEL: Record<EmploymentType, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
};

export const WORKPLACE_LABEL: Record<WorkplaceType, string> = {
  ONSITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
};

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Africa/Nairobi',
});

export function formatDate(date: Date) {
  return dateFormat.format(date);
}

/** "Internship · Hybrid, Nairobi (APA Arcade, Hurlingham) · 2–3 months from 14 December 2026 · Monthly stipend" */
export function jobFacts(job: Pick<
  PublicJob,
  'employmentType' | 'workplaceType' | 'location' | 'officeAddress' | 'duration' | 'startDate' | 'compensation'
>): string[] {
  const place = job.location.replace(/, Kenya$/, '');
  const facts = [
    EMPLOYMENT_LABEL[job.employmentType],
    `${WORKPLACE_LABEL[job.workplaceType]}, ${place}${job.officeAddress ? ` (${job.officeAddress})` : ''}`,
  ];
  if (job.duration && job.startDate) facts.push(`${job.duration} from ${formatDate(job.startDate)}`);
  else if (job.duration) facts.push(job.duration);
  else if (job.startDate) facts.push(`Starts ${formatDate(job.startDate)}`);
  if (job.compensation) facts.push(job.compensation);
  return facts;
}

/** The "first N applications / closes on" line, generated so it always matches what the API enforces. */
export function closingLine(job: Pick<PublicJob, 'maxApplications' | 'closesAt'>): string | null {
  const { maxApplications: cap, closesAt } = job;
  if (cap && closesAt) {
    return `We review the first ${cap} applications, or close on ${formatDate(closesAt)}, whichever comes first.`;
  }
  if (cap) return `We review the first ${cap} applications, then close the role.`;
  if (closesAt) return `Applications close on ${formatDate(closesAt)}.`;
  return null;
}

/** Allowlist matching what the admin rich-text editor produces. */
export function sanitizeDescription(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ['p', 'br', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'a', 'blockquote'],
    allowedAttributes: { a: ['href'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' }),
      h1: 'h2',
    },
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Refresh the public careers pages after a job or its application count changes. */
export function revalidateCareers(slug?: string) {
  revalidatePath('/careers');
  if (slug) revalidatePath(`/careers/${slug}`);
  revalidatePath('/sitemap.xml');
}
