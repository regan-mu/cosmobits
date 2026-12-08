import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ChevronDown } from "lucide-react";
import { SERVICE_PAGES, type ServicePageContent } from "@/content/services";
import { BUSINESS_ID, SITE_URL } from "@/lib/seo";
import BookingLink from "./BookingLink";
import JsonLd from "./JsonLd";
import ProjectSteps from "./ProjectSteps";
import Reveal from "./Reveal";
import ServiceHeroArt from "./ServiceHeroArt";
import { Halo, HeroMesh } from "./decor";

/**
 * Service page template (spec 9.4): hero (mesh + the page's one halo), who it's
 * for, what's included, approach with the shared process steps, FAQ, other
 * services, and a closing call to action. Service, BreadcrumbList and FAQPage
 * JSON-LD are rendered alongside.
 */
export default function ServicePage({ page }: { page: ServicePageContent }) {
  const url = `${SITE_URL}/services/${page.slug}`;
  const others = SERVICE_PAGES.filter((s) => s.slug !== page.slug);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: page.name,
        serviceType: page.name,
        description: page.description,
        url,
        // Same @id as the homepage's ProfessionalService, with enough to stand alone on this page
        provider: {
          "@type": "ProfessionalService",
          "@id": BUSINESS_ID,
          name: "CosmoBits Technologies",
          url: SITE_URL,
        },
        areaServed: { "@type": "Country", name: "Kenya" },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: page.name,
          itemListElement: page.offerings.map((o) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: o.title,
              description: o.text,
            },
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: page.name, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <article>
      <JsonLd data={schema} />

      {/* Hero: mesh (bottom fade only), the page's single halo (spec 6.3, 6.5), and the service illustration from 1024px */}
      <section aria-labelledby="page-heading" className="cb-page-hero">
        <HeroMesh hole={false} />
        {/* Below 1024px; from 1024px the halo is drawn behind the art (ServiceHeroArt) */}
        <Halo className="cb-page-halo lg:hidden" />
        <div className="cb-container lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-center lg:gap-16">
          <div>
            <nav aria-label="Breadcrumb">
              <ol className="cb-small flex flex-wrap items-center gap-2 text-cb-muted">
                <li>
                  <Link href="/" className="hover:text-cb-text">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/#services" className="hover:text-cb-text">
                    Services
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-cb-text">
                  {page.name}
                </li>
              </ol>
            </nav>
            <h1
              id="page-heading"
              className="cb-display mt-6 max-w-[22ch] text-balance"
            >
              {page.h1}
            </h1>
            <p className="cb-lead mt-6 max-w-[60ch]">{page.lead}</p>
            <div className="cb-hero__ctas mt-8">
              <BookingLink className="cb-btn cb-btn--lg" />
              <a
                href="#faq"
                className="cb-link relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']"
              >
                Common questions
              </a>
            </div>
          </div>
          <ServiceHeroArt slug={page.slug} />
        </div>
      </section>

      <section
        aria-labelledby="audience-heading"
        className="cb-section cb-section--surface"
      >
        <div className="cb-container">
          <Reveal as="header" className="cb-section-header">
            <h2 id="audience-heading" className="cb-h2">
              Who It&apos;s For
            </h2>
          </Reveal>
          <ul className="grid gap-6 md:grid-cols-3">
            {page.audience.map((item, i) => (
              <Reveal
                as="li"
                key={item.title}
                delay={i * 100}
                className="rounded-xl border border-cb-border bg-cb-bg p-6 lg:p-7"
              >
                <h3 className="cb-h4 text-cb-text">{item.title}</h3>
                <p className="mt-3 text-cb-muted">{item.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="included-heading" className="cb-section">
        <div className="cb-container">
          <Reveal as="header" className="cb-section-header">
            <h2 id="included-heading" className="cb-h2">
              What&apos;s Included
            </h2>
          </Reveal>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {page.offerings.map((item, i) => (
              <Reveal
                as="li"
                key={item.title}
                delay={(i % 3) * 100}
                className="rounded-xl border border-cb-border bg-cb-surface p-6 lg:p-7"
              >
                <CheckCircle2
                  size={22}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="mb-4 text-cb-brand"
                />
                <h3 className="cb-h4 text-cb-text">{item.title}</h3>
                <p className="mt-2 text-cb-muted">{item.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Approach and the shared process steps, as one section (owner, 27 Nov 2026) */}
      <ProjectSteps
        title={page.approach.title}
        intro={page.approach.paragraphs}
      />

      <section id="faq" aria-labelledby="faq-heading" className="cb-section">
        <div className="cb-container">
          <Reveal as="header" className="cb-section-header">
            <h2 id="faq-heading" className="cb-h2">
              Common Questions
            </h2>
          </Reveal>
          <div className="mx-auto max-w-3xl border-t border-cb-border">
            {page.faqs.map((f) => (
              <details key={f.q} className="group border-b border-cb-border">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold text-cb-text [&::-webkit-details-marker]:hidden">
                  <h3>{f.q}</h3>
                  <ChevronDown
                    size={20}
                    aria-hidden="true"
                    className="shrink-0 text-cb-brand transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                  />
                </summary>
                <p className="pb-6 pr-10 text-cb-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="others-heading"
        className="cb-section cb-section--surface"
      >
        <div className="cb-container">
          <Reveal as="header" className="cb-section-header">
            <h2 id="others-heading" className="cb-h2">
              Other Services
            </h2>
          </Reveal>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((s) => (
              <li key={s.slug}>
                <a
                  href={`/services/${s.slug}`}
                  className="flex h-full min-h-20 items-center justify-between gap-3 rounded-xl border border-cb-border bg-cb-bg p-6 transition-colors hover:border-cb-brand/40"
                >
                  <span className="cb-h4 text-cb-text">{s.name}</span>
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-cb-brand"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="cta-heading" className="cb-section">
        <Reveal className="cb-container flex flex-col items-center text-center">
          <h2 id="cta-heading" className="cb-h2">
            Tell Us What You&apos;re Working On
          </h2>
          <p className="cb-lead mx-auto mt-4">
            A first call to understand the problem. We&apos;ll tell you if
            we&apos;re not the right fit.
          </p>
          <BookingLink className="cb-btn cb-btn--lg mt-8" />
        </Reveal>
      </section>
    </article>
  );
}
