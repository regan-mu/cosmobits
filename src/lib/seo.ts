import type { Metadata } from 'next';

/** Canonical origin. The bare domain redirects here (owner task O1 in the tracker). */
export const SITE_URL = 'https://www.cosmobits.tech';

/** JSON-LD ids for the entities in StructuredData, so other pages can reference them */
export const ORG_ID = `${SITE_URL}/#org`;
export const BUSINESS_ID = `${SITE_URL}/#business`;

/**
 * Metadata for an inner page: absolute title, description, self-referencing
 * canonical, and Open Graph / Twitter tags. The share image comes from the
 * route's opengraph-image / twitter-image files.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'en_KE',
      url: `${SITE_URL}${path}`,
      siteName: 'CosmoBits Technologies',
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}
