import SiteShell from '@/components/site/SiteShell';

/** Public site pages; the shell is shared with the root not-found page. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
