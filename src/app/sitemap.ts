import type { MetadataRoute } from 'next';
import { SERVICE_PAGES } from '@/content/services';
import { FLAGS } from '@/lib/flags';
import { getLiveJobs } from '@/lib/jobs';
import { SITE_URL } from '@/lib/seo';

/**
 * sitemap.xml (spec 9.2). List only pages we want ranked: /privacy and /terms
 * stay out until their legal review (tracker, owner content #20).
 * Update `lastModified` when a page's content changes; new routes are added
 * here as they ship (service pages, /about, /contact, blog).
 */
const ROUTES: { path: string; lastModified: string; priority: number }[] = [
  { path: '/', lastModified: '2026-11-27', priority: 1 },
  ...(FLAGS.SHOW_SERVICE_PAGES
    ? SERVICE_PAGES.map(({ slug }) => ({ path: `/services/${slug}`, lastModified: '2026-11-27', priority: 0.9 }))
    : []),
  { path: '/contact', lastModified: '2026-11-28', priority: 0.7 },
];

// Live jobs come from the database, so refresh with the careers pages
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = ROUTES.map(({ path, lastModified, priority }) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    lastModified,
    priority,
  }));
  if (!FLAGS.SHOW_CAREERS) return pages;

  // Only live jobs (getLiveJobs never throws: a database problem just leaves them out)
  const jobs = await getLiveJobs();
  return [
    ...pages,
    { url: `${SITE_URL}/careers`, lastModified: jobs[0]?.updatedAt ?? '2026-12-08', priority: 0.6 },
    ...jobs.map((job) => ({ url: `${SITE_URL}/careers/${job.slug}`, lastModified: job.updatedAt, priority: 0.6 })),
  ];
}
