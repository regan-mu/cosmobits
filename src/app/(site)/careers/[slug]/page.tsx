import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { cache } from "react";
import ApplyForm from "@/components/site/ApplyForm";
import JsonLd from "@/components/site/JsonLd";
import RecaptchaProvider from "@/components/site/RecaptchaProvider";
import { Halo, HeroMesh } from "@/components/site/decor";
import { closingLine, getLiveJob, jobFacts, type PublicJob } from "@/lib/jobs";
import { CONTACT } from "@/lib/contact";
import { ORG_ID, SITE_URL, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

// Built on first request and refreshed on admin save, on reaching the cap, and at
// least every 5 minutes (so a passed deadline takes the page down: owner, 8 Dec 2026)
export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

const loadJob = cache(async (slug: string) => getLiveJob(slug));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await loadJob((await params).slug);
  if (!job) return {};
  return pageMetadata({
    title: `${job.title} | Careers at CosmoBits`,
    description: job.summary.slice(0, 160),
    path: `/careers/${job.slug}`,
  });
}

function jobPostingSchema(job: PublicJob) {
  const url = `${SITE_URL}/careers/${job.slug}`;
  const posting: Record<string, unknown> = {
    "@type": "JobPosting",
    "@id": `${url}#job`,
    title: job.title,
    description: job.description,
    datePosted: (job.publishedAt ?? job.updatedAt).toISOString(),
    employmentType: job.employmentType,
    hiringOrganization: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "CosmoBits Technologies",
      sameAs: SITE_URL,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        streetAddress: `${CONTACT.address.line1}, ${CONTACT.address.area}`,
        addressLocality: CONTACT.address.city,
        addressCountry: "KE",
      },
    },
    directApply: true,
    url,
  };
  if (job.closesAt) posting.validThrough = job.closesAt.toISOString();
  if (job.workplaceType === "REMOTE") {
    posting.jobLocationType = "TELECOMMUTE";
    posting.applicantLocationRequirements = {
      "@type": "Country",
      name: "Kenya",
    };
  }
  if (job.salaryMin || job.salaryMax) {
    posting.baseSalary = {
      "@type": "MonetaryAmount",
      currency: "KES",
      value: {
        "@type": "QuantitativeValue",
        ...(job.salaryMin ? { minValue: job.salaryMin } : {}),
        ...(job.salaryMax ? { maxValue: job.salaryMax } : {}),
        unitText: "MONTH",
      },
    };
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      posting,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Careers",
            item: `${SITE_URL}/careers`,
          },
          { "@type": "ListItem", position: 3, name: job.title, item: url },
        ],
      },
    ],
  };
}

// Prose styles as utilities (globals.css edits go stale in next dev here)
const PROSE = [
  "text-cb-muted",
  "[&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:tracking-[-0.01em] [&_h2]:mt-12 [&_h2]:mb-4 [&_h2]:text-cb-text [&_h2:first-child]:mt-0",
  "[&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-cb-text",
  "[&_h4]:mt-6 [&_h4]:mb-2 [&_h4]:font-semibold [&_h4]:text-cb-text",
  "[&_p]:mb-4 [&_strong]:text-cb-text",
  "[&_ul]:mb-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_ol]:mb-6 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6",
  "[&_li]:pl-1 [&_li::marker]:text-cb-brand [&_li_ul]:mt-2 [&_li_ul]:mb-0",
  "[&_a]:text-cb-brand [&_a]:underline [&_a]:underline-offset-4",
].join(" ");

/** Centred reading column shared by the hero, description and form. An inner wrapper, because
 * .cb-container sets its own max-width in plain CSS, which beats max-w-* utilities. */
const COLUMN = "mx-auto w-full max-w-3xl";

/** The cap/deadline rule as a banner, so applicants see it before they start. */
function ClosingBanner({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return (
    <p
      className={`flex items-start gap-3 rounded-xl border border-cb-brand/40 bg-cb-brand/10 px-5 py-4 font-medium text-cb-text ${className}`}
    >
      <Clock
        size={20}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-cb-brand"
      />
      {text}
    </p>
  );
}

export default async function JobPage({ params }: Props) {
  const job = await loadJob((await params).slug);
  if (!job) notFound();

  const facts = jobFacts(job);
  const closing = closingLine(job);

  return (
    <article>
      <JsonLd data={jobPostingSchema(job)} />

      <section aria-labelledby="job-heading" className="cb-page-hero">
        <HeroMesh hole={false} />
        <Halo className="cb-page-halo" />
        <div className="cb-container">
          <div className={COLUMN}>
            <h1 id="job-heading" className="cb-display text-balance">
              {job.title}
            </h1>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Role details">
              {facts.map((fact) => (
                <li
                  key={fact}
                  className="cb-small rounded-full border border-cb-border bg-cb-surface px-3 py-1.5 text-cb-text"
                >
                  {fact}
                </li>
              ))}
            </ul>
            <p className="cb-lead mt-6">{job.summary}</p>
            {closing && <ClosingBanner text={closing} className="mt-8" />}
            <div className="cb-hero__ctas mt-8">
              <a href="#apply" className="cb-btn cb-btn--lg">
                Apply now
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="About the role"
        className="pb-[clamp(4rem,3rem+4vw,7.5rem)]"
      >
        <div className="cb-container">
          <div className={COLUMN}>
            {/* Sanitised on save in the admin API (sanitizeDescription) */}
            <div
              className={PROSE}
              dangerouslySetInnerHTML={{ __html: job.description }}
            />
          </div>
        </div>
      </section>

      <section
        id="apply"
        aria-labelledby="apply-heading"
        className="cb-section cb-section--surface scroll-mt-20"
      >
        <div className="cb-container">
          <div className={COLUMN}>
            <h2 id="apply-heading" className="cb-h2">
              Apply for This Role
            </h2>
            {closing && <ClosingBanner text={closing} className="mt-6" />}
            <div className="mt-8">
              <RecaptchaProvider>
                <ApplyForm
                  jobId={job.id}
                  jobTitle={job.title}
                  askGithub={job.askGithub}
                  askLinkedin={job.askLinkedin}
                />
              </RecaptchaProvider>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
