import { OG_SIZE, ogImage } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Contact CosmoBits Technologies, Nairobi';

export default function Image() {
  return ogImage({ kicker: 'Contact', title: 'Talk to CosmoBits about your project' });
}
