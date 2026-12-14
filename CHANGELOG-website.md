# Website changelog

One line per change, so the team can review what moved and why. Spec: `.agents/ui-rewrite.md`. Progress: `.agents/ui-rewrite-tracker.md`.

## 2026-12-14: Add applicants from the admin (branch `hiring-pipeline`)

- **Add applicant (owner):** a button on Applications adds someone who applied another way, such as by email. Job (any job, open or closed), name, email, an optional phone, GitHub, LinkedIn and CV, a starting stage, and a note on where it came from, saved in the history.
  - Nothing is emailed to them when they're added. Stage emails can be sent from their drawer as usual.
  - The drawer says "Added by <admin> on <date>", with no website consent line, and the list shows "Added by team" instead of the confirmation status.
  - They count towards the job's application cap like any other application.
- **Database:** migration `20261214090000_admin_added_applications` adds `source` (WEBSITE or ADMIN) and `addedBy` to `JobApplication`, and makes `phone` and `consentAt` nullable.

## 2026-12-09: Hiring pipeline (branch `hiring-pipeline`)

- **CV viewer in the admin:** PDFs open in the browser's viewer, .docx files are converted to a readable page, and old .doc files are download-only. The Download button stays.
- **Stage emails:** moving an applicant to Shortlisted, Interview, Offer or Rejected pre-fills a professional email for that stage (`src/lib/hiring-templates.ts`), which you can edit before sending.
  - Shortlist, interview and rejection emails can go out exactly as written (owner). Only the offer has `[[blanks]]` (amount, reporting line, conditions, reply-by date), and sending is blocked until they're filled.
  - The rejection is worded differently if the applicant was interviewed.
  - Emails are signed "Kind regards, CosmoBits Technologies" with no personal name; the admin adds theirs if they want to (owner).
  - Emailing is an on/off switch, **off by default**, so a status change never emails anyone by mistake (owner).
  - An email skipped on the move can be sent later: "Send the <stage> email (keep the stage)" pre-fills the current stage's email.
- **History:** each change records the email that went with it (subject, body, any delivery error), shown in the applicant's history.
- **Notes (owner):** each applicant has a Notes tab for notes added at any time, separate from stage changes: CV review, interview questions, interview notes, or a plain note.
  - Rich text, newest first, filterable by type. Each note shows who wrote it, when, and the applicant's stage at the time.
  - Only the author can edit (marked "edited") or delete a note.
  - An unsaved note is kept in the browser per applicant, so closing the drawer mid-interview doesn't lose it. The tab you're on stays open as you move between applicants.
  - Migration `20261209150000_application_notes` adds the `ApplicationNote` table.
- **Bulk moves:** select several applications and move them together, each emailed with their own name. Sent as one Resend batch.
- **Database:** migration `20261209090000_application_emails` adds three nullable columns to `ApplicationStatusUpdate`.

## 2026-12-08: Careers (branch `careers`)

- Visible breadcrumb trails removed from the service, careers and job pages (owner). The `BreadcrumbList` structured data stays, since it only affects how search results show the page's path.

- **Job adverts:** `/careers` and `/careers/<slug>`, managed in the admin under Jobs. Each advert shows its facts (type, workplace, office, dates, pay) and a "first N applications / closes on" line built from its settings, plus `JobPosting` structured data.
- **Applying:** an apply form with a CV upload (PDF or Word, up to 4 MB) and optional GitHub and LinkedIn fields per job. It has a consent checkbox, reCAPTCHA and a honeypot. Applications, CVs and status history are stored in Postgres, with a confirmation email to the applicant and a notice to the team.
- **When a job leaves the site:** a job is public only while it's open, before its closing date and under its application cap. When any of those ends, it leaves the list and the sitemap, and its URL returns 404 (owner). The application that fills the cap closes the job.
- **Admin:** Jobs (create, edit, open/close) and Applications (filter by job and status, download the CV, change status with comments). The rich-text editor gained optional heading buttons for adverts.
- **Footer and 404 page:** "Careers" link in the footer and on the 404 page.
- **First advert:** AI Engineering Intern added as a draft, waiting for a closing date.

## 2026-12-08: SEO round: service page hero illustrations (branch `seo`)

