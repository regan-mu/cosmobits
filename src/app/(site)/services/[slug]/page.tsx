import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ServicePage from '@/components/site/ServicePage';
import { SERVICE_PAGES, getServicePage } from '@/content/services';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

/** Only the slugs in src/content/services.ts exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getServicePage((await params).slug);
  if (!page) return {};
  return pageMetadata({ title: page.title, description: page.description, path: `/services/${page.slug}` });
}

export default async function Page({ params }: Props) {
  const page = getServicePage((await params).slug);
  if (!page) notFound();
  return <ServicePage page={page} />;
}
