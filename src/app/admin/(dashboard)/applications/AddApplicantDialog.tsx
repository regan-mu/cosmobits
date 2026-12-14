'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { APPLICATION_STATUS } from './types';

type JobOption = { id: string; title: string };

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

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobs: JobOption[];
  /** Job to pre-select, e.g. the one the list is filtered to */
  defaultJobId?: string;
  /** Called with the new application's id */
  onAdded: (id: string) => void;
};

/**
 * Add an applicant who applied another way, such as by email. No email is
 * sent; stage emails can be sent from the applicant's drawer as usual.
 */
export default function AddApplicantDialog({ open, onOpenChange, jobs, defaultJobId, onAdded }: Props) {
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/applications', { method: 'POST', body: new FormData(e.currentTarget) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'The applicant could not be saved');
      toast.success('Applicant added');
      onAdded(data.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'The applicant could not be saved');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-xl">
        <DialogTitle className="text-primary-dark">Add an applicant</DialogTitle>
        <DialogDescription>
          For someone who applied another way, such as by email. Nothing is emailed to them.
        </DialogDescription>
        {open && (
          <form onSubmit={submit} className="space-y-4">
            <Field label="Job">
              <select name="jobId" required defaultValue={defaultJobId ?? ''} className={SELECT}>
                <option value="" disabled>
                  Choose a job
                </option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <Input name="name" required minLength={2} maxLength={120} autoComplete="off" />
              </Field>
              <Field label="Email">
                <Input name="email" type="email" required maxLength={200} autoComplete="off" />
              </Field>
              <Field label="Phone" hint="Optional">
                <Input name="phone" type="tel" placeholder="+254 712 345 678" autoComplete="off" />
              </Field>
              <Field label="Stage">
                <select name="status" defaultValue="NEW" className={SELECT}>
                  {Object.entries(APPLICATION_STATUS).map(([value, { label }]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="GitHub" hint="Optional">
                <Input name="githubUrl" type="url" placeholder="https://github.com/…" autoComplete="off" />
              </Field>
              <Field label="LinkedIn" hint="Optional">
                <Input name="linkedinUrl" type="url" placeholder="https://www.linkedin.com/in/…" autoComplete="off" />
              </Field>
            </div>
            <Field label="CV" hint="Optional. PDF or Word, up to 4 MB.">
              <Input
                name="cv"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              />
            </Field>
            <Field label="Where it came from" hint="Optional. Saved in the applicant's history.">
              <Textarea name="comment" maxLength={500} rows={2} placeholder="e.g. Emailed to hello@cosmobits.tech on 12 Dec" />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" disabled={saving} onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="bg-primary-dark text-white hover:bg-primary-dark/90">
                {saving && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Add applicant
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
