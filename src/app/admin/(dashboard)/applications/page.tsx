'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ChevronRight, FileText, Inbox, Mail, MailX, Search, UserPlus, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import StageForm from './StageForm';
import ApplicationDrawer from './ApplicationDrawer';
import AddApplicantDialog from './AddApplicantDialog';
import { APPLICATION_STATUS, type ApplicationRow } from './types';

type JobOption = { id: string; title: string };
type Paging = { page: number; limit: number; total: number; totalPages: number };

const SELECT =
  'h-9 rounded-md border border-gray-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent';

function ApplicationsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [rows, setRows] = useState<ApplicationRow[]>([]);
  const [jobs, setJobs] = useState<JobOption[]>([]);
  const [paging, setPaging] = useState<Paging>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [jobId, setJobId] = useState(searchParams.get('jobId') || '');
  const [openId, setOpenId] = useState<string | null>(searchParams.get('id'));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const { data: session } = useSession();

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(paging.page), limit: String(paging.limit) });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      if (jobId) params.set('jobId', jobId);
      const res = await fetch(`/api/admin/applications?${params}`);
      const data = await res.json();
      setRows(data.applications || []);
      setSelected(new Set());
      if (data.pagination) setPaging(data.pagination);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  }, [paging.page, paging.limit, search, status, jobId]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  useEffect(() => {
    fetch('/api/admin/jobs')
      .then((r) => r.json())
      .then((d) => setJobs((d.jobs || []).map((j: JobOption) => ({ id: j.id, title: j.title }))))
      .catch(() => {});
  }, []);

  const closeDrawer = () => {
    setOpenId(null);
    if (searchParams.get('id')) router.replace('/admin/applications');
  };

  const hasFilters = search || status || jobId;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const selectedRows = rows.filter((r) => selected.has(r.id));
  const sameJob = selectedRows.length > 0 && selectedRows.every((r) => r.job.id === selectedRows[0].job.id);

  const bulkMove = async (payload: { status: string; comment: string; email: { subject: string; body: string } | null }) => {
    try {
      const res = await fetch('/api/admin/applications/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [...selected], ...payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update the applications');
      const failed = (data.results as { emailError: string | null }[]).filter((r) => r.emailError);
      if (payload.email && failed.length) {
        toast.warning(`Stages saved, but ${failed.length} email(s) failed: ${failed[0].emailError}`);
      } else {
        toast.success(`${data.results.length} application(s) updated${payload.email ? ' and emailed' : ''}`);
      }
      setBulkOpen(false);
      fetchRows();
      return null;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not update the applications';
      toast.error(message);
      return message;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark" style={{ fontFamily: 'var(--font-display)' }}>
            Applications
          </h1>
          <p className="text-gray-500 mt-1">Job applications from /careers and ones added by the team, with their CVs.</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{paging.total} total</span>
          <Button onClick={() => setAddOpen(true)} className="bg-primary-dark text-white hover:bg-primary-dark/90">
            <UserPlus className="mr-1.5 h-4 w-4" />
            Add applicant
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPaging((p) => ({ ...p, page: 1 }));
            }}
            className="pl-10"
          />
        </div>
        <select
          aria-label="Job"
          className={SELECT}
          value={jobId}
          onChange={(e) => {
            setJobId(e.target.value);
            setPaging((p) => ({ ...p, page: 1 }));
          }}
        >
          <option value="">All jobs</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>
        <select
          aria-label="Status"
          className={SELECT}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPaging((p) => ({ ...p, page: 1 }));
          }}
        >
          <option value="">All statuses</option>
          {Object.entries(APPLICATION_STATUS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-500"
            onClick={() => {
              setSearch('');
              setStatus('');
              setJobId('');
            }}
          >
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {selected.size > 0 && (
        <div className="sticky top-16 z-20 flex items-center justify-between gap-3 rounded-xl bg-primary-dark px-4 py-3 text-sm text-white shadow">
          <span>{selected.size} selected</span>
          <span className="flex gap-2">
            <Button size="sm" variant="ghost" className="text-white/80 hover:text-white" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
            <Button size="sm" className="bg-white text-primary-dark hover:bg-white/90" onClick={() => setBulkOpen(true)}>
              Move and email…
            </Button>
          </span>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No applications found</h3>
            <p className="text-gray-500">{hasFilters ? 'Try different filters.' : 'They will appear here as people apply.'}</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/50">
                <TableHead className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    checked={allOnPage}
                    onChange={() => setSelected(allOnPage ? new Set() : new Set(rows.map((r) => r.id)))}
                  />
                </TableHead>
                <TableHead className="font-semibold text-primary-dark">Applicant</TableHead>
                <TableHead className="font-semibold text-primary-dark">Job</TableHead>
                <TableHead className="font-semibold text-primary-dark">Status</TableHead>
                <TableHead className="font-semibold text-primary-dark">CV</TableHead>
                <TableHead className="font-semibold text-primary-dark">Emails</TableHead>
                <TableHead className="font-semibold text-primary-dark">Applied</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="cursor-pointer hover:bg-gray-50" onClick={() => setOpenId(row.id)}>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      aria-label={`Select ${row.name}`}
                      checked={selected.has(row.id)}
                      onChange={() => toggle(row.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-gray-900">{row.name}</p>
                    <p className="text-sm text-gray-500">{row.email}</p>
                  </TableCell>
                  <TableCell className="text-sm text-gray-700">{row.job.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`${APPLICATION_STATUS[row.currentStatus].className} border font-medium`}>
                      {APPLICATION_STATUS[row.currentStatus].label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {row.resume ? (
                      <a
                        href={`/api/admin/applications/${row.id}/resume`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-sm text-primary-dark hover:underline"
                      >
                        <FileText className="w-4 h-4" />
                        Download
                      </a>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {row.source === 'ADMIN' ? (
                      <span className="text-sm text-gray-500">Added by team</span>
                    ) : row.emailSent ? (
                      <span className="flex items-center gap-1.5 text-green-600 text-sm">
                        <Mail className="w-4 h-4" />
                        Sent
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-gray-400 text-sm">
                        <MailX className="w-4 h-4" />
                        Not sent
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-700">{format(new Date(row.createdAt), 'd MMM yyyy, HH:mm')}</TableCell>
                  <TableCell>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {paging.totalPages > 1 && (
          <div className="border-t border-gray-100 px-4 py-3 flex items-center justify-between text-sm">
            <Button
              variant="outline"
              size="sm"
              disabled={paging.page <= 1}
              onClick={() => setPaging((p) => ({ ...p, page: p.page - 1 }))}
            >
              Previous
            </Button>
            <span className="text-gray-500">
              Page {paging.page} of {paging.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={paging.page >= paging.totalPages}
              onClick={() => setPaging((p) => ({ ...p, page: p.page + 1 }))}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      <AddApplicantDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        jobs={jobs}
        defaultJobId={jobId || undefined}
        onAdded={(id) => {
          setAddOpen(false);
          fetchRows();
          setOpenId(id);
        }}
      />

      <ApplicationDrawer applicationId={openId} onClose={closeDrawer} onUpdated={fetchRows} />

      <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-2xl">
          <DialogTitle className="text-primary-dark">Move {selected.size} application(s)</DialogTitle>
          <p className="text-sm text-gray-500">
            {selectedRows.map((r) => r.name).join(', ')}
          </p>
          {bulkOpen && (
            <StageForm
              bulkCount={selected.size}
              context={{
                senderName: session?.user?.name ?? 'The CosmoBits team',
                ...(sameJob ? { jobTitle: selectedRows[0].job.title } : {}),
              }}
              onSubmit={bulkMove}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-gray-500">Loading...</div>}>
      <ApplicationsContent />
    </Suspense>
  );
}
