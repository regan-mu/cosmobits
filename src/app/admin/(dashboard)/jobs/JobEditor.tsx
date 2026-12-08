'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { EMPTY_JOB, type JobForm, type JobRow, jobStateLabel } from './types';

const RichTextEditor = dynamic(() => import('@/components/editor/RichTextEditor'), {
  ssr: false,
  loading: () => <div className="min-h-50 rounded-lg border border-gray-200 bg-gray-50 animate-pulse" />,
});

type Loaded = JobForm & Pick<JobRow, 'applicationCount' | 'live' | 'closedReason' | 'publishedAt'>;

const SELECT =
  'h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent';

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-800">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
    </label>
  );
}

const toForm = (job: Record<string, unknown>): Loaded => {
  const out = { ...EMPTY_JOB } as Record<string, unknown>;
  for (const key of Object.keys(EMPTY_JOB)) {
    const v = job[key];
    out[key] = v == null ? (typeof EMPTY_JOB[key as keyof JobForm] === 'boolean' ? false : '') : typeof v === 'number' ? String(v) : v;
  }
  return {
    ...(out as unknown as JobForm),
    applicationCount: (job.applicationCount as number) ?? 0,
    live: Boolean(job.live),
    closedReason: (job.closedReason as Loaded['closedReason']) ?? null,
    publishedAt: (job.publishedAt as string) ?? null,
  };
};

