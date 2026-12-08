import { OG_SIZE, ogImage } from '@/lib/og';
import { getLiveJob } from '@/lib/jobs';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Job opening at CosmoBits Technologies, Nairobi';
export const revalidate = 300;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const job = await getLiveJob((await params).slug).catch(() => null);
  return ogImage({ kicker: "We're hiring", title: job?.title ?? 'Careers at CosmoBits' });
}
