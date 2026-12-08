import { z } from 'zod';
import { sanitizeDescription, slugify } from '@/lib/jobs';

/**
 * Admin job form <-> database. Dates travel as Nairobi wall-clock strings
 * ("2026-12-14", "2026-12-20T17:00") so the admin's browser timezone never
 * shifts them; Kenya has no daylight saving, so +03:00 is always right.
 */

const NAIROBI = '+03:00';

export function toNairobiDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  return new Date(value.length === 10 ? `${value}T00:00:00${NAIROBI}` : `${value}:00${NAIROBI}`);
}

/** Date -> "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm" in Nairobi time, for the form. */
export function fromNairobiDate(date: Date | null, withTime: boolean): string {
  if (!date) return '';
  const shifted = new Date(date.getTime() + 3 * 60 * 60 * 1000).toISOString();
  return withTime ? shifted.slice(0, 16) : shifted.slice(0, 10);
}

const optionalText = z
  .string()
  .trim()
  .max(200)
  .nullish()
  .transform((v) => v || null);

const optionalInt = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((v) => (v === '' || v == null ? null : Number(v)))
  .refine((v) => v == null || (Number.isInteger(v) && v > 0), 'Must be a whole number above 0.');

export const jobInputSchema = z
  .object({
    title: z.string().trim().min(3, 'Add a title.').max(120),
    slug: z
      .string()
      .trim()
      .max(80)
      .optional()
      .transform((v) => v || ''),
    department: optionalText,
    location: z.string().trim().min(2).max(120).default('Nairobi, Kenya'),
    officeAddress: optionalText,
    workplaceType: z.enum(['ONSITE', 'HYBRID', 'REMOTE']),
    employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .or(z.literal(''))
      .nullish(),
    duration: optionalText,
    compensation: optionalText,
    salaryMin: optionalInt,
    salaryMax: optionalInt,
    summary: z.string().trim().min(20, 'Write a one or two sentence summary.').max(300),
    description: z.string().min(20, 'Add the job description.').max(50000),
    askGithub: z.boolean().default(false),
    askLinkedin: z.boolean().default(false),
    maxApplications: optionalInt,
    closesAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
      .or(z.literal(''))
      .nullish(),
    status: z.enum(['DRAFT', 'OPEN', 'CLOSED']),
  })
  .refine((v) => v.salaryMin == null || v.salaryMax == null || v.salaryMin <= v.salaryMax, {
    message: 'Minimum salary is above the maximum.',
    path: ['salaryMin'],
  });

export type JobInput = z.infer<typeof jobInputSchema>;

/** Parsed input -> Prisma data (without status bookkeeping, which the routes handle). */
export function jobData(input: JobInput) {
  const slug = slugify(input.slug || input.title);
  return {
    slug,
    title: input.title,
    department: input.department,
    location: input.location,
    officeAddress: input.officeAddress,
    workplaceType: input.workplaceType,
    employmentType: input.employmentType,
    startDate: toNairobiDate(input.startDate),
    duration: input.duration,
    compensation: input.compensation,
    salaryMin: input.salaryMin,
    salaryMax: input.salaryMax,
    summary: input.summary,
    description: sanitizeDescription(input.description),
    askGithub: input.askGithub,
    askLinkedin: input.askLinkedin,
    maxApplications: input.maxApplications,
    closesAt: toNairobiDate(input.closesAt),
  };
}
