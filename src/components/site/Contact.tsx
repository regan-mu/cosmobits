import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { CONTACT, whatsappUrl } from '@/lib/contact';
import { FLAGS } from '@/lib/flags';
import ContactForm from './ContactForm';
import RecaptchaProvider from './RecaptchaProvider';
import IconTile from './IconTile';
import { SOCIALS } from './SocialIcons';
import Reveal from './Reveal';
import { Arc } from './decor';

const ITEM = 'flex items-center gap-3 sm:gap-4';
const TITLE = 'text-base font-semibold leading-snug text-cb-text';
const DETAIL = 'mt-0.5 text-sm leading-5 text-cb-muted';
// Invisible extension around small text links, so they're 44px+ touch targets without changing the layout
const HIT = "relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']";

/** "8:00–18:00" → "8am–6pm", so the hours fit on one line beside their icon */
const shortHours = (range: string) =>
  range
    .split('–')
    .map((t) => {
      const [h, m] = t.split(':').map(Number);
      const hour12 = h % 12 || 12;
      return `${hour12}${m ? `:${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`;
    })
    .join('–');

const PILL =
  'inline-flex min-h-11 items-center gap-2 rounded-full border border-cb-brand/30 bg-cb-brand/10 px-4 text-[0.9375rem] font-medium text-cb-brand transition-colors hover:bg-cb-brand/20';

/**
 * Block 10 (spec 7.3): the previous site's layout (owner preference), in the
 * current branding. Contact details and quick links on the left, the form on
 * the right. The details come first in the source, so keyboard and
 * screen-reader order match the visual order at every width (as on the old
 * site, the details sit above the form on mobile).
 */
export default function Contact({ page = false }: { page?: boolean }) {
  const { address } = CONTACT;
  // On /contact the section is the page: an H1, and every heading below it one level up
  const Heading = page ? 'h1' : 'h2';
  const H3 = page ? 'h2' : 'h3';
  const H4 = page ? 'h3' : 'h4';

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={`cb-section relative isolate overflow-hidden${page ? ' cb-page-top' : ''}`}
    >
      {/* Calm on the contact page: no arc or halo there (spec 6.3) */}
      {!page && (
        <Arc className="-bottom-[440px] -left-[440px] h-[640px] w-[640px] lg:-bottom-[640px] lg:-left-[620px] lg:h-[1000px] lg:w-[1000px]" />
      )}
      <div className="cb-container">
        <Reveal as="header" className="cb-section-header">
          <Heading id="contact-heading" className={page ? 'cb-display' : 'cb-h2'}>
            {page ? 'Contact CosmoBits' : 'Get in Touch'}
          </Heading>
          {/* Wider than other section intros (owner): fits on one line on desktop */}
          <p className="cb-lead text-balance" style={{ maxWidth: '52rem' }}>
            Tell us about your project or ask us a question. We&apos;ll reply {CONTACT.replyTime}.
          </p>
        </Reveal>

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">

          <Reveal from="left" delay={100} className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-cb-border bg-cb-surface p-5 sm:p-6 lg:p-8">
              <H3 className="cb-h4 text-cb-text">Contact Information</H3>
              {/* Each item is as tall as its 48px icon tile: a title and one smaller line, as on the previous site */}
              <ul className="mt-6 space-y-5">
                <li className={ITEM}>
                  <IconTile icon={MapPin} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <H4 className={TITLE}>Visit Us</H4>
                      <a
                        href={CONTACT.mapsUrl}
                        target="_blank"
                        rel="noopener"
                        className="cb-link relative text-xs after:absolute after:-inset-x-2 after:-inset-y-3.5 after:content-['']"
                      >
                        Get directions
                        <span className="cb-sr-only"> (opens Google Maps in a new tab)</span>
                      </a>
                    </div>
                    <address className={`${DETAIL} not-italic`}>
                      {address.line1}, {address.area}
                    </address>
                  </div>
                </li>
                <li className={ITEM}>
                  <IconTile icon={Phone} />
                  <div className="min-w-0">
                    <H4 className={TITLE}>Call Us</H4>
                    <a href={`tel:${CONTACT.phoneE164}`} className={`${DETAIL} ${HIT} block hover:text-cb-text`}>
                      {CONTACT.phoneDisplay}
                    </a>
                  </div>
                </li>
                <li className={ITEM}>
                  <IconTile icon={Mail} />
                  <div className="min-w-0">
                    <H4 className={TITLE}>Email Us</H4>
                    <a href={`mailto:${CONTACT.email}`} className={`${DETAIL} ${HIT} block hover:text-cb-text`}>
                      {CONTACT.email}
                    </a>
                  </div>
                </li>
                <li className={ITEM}>
                  <IconTile icon={Clock} />
                  <div className="min-w-0">
                    <H4 className={TITLE}>Working Hours</H4>
                    <p className={DETAIL}>
                      {CONTACT.hours.map((h) => `${h.days} ${shortHours(h.time)}`).join(', ')}
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-cb-border bg-cb-surface p-5 sm:p-6 lg:p-8">
              <H3 className="cb-h4 text-cb-text">Quick Connect</H3>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={`mailto:${CONTACT.email}`} className={PILL}>
                  <Mail size={16} aria-hidden="true" />
                  Email Us
                </a>
                <a href={`tel:${CONTACT.phoneE164}`} className={PILL}>
                  <Phone size={16} aria-hidden="true" />
                  Call Now
                </a>
                {CONTACT.whatsappE164 && (
                  <a href={whatsappUrl(CONTACT.whatsappE164)} className={PILL}>
                    <MessageCircle size={16} aria-hidden="true" />
                    WhatsApp
                  </a>
                )}
              </div>

              {FLAGS.SHOW_COMPANY_PROFILE && (
                <p className="cb-small mt-6 border-t border-cb-border pt-5 text-cb-muted">
                  Buying through a tender or procurement process?{' '}
                  <a href="/cosmobits-company-profile.pdf" className="cb-link">
                    Download our company profile (PDF)
                  </a>
                </p>
              )}
            </div>

            {SOCIALS.length > 0 && (
              <div className="rounded-xl border border-cb-border bg-cb-surface p-5 sm:p-6 lg:p-8">
                <H3 className="cb-h4 text-cb-text">Follow Us</H3>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {SOCIALS.map(({ key, label, href, Icon }) => (
                    <li key={key}>
                      <a href={href} target="_blank" rel="noopener" className={PILL}>
                        <Icon size={15} />
                        {label}
                        <span className="cb-sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>

          <Reveal from="right" delay={200} className="lg:col-span-7">
            <RecaptchaProvider>
              <ContactForm titleAs={H3} />
            </RecaptchaProvider>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