export default function JobEditor({
  jobId,
  onClose,
  onSaved,
}: {
  jobId: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Loaded | null>(null);
  const [saving, setSaving] = useState(false);
  const isNew = jobId === 'new';

  useEffect(() => {
    if (!jobId) {
      setForm(null);
      return;
    }
    if (jobId === 'new') {
      setForm({ ...EMPTY_JOB, applicationCount: 0, live: false, closedReason: null, publishedAt: null });
      return;
    }
    fetch(`/api/admin/jobs/${jobId}`)
      .then((r) => r.json())
      .then((job) => setForm(toForm(job)))
      .catch(() => toast.error('Could not load the job'));
  }, [jobId]);

  const set = <K extends keyof JobForm>(key: K, value: JobForm[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      const body: Record<string, unknown> = { ...form };
      for (const k of ['applicationCount', 'live', 'closedReason', 'publishedAt']) delete body[k];
      const res = await fetch(isNew ? '/api/admin/jobs' : `/api/admin/jobs/${jobId}`, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save the job');
      toast.success(isNew ? 'Job created' : 'Job saved');
      onSaved();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save the job');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!form || isNew || !confirm(`Delete "${form.title}"? This can't be undone.`)) return;
    const res = await fetch(`/api/admin/jobs/${jobId}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Could not delete the job');
      return;
    }
    toast.success('Job deleted');
    onSaved();
  };

  // Warn when "Open" won't actually put the job on the site
  const now = new Date();
  const deadlinePassed = form?.closesAt ? new Date(`${form.closesAt}:00+03:00`) <= now : false;
  const capReached =
    form?.maxApplications !== '' && form != null && form.applicationCount >= Number(form.maxApplications);
  const openButHidden = form?.status === 'OPEN' && (deadlinePassed || capReached);
  const state = form && !isNew ? jobStateLabel(form) : null;

  return (
    <Sheet open={jobId != null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl p-0 flex flex-col bg-white">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="text-primary-dark flex items-center gap-3">
            {isNew ? 'New job' : form?.title || 'Job'}
            {state && <span className={`text-xs rounded-full border px-2 py-0.5 ${state.className}`}>{state.label}</span>}
          </SheetTitle>
        </SheetHeader>

        {!form ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <Field label="Title">
                <Input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="AI Engineering Intern" />
              </Field>
              <Field
                label="Link"
                hint={form.publishedAt ? 'Fixed once published, so shared links keep working.' : 'Leave blank to build it from the title.'}
              >
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  /careers/
                  <Input
                    value={form.slug}
                    disabled={Boolean(form.publishedAt)}
                    onChange={(e) => set('slug', e.target.value)}
                    placeholder="ai-engineering-intern"
                  />
                </div>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Employment type">
                  <select className={SELECT} value={form.employmentType} onChange={(e) => set('employmentType', e.target.value as JobForm['employmentType'])}>
                    <option value="FULL_TIME">Full-time</option>
                    <option value="PART_TIME">Part-time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="INTERNSHIP">Internship</option>
                  </select>
                </Field>
                <Field label="Workplace">
                  <select className={SELECT} value={form.workplaceType} onChange={(e) => set('workplaceType', e.target.value as JobForm['workplaceType'])}>
                    <option value="ONSITE">On-site</option>
                    <option value="HYBRID">Hybrid</option>
                    <option value="REMOTE">Remote</option>
                  </select>
                </Field>
                <Field label="Location">
                  <Input value={form.location} onChange={(e) => set('location', e.target.value)} />
                </Field>
                <Field label="Office (optional)">
                  <Input value={form.officeAddress} onChange={(e) => set('officeAddress', e.target.value)} />
                </Field>
                <Field label="Department (optional)">
                  <Input value={form.department} onChange={(e) => set('department', e.target.value)} placeholder="AI" />
                </Field>
                <Field label="Start date (optional)">
                  <Input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
                </Field>
                <Field label="Duration (optional)" hint="e.g. 2–3 months. Leave blank for permanent roles.">
                  <Input value={form.duration} onChange={(e) => set('duration', e.target.value)} />
                </Field>
                <Field label="Pay, as shown (optional)" hint="e.g. Monthly stipend">
                  <Input value={form.compensation} onChange={(e) => set('compensation', e.target.value)} />
                </Field>
                <Field label="Salary min, KES/month (optional)" hint="Only used for Google's job listings.">
                  <Input type="number" min={1} value={form.salaryMin} onChange={(e) => set('salaryMin', e.target.value)} />
                </Field>
                <Field label="Salary max, KES/month (optional)">
                  <Input type="number" min={1} value={form.salaryMax} onChange={(e) => set('salaryMax', e.target.value)} />
                </Field>
              </div>

              <Field label="Summary" hint="One or two sentences for the careers list and search results.">
                <Textarea rows={3} value={form.summary} onChange={(e) => set('summary', e.target.value)} />
              </Field>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-gray-800">Description</span>
                <RichTextEditor
                  headings
                  value={form.description}
                  onChange={(html) => set('description', html)}
                  placeholder="About the role, what you'll do, what we're looking for, what you get…"
                />
              </div>

              <fieldset className="rounded-lg border border-gray-200 p-4">
                <legend className="px-1 text-sm font-medium text-gray-800">Extra form fields</legend>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.askGithub} onChange={(e) => set('askGithub', e.target.checked)} />
                  Ask for a GitHub profile (optional for applicants)
                </label>
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.askLinkedin} onChange={(e) => set('askLinkedin', e.target.checked)} />
                  Ask for a LinkedIn profile (optional for applicants)
                </label>
              </fieldset>

              <fieldset className="rounded-lg border border-gray-200 p-4 space-y-4">
                <legend className="px-1 text-sm font-medium text-gray-800">When the job leaves the site</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Application cap (optional)" hint="The job closes when this many have applied.">
                    <Input type="number" min={1} value={form.maxApplications} onChange={(e) => set('maxApplications', e.target.value)} />
                  </Field>
                  <Field label="Closing date and time (optional)" hint="Nairobi time.">
                    <Input type="datetime-local" value={form.closesAt} onChange={(e) => set('closesAt', e.target.value)} />
                  </Field>
                </div>
                <p className="text-xs text-gray-500">Whichever comes first. {form.applicationCount} application(s) so far.</p>
              </fieldset>

              <Field label="Status">
                <select className={SELECT} value={form.status} onChange={(e) => set('status', e.target.value as JobForm['status'])}>
                  <option value="DRAFT">Draft (not on the site)</option>
                  <option value="OPEN">Open (on the site and taking applications)</option>
                  <option value="CLOSED">Closed (off the site)</option>
                </select>
              </Field>
              {openButHidden && (
                <p className="flex items-start gap-2 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  {capReached
                    ? 'The cap is already reached, so this job stays off the site. Raise or clear the cap to reopen it.'
                    : 'The closing date has passed, so this job stays off the site. Move or clear the date to reopen it.'}
                </p>
              )}
            </div>

            <div className="border-t px-6 py-4 flex items-center justify-between gap-3">
              {!isNew && form.applicationCount === 0 ? (
                <Button variant="ghost" onClick={remove} className="text-red-600 hover:text-red-700">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button onClick={save} disabled={saving} className="bg-primary-dark hover:bg-primary-dark/90 text-white">
                  {saving && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}
                  Save
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
