import Contact from '@/components/site/Contact';
import JsonLd from '@/components/site/JsonLd';
import { BUSINESS_ID, SITE_URL, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Contact CosmoBits | Nairobi, Kenya',
  description:
    'Talk to CosmoBits about AI, software, cloud or IT equipment. Visit us at APA Arcade, Hurlingham, Nairobi, call, email or send a message.',
  path: '/contact',
});

/** /contact (spec 9.0, 9.4): the homepage contact section as a page, with no halo (6.3). */
export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          url: `${SITE_URL}/contact`,
          name: 'Contact CosmoBits',
          about: { '@type': 'ProfessionalService', '@id': BUSINESS_ID, name: 'CosmoBits Technologies', url: SITE_URL },
        }}
      />
      <Contact page />
    </>
  );
}
