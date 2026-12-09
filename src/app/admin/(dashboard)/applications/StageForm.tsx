'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import { AlertTriangle, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  EMAIL_BY_DEFAULT,
  fillTokens,
  templateFor,
  unfilledBlanks,
  type PipelineStatus,
  type TemplateContext,
} from '@/lib/hiring-templates';
import { APPLICATION_STATUS, type ApplicationStatusKey } from './types';

const RichTextEditor = dynamic(() => import('@/components/editor/RichTextEditor'), {
  ssr: false,
  loading: () => <div className="min-h-50 rounded-lg border border-gray-200 bg-gray-50 animate-pulse" />,
});

const SELECT =
  'h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent';

export const EMAIL_ONLY = 'EMAIL_ONLY';

type Props = {
  /** Current stage (single applicant); omitted for bulk */
  currentStatus?: ApplicationStatusKey;
  /** Single: everything known, so the draft is shown fully personalised. Bulk: tokens stay for the server to fill. */
  context: Partial<TemplateContext> & { senderName: string };
  bulkCount?: number;
  /** Sends { status, comment, email } and resolves to an error message or null */
  onSubmit: (payload: { status: string; comment: string; email: { subject: string; body: string } | null }) => Promise<
    string | null
  >;
};

/**
 * Change an applicant's stage, with the stage's email pre-filled for review.
 * [[blanks]] must be filled before it can be sent (the API checks too).
 */
export default function StageForm({ currentStatus, context, bulkCount, onSubmit }: Props) {
  const [status, setStatus] = useState<string>('');
  const [sendEmail, setSendEmail] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const bulk = bulkCount != null;

  const chooseStatus = (next: string) => {
    setStatus(next);
    const stage = (next === EMAIL_ONLY ? currentStatus : next) as PipelineStatus | undefined;
    const draft = stage && next !== EMAIL_ONLY ? templateFor(stage, { firstName: '', jobTitle: '', ...context } as TemplateContext) : null;
    if (draft) {
      // Single: fill names now so the admin reads exactly what goes out. Bulk: leave {{firstName}} for each applicant.
      const fill = (t: string, html: boolean) =>
        bulk ? fillTokens(t, { senderName: context.senderName, jobTitle: context.jobTitle }, { html }) : fillTokens(t, context, { html });
      setSubject(fill(draft.subject, false));
      setBody(fill(draft.body, true));
    } else {
      setSubject('');
      setBody(bulk ? '<p>Dear {{firstName}},</p><p></p>' : `<p>Dear ${context.firstName ?? ''},</p><p></p>`);
    }
    setSendEmail(next === EMAIL_ONLY || EMAIL_BY_DEFAULT.includes(next as PipelineStatus));
  };

  const blanks = useMemo(() => (sendEmail ? unfilledBlanks(subject + body) : []), [sendEmail, subject, body]);

  const submit = async () => {
    if (!status) return;
    if (sendEmail && blanks.length) {
      toast.error('Fill in the highlighted [[ ]] parts first');
      return;
    }
    setSaving(true);
    const error = await onSubmit({
      status: status === EMAIL_ONLY ? (currentStatus as string) : status,
      comment,
      email: sendEmail ? { subject, body } : null,
    });
    setSaving(false);
    if (!error) {
      setStatus('');
      setSendEmail(false);
      setComment('');
    }
  };

  const stages = Object.entries(APPLICATION_STATUS).filter(([value]) => value !== currentStatus);
  const verb = status === EMAIL_ONLY ? 'Send email' : sendEmail ? 'Update and send email' : 'Update status';

  return (
    <div className="rounded-lg border border-gray-200 p-4 space-y-3">
      <p className="text-sm font-medium text-gray-800">
        {bulk ? `Move ${bulkCount} selected application${bulkCount === 1 ? '' : 's'}` : 'Move to the next stage'}
      </p>
      <select aria-label="New status" className={SELECT} value={status} onChange={(e) => chooseStatus(e.target.value)}>
        <option value="">Choose a stage</option>
        {stages.map(([value, { label }]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
        {!bulk && <option value={EMAIL_ONLY}>Email only (keep the current stage)</option>}
      </select>

      {status && (
        <>
          {status !== EMAIL_ONLY && (
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
              <Mail className="w-4 h-4 text-gray-400" />
              Email {bulk ? 'each applicant' : 'the applicant'}
            </label>
          )}

          {sendEmail && (
            <div className="space-y-2">
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" aria-label="Email subject" />
              <RichTextEditor key={status} value={body} onChange={setBody} placeholder="Message" />
              {bulk && (
                <p className="text-xs text-gray-500">
                  {'{{firstName}}'} and {'{{jobTitle}}'} are filled in for each applicant when it&apos;s sent.
                </p>
              )}
              {blanks.length > 0 && (
                <div className="flex items-start gap-2 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    Replace these before sending:
                    <ul className="mt-1 list-disc pl-5">
                      {blanks.map((b, i) => (
                        <li key={i}>[[{b}]]</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          <Textarea
            rows={2}
            placeholder="Internal note (optional, not sent)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <Button
            onClick={submit}
            disabled={saving || (sendEmail && blanks.length > 0)}
            className="bg-primary-dark hover:bg-primary-dark/90 text-white"
          >
            {saving && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}
            {verb}
          </Button>
        </>
      )}
    </div>
  );
}
