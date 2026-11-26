import { SERVICE_PAGES, getServicePage } from '@/content/services';
import { OG_SIZE, ogImage } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'CosmoBits Technologies service';

export function generateStaticParams() {
  return SERVICE_PAGES.map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const page = getServicePage((await params).slug);
  return ogImage({ kicker: page?.name ?? 'Services', title: page?.h1 ?? 'CosmoBits Technologies' });
}
