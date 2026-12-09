export type ApplicationStatusKey = 'NEW' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFER' | 'HIRED' | 'REJECTED';

export const APPLICATION_STATUS: Record<ApplicationStatusKey, { label: string; className: string }> = {
  NEW: { label: 'New', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  SHORTLISTED: { label: 'Shortlisted', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  INTERVIEW: { label: 'Interview', className: 'bg-purple-100 text-purple-700 border-purple-200' },
  OFFER: { label: 'Offer', className: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  HIRED: { label: 'Hired', className: 'bg-green-100 text-green-700 border-green-200' },
  REJECTED: { label: 'Rejected', className: 'bg-red-100 text-red-700 border-red-200' },
};

export interface ApplicationRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  currentStatus: ApplicationStatusKey;
  emailSent: boolean;
  createdAt: string;
  job: { id: string; title: string };
  resume: { fileName: string; size: number } | null;
}

export interface ApplicationDetail extends Omit<ApplicationRow, 'job' | 'resume'> {
  githubUrl: string | null;
  linkedinUrl: string | null;
  consentAt: string;
  emailError: string | null;
  job: {
    id: string;
    title: string;
    slug: string;
    startDate: string | null;
    duration: string | null;
    compensation: string | null;
    workplaceType: 'ONSITE' | 'HYBRID' | 'REMOTE';
    location: string;
    officeAddress: string | null;
  };
  resume: { fileName: string; mimeType: string; size: number; sha256: string } | null;
  statusHistory: {
    id: string;
    status: ApplicationStatusKey;
    comment: string | null;
    updatedBy: string | null;
    emailSubject: string | null;
    emailBody: string | null;
    emailError: string | null;
    createdAt: string;
  }[];
}
