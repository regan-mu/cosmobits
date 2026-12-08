import type { Metadata } from 'next';
import Link from 'next/link';
import SiteShell from '@/components/site/SiteShell';
import { SERVICE_LINKS } from '@/content/services';
import { FLAGS } from '@/lib/flags';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

// 4×3 grid of bits in the hero palette (spec 7.6); one cell is left empty
const FILLS = [
  '#453A7D', '#C496C4', '#FFFFFF', '#A879B1',
  '#A879B1', null, '#453A7D', '#C496C4',
  '#C496C4', '#453A7D', '#A879B1', '#FFFFFF',
];
const CELL = 72;
const GAP = 8;

function MissingBit() {
  return (
    <svg
      viewBox={`0 0 ${4 * CELL + 3 * GAP} ${3 * CELL + 2 * GAP}`}
      width={4 * CELL + 3 * GAP}
      height={3 * CELL + 2 * GAP}
      aria-hidden="true"
      className="h-auto w-full max-w-[312px]"
    >
      {FILLS.map((fill, i) => {
        const x = (i % 4) * (CELL + GAP);
        const y = Math.floor(i / 4) * (CELL + GAP);
        return fill ? (
          <rect key={i} x={x} y={y} width={CELL} height={CELL} rx={4} fill={fill} fillOpacity={fill === '#FFFFFF' ? 0.9 : 0.85} />
        ) : (
          <rect
            key={i}
            x={x + 1}
            y={y + 1}
            width={CELL - 2}
            height={CELL - 2}
            rx={4}
            fill="none"
            stroke="#C496C4"
            strokeOpacity={0.6}
            strokeWidth={2}
            strokeDasharray="6 6"
          />
        );
      })}
    </svg>
  );
}

/** 404 (spec 7.6): the grid with one bit missing, a plain message and ways back into the site. */
export default function NotFound() {
  return (
    <SiteShell>
      <section aria-labelledby="not-found-heading" className="cb-section cb-page-top">
        <div className="cb-container flex flex-col items-center text-center">
          <MissingBit />
          <p className="cb-small mt-10 text-cb-brand">Error 404</p>
          <h1 id="not-found-heading" className="cb-h2 mt-3">
            This Page Is Missing a Bit
          </h1>
          <p className="cb-lead mx-auto mt-4">
            The page you&apos;re looking for doesn&apos;t exist or has moved.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            <Link href="/" className="cb-btn cb-btn--lg">
              Back to the homepage
            </Link>
            <Link
              href="/contact"
              className="cb-link relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']"
            >
              Contact us
            </Link>
            {FLAGS.SHOW_CAREERS && (
              <Link
                href="/careers"
                className="cb-link relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']"
              >
                Careers
              </Link>
            )}
          </div>

          <nav aria-labelledby="not-found-services" className="mt-14 w-full max-w-3xl border-t border-cb-border pt-8">
            <h2 id="not-found-services" className="cb-h4 text-cb-text">
              Our Services
            </h2>
            <ul className="mt-4 flex flex-wrap justify-center gap-3">
              {SERVICE_LINKS.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="cb-btn cb-btn--outline">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </SiteShell>
  );
}
