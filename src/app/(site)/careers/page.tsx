import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getLiveJobs, jobFacts } from '@/lib/jobs';
import { pageMetadata } from '@/lib/seo';

// Refresh at least every 5 minutes so jobs past their deadline drop off without a cron
// (Next needs a literal here; same value as CAREERS_REVALIDATE_SECONDS in src/lib/jobs.ts)
export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: 'Careers at CosmoBits | Nairobi, Kenya',
  description:
    'Open roles at CosmoBits Technologies in Nairobi: AI, software and cloud work for businesses across Africa. Apply online with your CV.',
  path: '/careers',
});

export default async function CareersPage() {
  const jobs = await getLiveJobs();

  return (
    <section aria-labelledby="careers-heading" className="cb-section cb-page-top">
      <div className="cb-container">
        <nav aria-label="Breadcrumb">
          <ol className="cb-small flex flex-wrap items-center gap-2 text-cb-muted">
            <li>
              <Link href="/" className="hover:text-cb-text">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-cb-text">
              Careers
            </li>
          </ol>
        </nav>
        <h1 id="careers-heading" className="cb-display mt-6 max-w-[22ch] text-balance">
          Careers at CosmoBits
        </h1>
        <p className="cb-lead mt-6 max-w-[60ch]">
          We build AI, software and cloud systems for businesses across Africa, from our office in Hurlingham, Nairobi.
        </p>

        {jobs.length === 0 ? (
          <div className="mt-12 max-w-2xl rounded-xl border border-cb-border bg-cb-surface p-6 lg:p-8">
            <h2 className="cb-h4 text-cb-text">No open roles right now</h2>
            <p className="mt-2 text-cb-muted">
              New roles are posted here first. If you&apos;d like to introduce yourself anyway,{' '}
              <Link href="/contact" className="cb-link">
                get in touch
              </Link>
              .
            </p>
          </div>
        ) : (
          <>
            <h2 className="cb-h3 mt-14 text-cb-text">Open Roles</h2>
            <ul className="mt-6 grid gap-4">
              {jobs.map((job) => (
                <li key={job.id}>
                  <Link
                    href={`/careers/${job.slug}`}
                    className="group flex flex-col gap-3 rounded-xl border border-cb-border bg-cb-surface p-6 transition-colors hover:border-cb-brand/40 lg:p-7"
                  >
                    <span className="flex items-start justify-between gap-4">
                      <span className="cb-h4 text-cb-text">{job.title}</span>
                      <ArrowUpRight size={20} aria-hidden="true" className="mt-1 shrink-0 text-cb-brand" />
                    </span>
                    <span className="cb-small text-cb-brand">{jobFacts(job).join(' · ')}</span>
                    <span className="text-cb-muted">{job.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
