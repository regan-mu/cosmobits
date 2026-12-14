# UI rewrite tracker

Progress against [ui-rewrite.md](ui-rewrite.md). Tick an item only when its acceptance criteria in the spec pass.
`[x]` done · `[ ]` not done · `[~]` done in part (the note says what's missing).

**Round 1 scope (agreed 26 Sep 2026):** homepage + design foundations (spec PR 1–3). PR 0, PR 4 and PR 5 are for a later round.
**Status (end of round 1, 26 Sep 2026):** PR 1–3 done except the items below that need owner content or a deploy. Next round: PR 0 baseline, PR 4 pages and SEO, PR 5 quality pass.
**SEO round (agreed 26 Nov 2026):** PR 4 plus the Nov 2026 audit, in four releases on branch `seo` (spec 9.0).
**Branch:** `ui-rewrite`, one commit per phase. Every change is also logged in [CHANGELOG-website.md](../CHANGELOG-website.md).

**How owner content works:** unconfirmed values are `null` in `src/lib/contact.ts` / `src/content/*.ts`, and anything that depends on them is hidden with a flag in `src/lib/flags.ts`. No `{{OWNER:` placeholder is written into code; `npm run check:content` (run by `prebuild`) fails the build if one appears. The "Owner content" list below records what's needed and where it goes.

---

## PR 0: Inventory (spec 2)

- [ ] `AUDIT-INVENTORY.md` with typefaces, colours, gradients/halos, section-header icons, motion. *Skipped in round 1 because the old components were replaced outright. The before-state is in git at commit `a578e7f`.*
- [ ] PageSpeed Insights baseline (mobile + desktop) of the live site, recorded before the rebuild ships. *(26 Nov 2026: the anonymous PSI API quota was exhausted and a local Lighthouse run wasn't permitted; run it at pagespeed.web.dev before release 2.)*

## PR 1: Critical fixes (spec 3)

- [x] 3.1 Stats: hero trio and AI quartet removed; About stats band behind `SHOW_STATS`; server-rendered numbers, no count-up, `tabular-nums`
- [x] 3.2 `src/lib/contact.ts` single source; every `tel:` is `+254119699617`; no `254700000000`
- [ ] 3.2 WhatsApp link in Contact and footer *(needs owner number)*
- [x] 3.3 Placeholder testimonials removed from repo and site
- [x] 3.4 Social icons use real URLs only (LinkedIn, X, TikTok, supplied 28 Sep 2026)
- [x] 3.4 Privacy and Terms point to real pages
- [x] 3.4 "See Our Work" removed; "Learn More" buttons removed; footer "Website" link removed; footer "AI Consultation" fixed
- [ ] 3.4 linkinator crawl reports 0 broken links; no `href="#"` *(run against a deploy)*
- [x] 3.5 OG image (1200×630) from the hero-bits artwork returns 200
- [ ] 3.5 Validated in LinkedIn Post Inspector / opengraph.xyz *(after deploy)*
- [x] 3.6 "24/7 support" claim removed everywhere
- [x] 3.7 Newsletter form removed
- [x] `/privacy` and `/terms` stubs, `noindex`, awaiting legal review
- [x] Placeholder guard in `prebuild`

## PR 2: Design foundations (spec 5, 6, 7.2, 7.5)

- [x] 5 Schibsted Grotesk via `next/font`, one family, other font imports removed
- [x] 5.3 `lang="en-KE"`, `og:locale` `en_KE`
- [x] 5.4 Type scale and rules (title case for section titles per owner, sentence case elsewhere, 65ch/40ch measures, weights 400/600/700, no all caps, underlined body links)
- [x] 6.1 Colour tokens; off-palette colours removed from the public site *(the admin dashboard keeps the old brand colours as admin-only tokens)*
- [x] 6.1 No gradient text or gradient buttons
- [x] 6.3/6.4 `Halo` component; exactly 1 on the homepage (CTA band removed)
- [x] 6.4 No `blur-3xl` / `blur-2xl` / glow shadows on the public site
- [x] 6.5 `HeroMesh` (hero only) with the hole around the graphic
- [x] 6.5 `Arc`: exactly 1 on the homepage (CTA band removed)
- [x] 6.5 Mesh hole checked against the rendered graphic at 1280 / 1440 / 1920 *(the hole follows the graphic's measured centre at every width)*
- [x] 7.2 Section-header icons and eyebrows removed
- [x] 7.5 Hover lifts and pulses removed; reduced motion honoured. Scroll-in animations reinstated by the owner (27 Sep 2026) via `Reveal`
- [x] 7.3 Radius hierarchy (6px controls, 10–12px cards) and no default shadows
- [x] Remove unused CSS (old gradients, glass, stars, marquee, btn styles)

## PR 3: Homepage restructure, graphics, copy (spec 7.3, 7.4, 7.6, 7.7, 8)

- [x] Block 1 Hero matches `hero-mockup.html` at 1440×820
- [x] 7.6 `HeroBits` inline SVG, load animation plays once, skipped under reduced motion, not replayed on client navigation
- [x] 7.6 Responsive: 38vw at 768–1023; hidden below 768px (owner, 27 Sep 2026); nothing overlaps at 360px
- [~] Block 2 Partners *(built; behind `SHOW_PARTNERS`: needs label and logos with permission)*
- [x] Block 3 What we do + `ServicesStack` graphic, 4 service blocks
- [x] Block 3 service links *(on since release 2; "Learn more" outline buttons, owner 27 Nov 2026)*
- [x] Block 4 AI in practice, compact 2-col list, one CTA
- [x] Block 5 How We Run Our Projects: 4 numbered step cards on a colour band, highlighted card (owner reference pattern)
- [ ] Block 5 "Typically …" duration lines *(behind `SHOW_STEP_DURATIONS`)*
- [ ] Block 5 "You own the code we write for you." *(behind `SHOW_CODE_OWNERSHIP`)*
- [~] Block 6 How we handle your data *(built; behind `SHOW_DATA_HANDLING` until every item is owner-confirmed)*
- [x] Block 7 Selected work: template + data model in `src/content/work.ts` *(section hidden until a case study is published)*
- [x] Block 8 About: prose beside "The Principles That Guide Us" card (owner preference)
- [ ] Block 8 stats band *(built; behind `SHOW_STATS`, needs real numbers in `STATS`)*
- [ ] Block 8 photo *(not built yet: `SHOW_ABOUT_PHOTO` is reserved, add the image layout when a real photo exists)*
- [x] Block 9 CTA band: built, then removed by the owner (27 Sep 2026)
- [ ] Company profile PDF line, now in Block 10 Contact *(behind `SHOW_COMPANY_PROFILE`)*
- [x] Block 10 Contact: previous site's layout rebranded (owner, 27 Sep 2026): Contact Information + Quick Connect cards, form card with icon header and full-width button; form first on mobile
- [x] Block 10 Form: visible labels, optional phone with +254 hint, honeypot, inline errors and success, consent note, "Send message"
- [x] Block 11 Footer: previous site's layout rebranded (owner, 27 Sep 2026): brand column with contacts, Services/Company/Resources columns, "Made with ♥ in Nairobi"; no newsletter
- [x] 7.4 Nav: sticky, 104px (owner), transparent → solid after 16px, sentence-case items, active-section dot (owner), "Book a consultation" button, no "Home"
- [x] 7.4 Mobile menu: full-height sheet, 48px targets, phone at the bottom, focus trapped, Escape closes
- [x] 7.4 Services dropdown *(release 2, 27 Nov 2026; nav is now Services · About · Contact, the AI link moved into the dropdown)*
- [~] 8.3 One primary CTA label, "Book a consultation" *(points to `#contact` until the booking URL exists)*
- [x] 8.2 Banned phrases: none in site copy (`npm run check:content`)
- [x] 4.2 C9 "Software Outsourcing" renamed to "Software licensing"
- [x] FloatingContact widget removed (owner decision)
- [x] Metadata: title, description, no `meta keywords`, no unconfirmed `twitter:creator`
- [x] Skip-to-content link

## PR 4: Pages and SEO (spec 9), later round

- [~] `/services/ai`, `/services/software-development`, `/services/cloud`, `/services/it-equipment`, `/services/software-licensing` (template in 9.4, 500–900 words each) *(release 2, 27 Nov 2026: built from `src/content/services.ts`; ~650–850 words each. Owner review of the copy pending; deepen once O10 facts arrive)*
- [ ] `/about` (Mission, Vision, Values from 8.4)
- [ ] `/security`
- [x] `/contact` *(release 3, 28 Nov 2026: homepage contact section as a page, H1 and heading levels shifted, no halo/arc, Maps link to the Google Business Profile instead of an embedded map, `ContactPage` schema, own share image, in the sitemap. Nav and footer "Contact" and the "Book a consultation" fallback now go to `/contact`)*
- [ ] `/work` and `/work/[slug]` templates (hidden until content)
- [x] Per-route metadata, canonical, `Service` + `BreadcrumbList` + `FAQPage` schema (service pages; `/about`, `/contact` in release 3)
- [x] `robots.ts`, `sitemap.ts` *(live 26 Nov 2026; service pages added to the sitemap in release 2)*
- [ ] Release 4: `/blog` (MDX), launch posts (PHP2Shell, Nov 2026 patch roundup, GIZ *AI Made in Africa*), The AI Brief template (spec 9.0)
- [x] Byline title for Regan Muthomi: Founder *(28 Nov 2026)*
- [x] Organization + ProfessionalService JSON-LD on the homepage
- [x] 404 page with the "missing bit" grid (7.6) *(release 3, 28 Nov 2026: `src/app/not-found.tsx` inside the shared `SiteShell`; real 404 status, noindex, links home, to contact and to the five services)*
- [x] Per-service OG image variants (`src/lib/og.tsx`, generated at build)
- [ ] Redirects for any old anchors linked externally
- [x] Turn on `SHOW_SERVICE_PAGES` (service block links + nav dropdown + footer links to pages; "About our AI work" link in the AI block; `/services` redirects to `/#services`)

## SEO audit: owner tasks (off-site, from the Nov 2026 audit)

These items come from [`seo-audit-2026-11.md`](seo-audit-2026-11.md) and can't be done in the repo. The owner works on them while PR 4 is built. Use the same name, address and phone (NAP) everywhere, exactly as on the site:

> **CosmoBits Technologies** · APA Arcade, Level 1, Hurlingham, Nairobi, Kenya · +254 119 699 617 · hello@cosmobits.tech · https://www.cosmobits.tech · Mon–Fri 8:00–18:00, Sat 9:00–13:00

**Now (no code needed)**
- [ ] O1. **Vercel apex redirect.** Vercel → project → Settings → Domains → `cosmobits.tech` → Edit → "Redirect to `www.cosmobits.tech`", status **308 Permanent** (Vercel's permanent redirect; Google treats it like a 301). Today it is a 307 (temporary). Check with `curl -sI https://cosmobits.tech`: the response should be 308 with `location: https://www.cosmobits.tech/`.
- [ ] O2. **Search Console domain property.** Add `cosmobits.tech` as a *Domain* property (DNS TXT record) so it covers apex, www, http and https. The existing URL-prefix verification tag can stay.
- [x] O3. **Google Business Profile.** *(added 26 Nov 2026)* Claim/create it at the address above. Primary category "Software company", secondary "Computer consultant" / "IT services" (whichever GBP offers), hours as above, website `https://www.cosmobits.tech`, a services list matching the five services, office and team photos. Verification is usually by video or postcard to the office.
- [ ] O4. **Directory profiles.** Clutch, GoodFirms, DesignRush: free profiles with the exact NAP, the five services, and a link to the homepage. Link to the service pages once they're live.
- [ ] O5. **Bing Webmaster Tools.** Sign in and import the site from Search Console (one click).

- [ ] O14. **GIZ correction + backlink.** The *AI Made in Africa* report (GIZ & Briter, Oct 2026, CC BY 4.0) quotes Cosmobits on p. 66 and lists the interview in Annex A (p. 60 of the PDF) as "Regan **Muthoni**". Email `aimadeinafrica@giz.de`:
  > Subject: Correction and link request: AI Made in Africa report
  >
  > Dear AI Made in Africa team, thank you for including CosmoBits in *AI Made in Africa: Voices from AI businesses across Africa*. Two small requests: Annex A lists me as "Regan Muthoni"; the correct spelling is **Regan Muthomi**. And if possible, could the report page link "Cosmobits" to https://www.cosmobits.tech? Many thanks, Regan Muthomi, CosmoBits Technologies

**After the robots/sitemap PR is deployed**
- [ ] O6. Search Console → Sitemaps → submit `https://www.cosmobits.tech/sitemap.xml`. URL Inspection → request indexing of the homepage.
- [ ] O7. Repeat URL Inspection → request indexing for each service page, `/about`, `/contact` and the blog as each one goes live.

**After GBP is verified**
- [ ] O8. Ask 3 past clients for Google reviews (send them the GBP review link). Reply to every review.

**Content and inputs for the code work** (blocking PR 4 pages)
- [ ] O9. Send the three existing pieces (PHP2Shell, Patch Week, AI Made in Africa) for the blog.
- [ ] O10. Answer the open facts the service pages need: items 7, 8, 9, 12, 17, 19 and 21 in "Owner content" below. Anything unanswered is left off the page, not guessed.
- [ ] O11. Photos per the brief (item 13): images with real alt text are the audit's "image search" finding.

**After the blog and service pages are live**
- [ ] O12. Pitch the AI Made in Africa piece to TechCabal, Techweez and Business Daily; join Kenya ICT associations that publish member directories.
- [ ] O13. Connect Ahrefs or Semrush; re-run the audit with real ranking data around **24 Feb 2027** (90 days after 26 Nov 2026).

## Careers (spec 9.4a, branch `careers`, 8 Dec 2026)

- [x] Tables (`JobPost`, `JobApplication`, `ResumeFile`, `ApplicationStatusUpdate`); migration `20261208200000_add_careers` applied to Neon.
- [x] `/careers`, `/careers/<slug>` with `JobPosting`, apply form, `/api/careers/apply`, emails.
- [x] Admin: Jobs (create, edit, open, close, delete when empty) and Applications (filters, CV download, status history).
- [x] Jobs leave the site when closed, full or past their closing date.
- [x] AI Engineering Intern seeded as a **draft** (`scripts/seed-ai-intern.mjs`).
- [ ] **Owner:** in `/admin/jobs`, review the AI Engineering Intern draft, set its closing date (the advert said "close on `<deadline>`"), and set it to Open.
- [ ] **Owner:** the privacy policy must cover applicant data: what's collected (name, email, phone, links, CV), why (to assess the application), how long it's kept (suggest 12 months, then deleted), and how to ask for deletion. The apply form links to `/privacy` and says deletion requests go to hello@cosmobits.tech.
- [ ] **Owner, after deploy:** Search Console → URL Inspection → request indexing for `/careers` and each live job.
- [x] Hiring pipeline (9 Dec 2026): CV viewer (PDF inline, .docx converted), stage emails with editable templates and `[[blank]]` checks, bulk moves, emails in the history.
- [x] Add applicants from the admin (14 Dec 2026), for CVs that arrive by email. Migration `20261214090000_admin_added_applications` (not yet applied to Neon).
- [ ] **Owner:** read the four email templates in `src/lib/hiring-templates.ts` (or in the admin by picking a stage) and say if any wording should change, e.g. the reply window, the interview format or the offer conditions.
- [ ] Later: move CVs to object storage (S3 or Vercel Blob) when volume grows; only `src/lib/resume-storage.ts` changes.

## PR 5: Quality pass (spec 10), later round

- [x] Playwright responsive audit, 27 Sep 2026: `/`, `/privacy`, `/terms` at 320, 360, 390, 414, 768, 1024, 1280, 1440, 1920 on a production build. No horizontal scroll or overflow, all scroll-in content shows, touch targets ≥44px on mobile (inline text links excepted), one H1, no heading skips, no duplicate IDs or broken anchors, no console errors
- [x] axe-core 4.10 (WCAG 2.0/2.1/2.2 A+AA and best practice), 27 Sep 2026: zero violations on `/`, `/privacy`, `/terms` at 390 and 1440, with the mobile menu open, and with contact form errors showing. Contrast axe couldn't compute (text over the mesh/halo/band, SVG labels, form controls) measured from rendered pixels: all pass (lowest 5.34:1). reCAPTCHA iframe is third-party and untestable
- [x] Full keyboard pass, 27 Sep 2026: skip link first and working, visible focus ring on all 36 stops, nothing hidden under the sticky header, mobile menu traps focus and closes on Escape, form submit moves focus to the first error with errors wired via `aria-describedby`. Fixed the contact focus order (details now precede the form). Reduced motion and WCAG 1.4.12 text spacing also pass
- [ ] PSI re-run vs the PR 0 baseline (LCP < 2.5s, INP < 200ms, CLS < 0.1 on mobile)
- [ ] Homepage JS < 170KB gzipped
- [x] Contrast check of muted text over the halos (measured from rendered pixels: hero tagline 6.08:1, lead 6.48:1, link 5.34:1 at worst)

## Final acceptance checklist (spec 12)

- [x] No stat renders as 0 in view-source; any stats shown are owner-supplied
- [x] All `tel:` links use +254119699617
- [x] No placeholder testimonials anywhere in the repo
- [ ] Zero broken links (linkinator) and no `href="#"`
- [ ] OG image returns 200 and previews correctly on LinkedIn and WhatsApp
- [x] Tagline verbatim in the hero brandline, the footer and the schema `slogan`
- [x] Only the block-mark logo appears; the logo file is unaltered
- [~] Every colour is a 6.1 token; all text pairs meet the contrast table *(public site uses tokens only; contrast over halos still to be measured in PR 5)*
- [x] One font family loads; type scale matches 5.4
- [x] No section-header icons or eyebrow labels
- [~] Exactly one halo on the homepage (CTA band removed), one per service page; no other glows *(homepage done; service pages are PR 4)*
- [x] Glassmorphism only in the services-stack AI layer
- [x] Mesh only in heroes, never visible through the hero graphic; five arcs on the homepage (owner revision); no circles outside the 6.5 list
- [x] Homepage hero matches `hero-mockup.html` at 1440×820
- [x] Hero-bits animates once, skipped under reduced motion, hero text visible at first paint
- [x] Scroll-in animations only through `Reveal`, none in the hero (owner reinstated them)
- [~] One primary CTA label site-wide, pointing at a working booking page *(label done; points to `#contact` until the booking URL exists)*
- [ ] Data-handling block contains only owner-confirmed statements, no badges or seals
- [x] No copy says CosmoBits owns servers or a data centre
- [x] None of the 8.2 phrases in rendered copy
- [ ] Five service pages, `/about`, `/security`, `/contact` live with unique title, description, canonical, schema
- [ ] `robots.txt` and `sitemap.xml` live; schema validates
- [ ] Mobile PSI targets met, or a documented reason
- [ ] axe zero serious/critical; keyboard pass done
- [x] `npm run check:content` passes on the production build

---

## Owner content (spec 11)

Each item says where the value goes once you have it. Filling a value in and flipping its flag is usually all that's needed.

- [x] 1. Social URLs (28 Sep 2026): LinkedIn, X and TikTok in `CONTACT.social`; Instagram and Facebook dropped. They show in the Contact "Follow Us" card, the footer and the JSON-LD `sameAs`
- [ ] 2. WhatsApp Business number (E.164) → `CONTACT.whatsappE164`
- [ ] 3. Is 24/7 support offered, and to whom? *(claim removed for now)*
- [ ] 4. Is there a real newsletter list? *(form removed for now)*
- [x] 5. Hero H1: option A (as in the approved mockup)
- [ ] 6. Partners: label ("Partners" / "Clients" / "Some of the teams we work with"), logo files and permission → `PARTNERS` in `src/content/site.ts`, then `SHOW_PARTNERS`
- [~] 7. *(28 Nov 2026: AWS, Microsoft Azure and Google Cloud, on the cloud page and FAQ. No partnerships or certifications yet (owner is working on them; don't mention). Still open: regions, tools, hardware brands)* Cloud providers and regions you work on; tools (Terraform, Kubernetes, …); any partner status or certifications; hardware brands supplied → service copy in `src/content/site.ts`
- [~] 8. *(28 Nov 2026: models are Anthropic's Claude and OpenAI; range from simple chatbots to RAG assistants and multimodal agents, on the AI page. Languages: mostly English, not limited to it (AI FAQ))* AI languages supported (English / Swahili?) → chatbot line in `AI_CAPABILITIES`
- [~] 9. *(28 Nov 2026: pricing depends on each service and the scope of work, as the FAQs already say. Support: a support period after launch, then an agreed maintenance fee; new features and out-of-scope work are change requests (AFTER_LAUNCH in services.ts). Code ownership: set by the contract; handed over when agreed, kept by CosmoBits for its own SaaS products (software FAQ). Durations depend on scope. Keep `SHOW_CODE_OWNERSHIP` off: "You own the code" isn't true for every contract. Still open: demo cadence)* Step durations, pricing model, demo cadence, support terms/SLA, code ownership → `PROCESS_STEPS`, then `SHOW_STEP_DURATIONS` / `SHOW_CODE_OWNERSHIP`
- [~] 10. *(28 Nov 2026: hosting is the client's choice (own servers or chosen cloud provider), driven by their data policies, CosmoBits recommends; data may be used to retrain the client's model when the product needs it. On the AI and cloud FAQs. The homepage block's wording (DPAs, access control, training use) is still unconfirmed, so `SHOW_DATA_HANDLING` stays off)* Confirm each data-handling commitment (DPAs, residency, access, training use, encryption/logging) → `DATA_COMMITMENTS`, then `SHOW_DATA_HANDLING`
- [ ] 11. First case study → `src/content/work.ts` (section shows when one is `published: true`)
- [~] 12. *(28 Nov 2026: founded 2025, in `ABOUT.foundedYear` and the Organization schema. Still open: client types, team sentence)* Founding year, client types, team/founder sentence → `ABOUT` in `src/content/site.ts`
- [ ] 13. Photos per the brief (7.8) → `SHOW_ABOUT_PHOTO`
- [ ] 14. Real stats: years, projects, clients, countries → `STATS`, then `SHOW_STATS`
- [ ] 15. Reply time: "24 hours" (current) or "one working day"? → `CONTACT.replyTime`
- [ ] 16. Company profile PDF (registration, KRA PIN, tax compliance, directors, references) → `public/cosmobits-company-profile.pdf`, then `SHOW_COMPANY_PROFILE`
- [ ] 17. Booking link (Google Calendar appointment schedule or Calendly) → `CONTACT.bookingUrl`
- [ ] 18. British or US spelling *(built with British: "licences", "enquiry")*
- [x] 19. *(28 Nov 2026: approved; `MISSION` / `VISION` in `src/content/site.ts`)* Approve rewritten Mission and Vision *(for `/about`, PR 4)*
- [ ] 20. Legal review of `/privacy` and `/terms`; ODPC registration status *(ask the reviewer whether the privacy notice must mention the right to complain to the ODPC; that sentence was removed at the owner's request, 27 Sep 2026)*
- [x] 21. FAQ answers per service *(28 Nov 2026: languages, code ownership, M-Pesa, support, data hosting answered; IT-equipment brands and licensing partner status left out by the owner; timelines depend on scope)*
- [ ] 22. Uni Sans licence decision. The demo font files in `public/FONTS/` are publicly downloadable from the site; consider removing them.
- [ ] 23. Confirm the block mark is the current logo; replace the old mark in `favicon.ico` and the missing `android-chrome-*.png` icons referenced by `site.webmanifest`
