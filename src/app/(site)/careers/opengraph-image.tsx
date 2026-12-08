import { OG_SIZE, ogImage } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Careers at CosmoBits Technologies, Nairobi';

export default function Image() {
  return ogImage({ kicker: 'Careers', title: 'Work on AI and software at CosmoBits' });
}
