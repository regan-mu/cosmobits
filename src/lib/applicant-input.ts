import { z } from 'zod';

/** Field rules shared by the public apply form and the admin "Add applicant" form. */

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

const PHONE = /^\+?[\d\s()-]{7,20}$/;
const PHONE_MESSAGE = 'Enter a phone number like +254 712 345 678.';

export const applicantFields = {
  name: z.string().trim().min(2, 'Enter your name.').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(200),
  phone: z.string().trim().regex(PHONE, PHONE_MESSAGE),
  optionalPhone: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || undefined)
    .refine((v) => !v || PHONE.test(v), PHONE_MESSAGE),
  githubUrl: optionalUrl(/^(www\.)?github\.com$/i, 'Enter a GitHub link like https://github.com/yourname.'),
  linkedinUrl: optionalUrl(/^([a-z]{2,3}\.)?linkedin\.com$/i, 'Enter a LinkedIn link like https://www.linkedin.com/in/yourname.'),
};
