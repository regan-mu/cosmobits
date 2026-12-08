'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Briefcase, ExternalLink, Plus, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import JobEditor from './JobEditor';
import { type JobRow, jobStateLabel } from './types';

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null); // job id, or 'new'

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/jobs');
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark" style={{ fontFamily: 'var(--font-display)' }}>
            Jobs
          </h1>
          <p className="text-gray-500 mt-1">
            Adverts on /careers. A job leaves the site when it&apos;s closed, reaches its cap or passes its deadline.
          </p>
        </div>
        <Button onClick={() => setEditing('new')} className="bg-primary-dark hover:bg-primary-dark/90 text-white">
          <Plus className="w-4 h-4 mr-1" />
          New job
        </Button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No jobs yet</h3>
            <p className="text-gray-500">Create one with &ldquo;New job&rdquo;.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/50">
                <TableHead className="font-semibold text-primary-dark">Job</TableHead>
                <TableHead className="font-semibold text-primary-dark">State</TableHead>
                <TableHead className="font-semibold text-primary-dark">Applications</TableHead>
                <TableHead className="font-semibold text-primary-dark">Closes</TableHead>
                <TableHead className="font-semibold text-primary-dark">Updated</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.map((job) => {
                const state = jobStateLabel(job);
                return (
                  <TableRow
                    key={job.id}
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => setEditing(job.id)}
                  >
                    <TableCell>
                      <p className="font-medium text-gray-900">{job.title}</p>
                      <p className="text-xs text-gray-400">/careers/{job.slug}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`${state.className} border font-medium`}>
                        {state.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/admin/applications?jobId=${job.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-sm text-primary-dark hover:underline"
                      >
                        <Users className="w-4 h-4" />
                        {job.applicationCount}
                        {job.maxApplications ? ` / ${job.maxApplications}` : ''}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-gray-700">
                      {job.closesAt ? format(new Date(job.closesAt), 'd MMM yyyy, HH:mm') : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">{format(new Date(job.updatedAt), 'd MMM yyyy')}</TableCell>
                    <TableCell>
                      {job.live && (
                        <a
                          href={`/careers/${job.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`View ${job.title} on the site`}
                          className="text-gray-400 hover:text-primary-dark"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <JobEditor
        jobId={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          fetchJobs();
        }}
      />
    </div>
  );
}
