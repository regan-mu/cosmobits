import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 };

const FONTS = join(process.cwd(), 'src', 'assets', 'fonts');

/**
 * Share image for inner pages (spec 9.0): the brand background, grid and
 * halo, the logo, the page title and a short kicker. Rendered at build time.
 */
export async function ogImage({ kicker, title }: { kicker: string; title: string }) {
  const [logo, semibold, bold] = await Promise.all([
    readFile(join(process.cwd(), 'public', 'cosmobits-technologies-logo-web.png')),
    readFile(join(FONTS, 'schibsted-grotesk-latin-600-normal.woff')),
    readFile(join(FONTS, 'schibsted-grotesk-latin-700-normal.woff')),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          backgroundColor: '#150F33',
          backgroundImage:
            'radial-gradient(circle at 88% 18%, rgba(168,121,177,0.38), rgba(69,58,125,0.23) 28%, rgba(21,15,51,0) 52%), linear-gradient(to right, rgba(196,150,196,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(196,150,196,0.07) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 80px 80px, 80px 80px',
          color: '#FFFFFF',
          fontFamily: 'Schibsted Grotesk',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={228} height={72} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 30, color: '#C496C4', fontWeight: 600 }}>{kicker}</div>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 1000 }}>
            {title}
          </div>
        </div>
        <div style={{ fontSize: 26, fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>cosmobits.tech · Nairobi, Kenya</div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Schibsted Grotesk', data: semibold, weight: 600, style: 'normal' },
        { name: 'Schibsted Grotesk', data: bold, weight: 700, style: 'normal' },
      ],
    },
  );
}
