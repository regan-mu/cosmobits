'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Briefcase, Download, ExternalLink, Loader2, Mail, Phone, ShieldCheck } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { APPLICATION_STATUS, type ApplicationDetail, type ApplicationStatusKey } from './types';

const SELECT =
  'h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent';

const kb = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export default function ApplicationDrawer({
  applicationId,
  onClose,
  onUpdated,
}: {
  applicationId: string | null;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [app, setApp] = useState<ApplicationDetail | null>(null);
  const [newStatus, setNewStatus] = useState<ApplicationStatusKey | ''>('');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setApp(null);
    setNewStatus('');
    setComment('');
    if (!applicationId) return;
    fetch(`/api/admin/applications/${applicationId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setApp)
      .catch(() => toast.error('Could not load the application'));
  }, [applicationId]);

  const updateStatus = async () => {
    if (!app || !newStatus) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/applications/${app.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, comment }),
      });
      if (!res.ok) throw new Error();
      setApp(await res.json());
      setNewStatus('');
      setComment('');
      toast.success('Status updated');
      onUpdated();
    } catch {
      toast.error('Could not update the status');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={applicationId != null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-xl p-0 flex flex-col bg-white">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="text-primary-dark">{app?.name ?? 'Application'}</SheetTitle>
        </SheetHeader>

        {!app ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <Briefcase className="w-4 h-4 text-gray-400" />
              {app.job.title}
              <Badge variant="outline" className={`${APPLICATION_STATUS[app.currentStatus].className} border ml-auto`}>
                {APPLICATION_STATUS[app.currentStatus].label}
              </Badge>
            </div>

            <dl className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <a href={`mailto:${app.email}`} className="text-primary-dark hover:underline">
                  {app.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-400" />
                <a href={`tel:${app.phone.replace(/[^\d+]/g, '')}`} className="text-primary-dark hover:underline">
                  {app.phone}
                </a>
              </div>
              {app.githubUrl && (
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                  <a href={app.githubUrl} target="_blank" rel="noopener noreferrer" className="text-primary-dark hover:underline">
                    {app.githubUrl.replace(/^https:\/\/(www\.)?/, '')}
                  </a>
                </div>
              )}
              {app.linkedinUrl && (
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                  <a href={app.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-primary-dark hover:underline">
                    {app.linkedinUrl.replace(/^https:\/\/(www\.)?/, '')}
                  </a>
                </div>
              )}
            </dl>

            {app.resume && (
              <a
                href={`/api/admin/applications/${app.id}/resume`}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-4 hover:border-primary-dark/40"
              >
                <span>
                  <span className="block text-sm font-medium text-gray-900">{app.resume.fileName}</span>
                  <span className="block text-xs text-gray-500">{kb(app.resume.size)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-dark">
                  <Download className="w-4 h-4" />
                  Download CV
                </span>
              </a>
            )}

            <div className="text-xs text-gray-500 space-y-1">
              <p>Applied {format(new Date(app.createdAt), 'd MMM yyyy, HH:mm')}</p>
              <p className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Consent to store their application given {format(new Date(app.consentAt), 'd MMM yyyy, HH:mm')}
              </p>
              {!app.emailSent && <p className="text-amber-700">Confirmation emails not sent{app.emailError ? `: ${app.emailError}` : ''}</p>}
            </div>

            <div className="rounded-lg border border-gray-200 p-4 space-y-3">
              <p className="text-sm font-medium text-gray-800">Change status</p>
              <select
                aria-label="New status"
                className={SELECT}
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as ApplicationStatusKey)}
              >
                <option value="">Choose a status</option>
                {Object.entries(APPLICATION_STATUS)
                  .filter(([value]) => value !== app.currentStatus)
                  .map(([value, { label }]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
              </select>
              <Textarea rows={3} placeholder="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
              <Button
                onClick={updateStatus}
                disabled={!newStatus || saving}
                className="bg-primary-dark hover:bg-primary-dark/90 text-white"
              >
                {saving && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}
                Update status
              </Button>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-800 mb-3">History</p>
              <ol className="space-y-3 border-l border-gray-200 pl-4">
                {[...app.statusHistory].reverse().map((h) => (
                  <li key={h.id} className="text-sm">
                    <span className="font-medium text-gray-900">{APPLICATION_STATUS[h.status].label}</span>
                    <span className="text-gray-400"> · {format(new Date(h.createdAt), 'd MMM yyyy, HH:mm')}</span>
                    {h.updatedBy && <span className="text-gray-400"> · {h.updatedBy}</span>}
                    {h.comment && <p className="mt-1 text-gray-600 whitespace-pre-line">{h.comment}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