- Each service page hero now has its own illustration on the right from 1024px (`ServiceHeroArt`), drawn from the parts of the "What we do" graphic: AI (glass model layer with a node network and a chat exchange), software (browser with code and a phone), cloud (an environment of instances on a network), IT equipment (server rack with the logo's cut corner and a laptop), licensing (a licence with a seal and a key). Decorative SVG, aria-hidden, hidden on smaller screens like the homepage hero graphic. The page's one halo now sits behind the illustration. Requested by the owner because the right half of the hero was empty.

## 2026-11-28: SEO round, release 3: contact and 404 (branch `seo`)

- `/contact`: the homepage contact section rendered as a page (`Contact page`), with an H1 and every heading below it one level up, no arc or halo, `ContactPage` JSON-LD, its own share image, and a sitemap entry.
- "Contact" in the nav and footer, and the "Book a consultation" fallback (until a booking link exists), now go to `/contact` instead of `/#contact`. The header marks the current page with `aria-current="page"`.
- 404 page (`src/app/not-found.tsx`): a 4×3 grid of bits with one missing, "This Page Is Missing a Bit", links home, to contact and to the five services; real 404 status and noindex.
- The site layout's shell (skip link, header, footer) moved into `SiteShell`, so the 404 page uses it too.

## 2026-11-27: SEO round, release 2: service pages (branch `seo`)

- Five service pages at `/services/{ai,software-development,cloud,it-equipment,software-licensing}`, built from `src/content/services.ts` by `ServicePage`: hero (mesh + one halo), who it's for, what's included, approach, the shared process steps, FAQ, other services, closing CTA. Copy uses only owner-confirmed facts; no providers, brands, prices or data commitments.
- Each page has its own title, description, canonical, Open Graph/Twitter tags, `Service` + `BreadcrumbList` + `FAQPage` JSON-LD, and a share image generated at build (`src/lib/og.tsx`, Schibsted Grotesk WOFF in `src/assets/fonts`, OFL).
- `SHOW_SERVICE_PAGES` on: header nav is Services (dropdown) · About · Contact, with the services as a group in the mobile menu; the section dot runs on the homepage only. Footer Services column, "About {service}" links and an "About our AI work" link point to the pages.
- Sitemap lists the five pages; `/services` redirects to `/#services`.
- Owner FAQ answers (28 Nov 2026): AI page adds languages and data FAQs and says frontier or open-source models depending on the job; software page adds M-Pesa (also in API integrations) and code-ownership FAQs; cloud page adds a data-hosting FAQ; the after-launch answer now covers the support period, maintenance fee and change requests. Approved mission and vision added as `MISSION` / `VISION` for `/about`.
- Owner facts (28 Nov 2026): cloud page names AWS, Microsoft Azure and Google Cloud (approach, description, new FAQ); AI page names Anthropic's Claude and OpenAI, covers simple chatbots to RAG assistants and multimodal agents (new "AI agents" offering, new FAQ); founded 2025 (About section, Organization `foundingDate`).
- Service pages: the approach section and the process steps are now one section (owner): the page's approach title, two paragraphs, then the four step cards, on one even surface background (no partial colour band; owner). Approach text trimmed to two paragraphs per page, dropping lines that repeated the steps or What's Included.
- Homepage service cards: "Learn more" outline buttons replace the "About {service}" text links (owner). New `.cb-btn--outline` secondary style, so the filled "Book a consultation" stays the only primary button.
- Google Business Profile linked from the contact section and the JSON-LD (`hasMap`, `sameAs`).

## 2026-11-26: SEO round, release 1 (branch `seo`)

- Added the Nov 2026 SEO audit as `.agents/seo-audit-2026-11.md` and folded its decisions into spec 9.0; owner tasks O1–O14 are in the tracker.
- Added `src/app/robots.ts` (allow all, disallow `/admin` and `/api`, sitemap link) and `src/app/sitemap.ts` (homepage only for now; `/privacy` and `/terms` stay out until legal review). Replaces the hand-written `robots.txt` / `sitemap.xml` that sat in the repo root, where Next.js doesn't serve them.
- Added `SITE_URL` in `src/lib/seo.ts`; the JSON-LD uses it.

## 2026-09-26: UI rewrite, round 1 (branch `ui-rewrite`)

### Setup
- Added the rewrite spec, the approved hero mockup and a progress tracker under `.agents/`.
- Added `scripts/check-content.mjs`, run by `prebuild`: fails on `{{OWNER:` placeholders in source and warns on banned stock phrases (spec 8.2, 12).

### Design foundations (spec 5, 6)
- Typeface: Schibsted Grotesk via `next/font` replaces the Google Fonts `<link>` for Jost and Audiowide (5.2, 5.3). One family, self-hosted by Next.
- `<html lang>` changed from `en` to `en-KE` (5.3).
- Colour tokens from 6.1 added as Tailwind theme colours with a `cb-` prefix (`bg-cb-bg`, `text-cb-muted`, …). The prefix avoids a clash with the shadcn tokens (`--color-border`, `--color-accent`) the admin dashboard relies on.
- Type scale (5.4) as `.cb-display`, `.cb-h2`, `.cb-h3`, `.cb-h4`, `.cb-lead`, `.cb-small`, `.cb-brandline`. The hero H1 tops out at 62px (3.875rem) rather than 4rem, to match the approved mockup.
- Content width is 1280px with side padding scaling to 80px, rather than 1200px, so the hero lines up with the mockup at 1440 wide.
- Added `Halo`, `Arc` and `HeroMesh` (`src/components/site/decor.tsx`), using radial gradients rather than blur filters (6.4, 6.5).
- The mesh hole and Halo #1 follow the hero graphic's measured position (CSS variables set by `HeroBits`), so the hole lines up at every width instead of relying on fixed percentages.
- Buttons 6px radius with solid brand fill, no glow; body links underlined; 2px focus ring on every control (6.1, 10).
- Global `prefers-reduced-motion: reduce` handling for the public site (7.5).

### Homepage rebuild and critical fixes (spec 3, 7, 8)
- New block order per 7.3: hero, (partners, flagged), what we do, AI in practice, how a project runs, (data handling, flagged), (selected work, hidden until published), about, CTA band, contact.
- Public pages moved into an `app/(site)` route group with their own layout (skip link, header, footer), so `/admin` is unaffected.
- Hero rebuilt to match `hero-mockup.html`: brandline (tagline verbatim) above a concrete H1 (option A), lead, one primary CTA plus "See our services". Checked at 1440×820 against the mockup.
- `HeroBits` inlines the hero graphic; its load animation runs once, never on client-side navigation back, and not at all under reduced motion.
- `ServicesStack` inlines the "What we do" graphic with its `<title>`; its AI layer is the only glass element on the site.
- Removed: all 16 count-up stats and `CounterAnimation` (3.1), placeholder testimonials (3.3), "See Our Work", "Learn More" ×4, the footer "Website" link, `href="#"` links, platform-homepage social links (3.4), the "24/7 support" claim (3.6), the newsletter form (3.7), Mission/Vision/Values/Why Choose Us cards (S3), section eyebrows and header icon badges (7.2), the scroll hint (S8), every scroll-triggered entrance, hover lift and glow (7.5).
- Removed `FloatingContact`, the floating chat-style form (owner decision; the spec rules out floating chat bubbles).
- `src/lib/contact.ts` is the single source for phone, email, address, hours and socials. Every `tel:` link is `+254119699617` (was `+254700000000`) (3.2).
- `src/lib/flags.ts` holds content flags; unconfirmed owner content is `null` and hidden, never a placeholder in code.
- One primary CTA label, "Book a consultation" (8.3). It points to `/#contact` until a booking URL is set in `CONTACT.bookingUrl`.
- "Software Outsourcing" renamed to "Software licensing" in copy and the enquiry form (4.2 C9).
- Copy rewritten from the spec drafts, with unconfirmed facts left out (languages, durations, brands, founding year, etc.).
- Contact form: visible labels, optional phone with a +254 hint, inline field errors that say how to fix them, inline success and error states instead of toasts, a consent note linking to `/privacy`, "Send message" button, and a honeypot field. `/api/contact` now answers bot submissions (honeypot filled) with success and saves nothing.
- Error text uses the brand colour plus an icon and a message, because the palette has no red; it doesn't rely on colour alone.
- Footer: logo, brandline, Services/Company/Contact columns, Privacy and Terms links, social icons only when real URLs exist, "Made in Nairobi". Service links go to each service's block on the homepage until service pages exist.
- Header: transparent over the hero, solid after 16px of scroll; mobile full-height sheet with focus trap, Escape to close and the phone number at the bottom.
- Logo served from `public/cosmobits-technologies-logo-web.png`, the cropped 900×284 copy used in the mockup, at its display size (the original PNG is unchanged, and was being requested at `w=3840`).
- Removed old landing CSS (gradient text, glass, glows, stars, marquee, pill buttons, forced uppercase headings) and the old brand variables.
- Removed the landing-page tests and `debug-cta.mjs`, which only tested the deleted components.

### Metadata, share image, legal stubs (spec 3.5, 9.1, 9.3, 9.5)
- Title is now "AI, Software & Cloud Solutions in Nairobi, Kenya | CosmoBits" and the description is the 144-character version from 9.1; `og:locale` is `en_KE`.
- Removed `meta keywords` and the unconfirmed `twitter:creator` (@cosmobitstech).
- `public/og-image.png` (1200×630, was a 404): the hero-bits artwork, logo, tagline and "AI, software, cloud and IT supply, Nairobi" on `#150F33`, rendered from the hero SVG in Schibsted Grotesk.
- Removed icon references that 404'd (`favicon-16x16.png`, `apple-touch-icon.png`, `android-chrome-*.png` in the manifest); the manifest now points at `favicon.ico` and uses the brand background as its theme colour.
- Organization + ProfessionalService JSON-LD on the homepage, with only confirmed values: no `sameAs` until real profiles exist, and `areaServed` is Kenya only.
- `/privacy` and `/terms` drafted in plain language from what the site actually does (form fields, email delivery, reCAPTCHA, no analytics cookies). Marked "under legal review" and `noindex` until reviewed.
- Fix: restored the old brand colours (`primary-dark`, `accent`, `ai-glow`, …) and `--font-display` as admin-only tokens. The admin dashboard still uses them, and the homepage commit had removed them.

### Cloud infrastructure positioning (owner revision)
- Hero lead: "…designs and manages the cloud infrastructure it runs on…" replaces "sets up and maintains your hosting".
- "Cloud & hosting" service renamed "Cloud infrastructure": architecture and design, migration, infrastructure as code with monitoring and backups, cost optimisation and right-sizing. Same rename in the enquiry form, footer, services graphic label and "What we do" intro.
- About and the data-residency line now say "cloud infrastructure" instead of "hosting".
- Spec updated to match (revision note at the top): Block 1, Block 3 table, an infrastructure wording rule with a "what the cloud offer covers" list, 7.7 labels, `/services/cloud` in 9.4, cloud keywords in 9.6, owner item 7, Appendix A.
- Service block bullets use the check-circle icon from the previous site instead of dash markers (owner request), in the neutral muted colour per 7.2.
- Section headers (H2 + intro) are centred, with the intro capped at 42rem, as on the previous site (owner preference; spec 5.4 and 7.2 updated). Closing CTA lines in What we do and AI in practice are centred to match, and About now has a centred header above its prose instead of a heading beside it.
- "What we do" graphic: new tall variant (`public/services-stack-tall.svg`, `ServicesStackTall`) fills the full height of the service cards from 1024px up; the short graphic stays above the cards on smaller screens (owner request; spec 7.7 updated).
- AI in practice: capabilities are back in the previous site's card grid (3/2/1 columns), restyled to match the service cards: flat bordered cards on the surface colour, neutral line icons, and three checked points each. The points were rewritten to avoid the old unconfirmed claims (24/7, multi-language, "superhuman accuracy"). Owner request; spec Block 4 and 7.2 updated.
- Block 5 renamed "How We Run Our Projects" and rebuilt on the owner's reference pattern: numbered circle badges in the brand colour, step cards four across on wide screens, a surface-colour band behind the header and the top of the cards, and one highlighted card in the logo violet (the first by default, then whichever card the pointer is over). Kept to the four real steps.
- Section titles now use title case ("What We Do", "AI in Practice", "How We Handle Your Data", "Selected Work", "Tell Us What You're Working On."), as do the Privacy Policy and Terms of Service page titles; card titles, buttons and navigation stay in sentence case. Owner preference; spec 5.4, 6.1, 6.5, 7.3 and 8.4 updated.
- Project step cards show a pointer cursor on hover (owner request).
- About: two columns, with rewritten prose on the left and "The Principles That Guide Us" on the right (five principles from the previous site's values, rewritten without superlatives). The prose follows the outline of reference text the owner supplied, but in CosmoBits' own words: the reference was Glitex's About copy, and the spec rules out reusing a competitor's wording. Spec Block 8, S3 and 7.2 updated.
- About: principles now sit in two columns inside their card (one column at 1024–1279px, where it's narrow), and the card is wider (7 of 12 columns) so the two columns have room.
- About: principle icons sit above each title instead of beside it, with more space between rows (owner request).
- About: each principle is its own card with a fading border: brightest at the middle of each side, fading out before the corners so no line runs end to end (owner request). Done with a CSS mask in the component rather than a global class.
- About: principles lose their individual fading borders; instead, following the owner's sketch, a vertical and horizontal divider cross between them like a plus sign and fade out at their outer ends. The fifth principle spans both columns; single-column layouts get horizontal fading dividers only.
- About: "Collaboration" removed from the guiding principles (owner request); the four that remain sit in a 2×2 grid with the fading cross between them.
- AI in Practice cards: check icons now use the brand colour at the default 2px stroke, and the checked points use muted text, with titles explicitly white, as on the previous site (owner request). Principle titles also set explicitly white; their text was already muted. Spec Block 4 and 6.1 updated.
- What We Do cards: same treatment as AI in Practice: white titles, muted bullet text, brand-colour check icons at the 2px stroke (owner request).
- Card icons in What We Do, AI in Practice and the About principles now use the brand colour instead of neutral (owner request; spec 6.1, 7.2, Blocks 4 and 8 updated).
- Removed the final CTA band ("Tell Us What You're Working On.", reply-time line and button), along with its halo and arc; the homepage now goes from About to Contact. The procurement / company-profile line moved into Contact behind the same flag. Owner request; spec Block 9, 6.3, 6.5 and the tracker updated.
- Contact and footer: back to the previous site's layouts in the current branding (owner request). Contact: "Get in Touch", Contact Information card with brand-tinted icon tiles, Quick Connect pills (Email Us, Call Now; the old self-linking "Website" pill left out), form card with icon header, full-width send button and centred success state. Footer: five columns with the brand column's contact list, Services / Company / Resources links with hover arrows, and "Made with ♥ in Nairobi". Old blurbs rewritten (banned phrases), newsletter still out (no list). New shared `IconTile` component.
- Contact Information: each item now fits the height of its 48px icon tile, as on the previous site: 16px semibold title over one 14px muted line. Address shortened to "APA Arcade, Level 1, Hurlingham" (directions link moved beside the title), hours to "Mon–Fri 8am–6pm, Sat 9am–1pm"; the details column widened to 5/12 so the lines fit down to 360px (owner request).
- Footer: contact items now use the contact card's pattern (icon tile, white title, one smaller line that fits the tile), and all non-title footer text (links, description, tagline, bottom bar) is muted to white at 60%, as on the previous site (owner request).
- /privacy and /terms: content column centred on the page with a centred title and date line; body text stays left-aligned inside it for readability (owner request).
- About: "based at APA Arcade in Hurlingham, Nairobi" shortened to "based in Nairobi" (owner request); the full address stays in Contact, the footer and the privacy page.
- Scroll-in animations are back, as on the previous site (owner request): section headers, cards and columns fade and rise 30px (contact columns slide in 50px from the sides) over 600ms, once, 100px into view, with 100ms stagger in grids. One `Reveal` component; the hero doesn't animate; reduced motion and no-JS show content without it.
- Nav: active-section dot like the previous site (brand link colour plus a 4px dot that slides under the link for the section in view; `aria-current="location"`), and the navbar is 104px at every width like the old `h-26`, no longer shrinking on scroll. The height moved to `--cb-header-h` on the site layout, and anchor jumps now offset by it.
- Project step cards: highlight selectors now match the list item, since each card sits inside its scroll-in wrapper.
- Contact subtitle widened to 52rem (other section intros stay at 42rem) and no longer balance-wrapped, so it reads on one line from 1024px up (owner request).
- Footer description now 14px at white 50% (about 5:1 contrast), so it sits below the tagline (17px, white 60%) (owner request).
- Hero: the hero-bits graphic is hidden below 768px, so the mobile hero is text and buttons only; without the graphic the mesh has no hole and the halo sits at its default spot (owner request; spec 7.6 updated).

### Responsive audit and fixes (27 Sep 2026)
- Ran a Playwright audit of `/`, `/privacy` and `/terms` at nine widths (320–1920) on a production build: overflow, clipping, touch targets, tiny text, scroll-in visibility, heading order, duplicate IDs, anchors, console errors.
- Public pages no longer load next-auth or call `/api/auth/session` on every view: `SessionProvider` moved from the root layout to a new `app/admin/layout.tsx`. Removed `app/providers.tsx`.
- reCAPTCHA now wraps only the contact form (`RecaptchaProvider`), so Google's script loads on the homepage, not on the legal pages or the admin.
- Touch targets on mobile brought to 44px+: logo link, "See our services", "Get directions", phone/email links in Contact and the footer, footer column links (spacing raised to 18px), and the inline "Book a consultation" link (kept on one line). Done with an invisible hit-area extension, so the layout doesn't change.
- What We Do: the tall graphic beside the cards now starts at 1280px instead of 1024px; at 1024 it squeezed each card to ~190px. Between 1024 and 1279 the short graphic sits above a full-width two-column grid (cards ~435px).
- Contact subtitle balanced again, so it no longer leaves "hours." alone on a line at tablet widths (it stays on one line on desktop).

### Accessibility audit (27 Sep 2026)
- axe-core 4.10 against WCAG 2.0/2.1/2.2 A and AA plus best practice: zero violations on `/`, `/privacy` and `/terms` at 390 and 1440px, with the mobile menu open, and with the contact form showing errors.
- Contrast axe couldn't compute (text over the hero mesh, arc and halo; the process colour band; SVG labels; form controls) measured from rendered pixels: everything passes, lowest 5.34:1 ("See our services" over the halo on mobile).
- Keyboard pass: skip link, focus rings on every stop, nothing obscured by the sticky header, menu focus trap and Escape, form errors focused and announced. Reduced motion and WCAG 1.4.12 text spacing also pass.
- Fixed: contact focus order. The form came before the contact details in the source while sitting to their right on screen, so keyboard users jumped to the form first. The details now come first in the source, and on mobile they sit above the form, as on the previous site.
- Removed "The first consultation is free." under the AI section button, plus the "free" wording in step 1 ("A call to understand the problem…") and the meta description ("…from a Nairobi team. Talk to CosmoBits about your project."): the owner felt it read as cheap.
- /privacy and /terms redesigned (owner request): centred header band with an "Under legal review · Last updated" pill and summary; "On This Page" contents (sticky on desktop, highlights the section being read); numbered title-case section headings with dividers; closing contact card. Terms' separate "Contact" section folded into that card. Axe: zero violations at 390 and 1440.
- Fix: the legal pages' body styling (muted text, bullets, link colour) had been deleted from `globals.css` by mistake in the "Remove the final CTA band" commit, which removed a range that also held the legal rules. It now lives in `LegalPage` as Tailwind classes, and the orphaned `.cb-legal` references are gone.
- Legal pages: removed the lighter header band (owner didn't like it); the header now sits on the page background with a thin divider below. The status pill stacks cleanly on phones.
- Legal pages: the header is now a card in the same style as the closing contact card (owner request): brand icon tile (file for Privacy, scroll for Terms), title, "Under legal review · Last updated" line and summary. Axe: zero violations.
- Legal pages: header card content centred (icon on top, then title, status line and summary) at every width (owner request).
- Privacy: removed the sentence about complaining to the Office of the Data Protection Commissioner (owner request). Flag for the legal review: Kenya's DPA may expect the notice to mention that right.
- Subtle arcs added to What We Do, AI in Practice, Who We Are and Get in Touch, alternating sides, same style as the hero arc (owner request).
- Hero: at least the screen height from 1024px up, content centred, capped at 1000px on tall screens (1440×900 → 900px, 1920×1080 → 1000px, 1366×768 keeps its natural 798px); phones and tablets unchanged (owner request).
- Socials (28 Sep 2026): LinkedIn (linkedin.com/company/cosmobits-technologies), X (@cosmobits_tech) and TikTok (@cosmobits_tech) set in `CONTACT.social`; Instagram and Facebook removed. New "Follow Us" card under Quick Connect in Contact, footer social icons now show, and the JSON-LD `sameAs` lists all three. Brand marks are inline SVGs in `SocialIcons.tsx` (lucide has no TikTok or X logo).
