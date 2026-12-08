export type JobState = 'DRAFT' | 'OPEN' | 'CLOSED';
export type ClosedReason = 'MANUAL' | 'DEADLINE' | 'CAP_REACHED' | null;

export interface JobRow {
  id: string;
  slug: string;
  title: string;
  status: JobState;
  maxApplications: number | null;
  closesAt: string | null;
  publishedAt: string | null;
  updatedAt: string;
  applicationCount: number;
  live: boolean;
  closedReason: ClosedReason;
}

/** The form's shape: dates are Nairobi wall-clock strings (see src/lib/job-input.ts). */
export interface JobForm {
  title: string;
  slug: string;
  department: string;
  location: string;
  officeAddress: string;
  workplaceType: 'ONSITE' | 'HYBRID' | 'REMOTE';
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
  startDate: string;
  duration: string;
  compensation: string;
  salaryMin: string;
  salaryMax: string;
  summary: string;
  description: string;
  askGithub: boolean;
  askLinkedin: boolean;
  maxApplications: string;
  closesAt: string;
  status: JobState;
}

export const EMPTY_JOB: JobForm = {
  title: '',
  slug: '',
  department: '',
  location: 'Nairobi, Kenya',
  officeAddress: 'APA Arcade, Hurlingham',
  workplaceType: 'ONSITE',
  employmentType: 'FULL_TIME',
  startDate: '',
  duration: '',
  compensation: '',
  salaryMin: '',
  salaryMax: '',
  summary: '',
  description: '',
  askGithub: false,
  askLinkedin: false,
  maxApplications: '',
  closesAt: '',
  status: 'DRAFT',
};

const REASON_LABEL: Record<Exclude<ClosedReason, null>, string> = {
  MANUAL: 'Closed',
  DEADLINE: 'Closed (deadline)',
  CAP_REACHED: 'Closed (cap reached)',
};

export function jobStateLabel(job: Pick<JobRow, 'status' | 'live' | 'closedReason'>) {
  if (job.status === 'DRAFT') return { label: 'Draft', className: 'bg-gray-100 text-gray-700 border-gray-200' };
  if (job.live) return { label: 'Live', className: 'bg-green-100 text-green-700 border-green-200' };
  return {
    label: REASON_LABEL[job.closedReason ?? 'MANUAL'],
    className: 'bg-red-50 text-red-700 border-red-200',
  };
}
