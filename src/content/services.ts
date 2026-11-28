/**
 * Service pages (spec 9.0, 9.4): one entry per /services/<slug>.
 *
 * Copy rules: only facts already confirmed by the owner (homepage copy,
 * process steps). Nothing here names cloud providers, hardware brands,
 * partner status, prices, durations, data-handling commitments or code
 * ownership until the owner confirms them (tracker "Owner content" 7, 9, 10, 21).
 */
export type ServicePageContent = {
  /** URL segment; matches the `href` of the service in src/content/site.ts */
  slug: string;
  /** Nav, breadcrumb and schema name */
  name: string;
  /** Full <title> (≤60 chars), used as-is */
  title: string;
  /** Meta description (≤155 chars) */
  description: string;
  h1: string;
  lead: string;
  audience: { title: string; text: string }[];
  offerings: { title: string; text: string }[];
  approach: { title: string; paragraphs: string[] };
  faqs: { q: string; a: string }[];
};

const OUTSIDE_NAIROBI = {
  q: 'Do you work with businesses outside Nairobi?',
  a: 'Yes. Our team is based in Nairobi and works with businesses across Kenya and elsewhere in Africa. Consultations and most project meetings can happen online, and we come on site when the work needs it.',
};

const scopedPrice = (what: string) =>
  `It depends on the scope of ${what}. After an initial consultation, we talk to the people involved and review your current systems, then send a written proposal with the scope, timeline and price. Nothing is built or bought until you've approved it.`;

const AFTER_LAUNCH =
  'We deploy it, train your staff and hand over the documentation, and a support period follows launch. After that, we can maintain and support it for an agreed maintenance fee. New features or anything outside the original scope are handled as change requests, scoped and priced before work starts.';

export const SERVICE_PAGES: ServicePageContent[] = [
  {
    slug: 'ai',
    name: 'AI Solutions',
    title: 'AI Solutions & Consulting in Kenya | CosmoBits',
    description:
      'Chatbots, document processing, forecasting and workflow automation for businesses in Kenya, built and supported by a Nairobi team.',
    h1: 'AI solutions for businesses in Kenya',
    lead: "We build AI that takes a specific job off your team's plate, from a simple chatbot to retrieval-based assistants and multimodal agents: answering customer questions, reading documents, forecasting demand or moving data between systems. Every project starts with the problem, not the technology.",
    audience: [
      {
        title: 'Teams answering the same questions every day',
        text: 'Customer service and sales staff who repeat the same answers on the website, by email or on WhatsApp, and want those handled so they can focus on the harder cases.',
      },
      {
        title: 'Operations that run on paperwork',
        text: 'Finance and admin teams who type invoices, receipts, forms or contracts into another system by hand, and want the fields pulled out and checked automatically.',
      },
      {
        title: "Businesses sitting on data they don't use",
        text: 'Retailers, distributors and lenders with years of sales, stock or repayment records who want forecasts and risk scores instead of guesswork.',
      },
    ],
    offerings: [
      {
        title: 'Chatbots and assistants',
        text: 'Assistants on your website or WhatsApp, from a simple FAQ bot to one that searches your own documents before it answers (retrieval-augmented generation, or RAG), handing the conversation to a person when a question needs one.',
      },
      {
        title: 'Document processing',
        text: "Read invoices, receipts, forms and contracts, extract the fields you need, flag anything that doesn't add up, and send the results to the systems you already use.",
      },
      {
        title: 'Forecasting and risk scoring',
        text: 'Sales and demand forecasts, stock and reorder planning, and risk scores, built on the records you already keep and checked against what actually happened.',
      },
      {
        title: 'Computer vision',
        text: 'Spot defects on a production line, count stock or check that safety gear is being worn, using camera feeds.',
      },
      {
        title: 'Workflow automation',
        text: 'Move data between systems, route requests for approval and produce scheduled reports, so staff stop copying and pasting.',
      },
      {
        title: 'AI agents',
        text: 'Multimodal agents that read text, images and documents and act on them in your systems, such as logging a request or updating a record, with a person approving the steps that matter.',
      },
      {
        title: 'Custom models',
        text: "When an off-the-shelf tool won't do, we train a model on your own data, test it on your real cases before launch and hand it over with documentation.",
      },
    ],
    approach: {
      title: 'How We Approach AI Projects',
      paragraphs: [
        'AI projects go wrong when they start with a tool rather than a problem. We start by measuring the job you want to change: how many questions come in, how long a document takes to process, how far off last quarter’s forecast was. That gives us a baseline, and a fair way to tell whether the system works.',
        "We'll also tell you when AI isn't the answer: sometimes a better form, a report or a simple rule fixes the problem faster and for less. We use frontier models, such as Anthropic's Claude and OpenAI's, or open-source models, depending on what the job demands: answer quality, running cost and where your data can go.",
      ],
    },
    faqs: [
      {
        q: 'How much does an AI project cost?',
        a: scopedPrice(
          'the work: an assistant that answers from a set of documents is a much smaller job than a custom forecasting model',
        ),
      },
      {
        q: 'Can the chatbot work on WhatsApp?',
        a: 'Yes. Assistants can run on your website, on WhatsApp, or both, and hand the conversation over to your staff when a question needs a person.',
      },
      {
        q: 'Which languages can the assistant work in?',
        a: "Most of the assistants we build work in English, but they aren't limited to it. The models we use handle many languages, and we test in the ones your customers actually write in.",
      },
      {
        q: 'What happens to our data?',
        a: "That depends on the system and on your organisation's data policies. Your data can be hosted on your own servers or with the cloud provider you choose; we recommend an option, and you have the final say. If a model needs to improve over time, retraining it on your data is agreed with you as part of the project.",
      },
      {
        q: 'Do we need a lot of data to get started?',
        a: "Not always. Chatbots and document processing can start from the documents you already have. Forecasting and custom models need history, so we look at what you keep during the assessment and tell you honestly whether it's enough.",
      },
      {
        q: 'Which AI models do you use?',
        a: "Frontier models, such as Anthropic's Claude and OpenAI's, or open-source models, depending on what the job demands. We weigh answer quality, running cost and your data requirements, and test the choice on your own examples before it goes live.",
      },
      { q: 'What happens after the system goes live?', a: AFTER_LAUNCH },
      OUTSIDE_NAIROBI,
    ],
  },
  {
    slug: 'software-development',
    name: 'Software Development',
    title: 'Software Development Company in Nairobi | CosmoBits',
    description:
      'Web apps, mobile apps, internal systems and API integrations for businesses in Kenya, built, tested and maintained by a Nairobi team.',
    h1: 'Custom software development in Nairobi',
    lead: 'We build web apps, mobile apps and internal systems for businesses whose spreadsheets and off-the-shelf tools no longer fit how they work, and we keep them running after launch.',
    audience: [
      {
        title: 'Businesses outgrowing spreadsheets',
        text: 'When orders, stock, bookings or approvals live in shared spreadsheets and email threads, a system built for the job removes the retyping, the version conflicts and the errors.',
      },
      {
        title: 'Teams with a product to build',
        text: 'Founders and companies who need a web or mobile app built properly from the start, with the tests and documentation to keep developing it.',
      },
      {
        title: 'Small engineering teams',
        text: 'In-house developers who want help setting up DevOps and CI/CD, or an outside review of how they plan, build and ship.',
      },
    ],
    offerings: [
      {
        title: 'Web applications',
        text: 'Customer portals, dashboards and internal tools that run in the browser, built to stay usable on slower connections and mid-range phones.',
      },
      {
        title: 'Mobile apps',
        text: 'Apps for your customers, or for staff working in the field, built to the same standard as everything else we ship.',
      },
      {
        title: 'Internal systems',
        text: 'Systems for the way your business actually runs, from orders and inventory to bookings, approvals and billing, built around your process instead of forcing a new one on you.',
      },
      {
        title: 'API integrations',
        text: 'Connect your systems to each other and to the services you rely on, such as M-Pesa and other payment providers, accounting software or messaging, so data moves without anyone retyping it.',
      },
      {
        title: 'DevOps and CI/CD setup',
        text: 'Automated testing and deployment pipelines, so changes ship safely and often, and releasing doesn’t depend on one person.',
      },
      {
        title: 'Engineering process reviews',
        text: 'For small teams: a look at how you plan, review, test and release, with practical changes ranked by effort and impact.',
      },
    ],
    approach: {
      title: 'How We Build Software',
      paragraphs: [
        'Before anyone writes code, we talk to the people who will use the system, not only the people who commissioned it. That is where the real requirements are: the workaround someone runs every Friday, or the report a manager rebuilds by hand each month.',
        'We build systems your team can run without us: readable code, standard tools and a proper handover, not a black box that only we can keep alive.',
      ],
    },
    faqs: [
      { q: 'How much does custom software cost?', a: scopedPrice('the system') },
      {
        q: 'How long does it take to build?',
        a: 'That depends on scope too. Your proposal sets out the milestones and a timeline before work starts, and testing happens at every milestone rather than in one rush at the end.',
      },
      {
        q: 'Can you connect it to the systems we already use?',
        a: 'Yes. API integrations are a core part of our work, whether that means linking a new system to your existing tools or connecting tools you already have to each other.',
      },
      {
        q: 'Can you integrate M-Pesa?',
        a: 'Yes. We integrate M-Pesa payments into web apps, mobile apps and internal systems, alongside the other payment providers and services your business uses.',
      },
      {
        q: 'Who owns the code?',
        a: 'Ownership is set in the contract. When we build a system for you and the agreement says the code is handed over on completion, we hand it over. When the product is our own software offered as a service, we keep the IP and the code, and you use it under the subscription terms.',
      },
      { q: 'Who maintains the software after launch?', a: AFTER_LAUNCH },
      OUTSIDE_NAIROBI,
    ],
  },
  {
    slug: 'cloud',
    name: 'Cloud Infrastructure',
    title: 'Cloud Infrastructure & Migration in Kenya | CosmoBits',
    description:
      'Cloud architecture, migration and cost optimisation on AWS, Microsoft Azure and Google Cloud for businesses in Kenya, from a Nairobi team.',
    h1: 'Cloud infrastructure design, migration and cost optimisation',
    lead: 'We design your cloud architecture, build it as code, run it day to day, and keep the monthly bill in line with what you actually use.',
    audience: [
      {
        title: 'Moving off an office server',
        text: 'Businesses running on an ageing server in the office who want to move to the cloud without losing data or stopping work.',
      },
      {
        title: 'Cloud bills that keep growing',
        text: "Teams already in the cloud whose monthly bill has crept up, and who aren't sure which resources they still need.",
      },
      {
        title: 'Infrastructure nobody fully understands',
        text: 'Systems set up by hand over the years, with little documentation, untested backups and one person who knows how it all fits together.',
      },
    ],
    offerings: [
      {
        title: 'Architecture and infrastructure design',
        text: 'A design for how your systems should run in the cloud, covering networking, security, environments and backups, sized for your traffic and your budget.',
      },
      {
        title: 'Migration',
        text: 'Moving to the cloud, or between providers, in planned stages with a way back at each step, so the business keeps running while it happens.',
      },
      {
        title: 'Infrastructure as code',
        text: "Your infrastructure defined in version-controlled code, so it can be reviewed, rebuilt and repeated instead of living in someone's memory.",
      },
      {
        title: 'Monitoring and backups',
        text: 'Alerts when something goes wrong, and backups that are tested by actually restoring them.',
      },
      {
        title: 'Cost optimisation and right-sizing',
        text: "A review of what you run and what you pay for, then right-sized resources and removal of what's idle, with the savings tracked month by month.",
      },
      {
        title: 'Day-to-day operations',
        text: 'Updates, patching, access management and incident response, on the terms we agree with you.',
      },
    ],
    approach: {
      title: 'How We Work in the Cloud',
      paragraphs: [
        "We don't own data centres or resell servers. We design and manage infrastructure on AWS, Microsoft Azure and Google Cloud, and recommend the provider and region that fit your workload, your budget and where your data needs to live.",
        "Every migration starts with an inventory: what you run, what depends on what, and what it costs today, which is how you'll know whether the move paid off. Everything we build is then written as code and documented, so your team can see exactly what exists and why, and isn't locked into us to change it.",
      ],
    },
    faqs: [
      {
        q: 'Which cloud providers do you work with?',
        a: 'AWS, Microsoft Azure and Google Cloud. We recommend one based on your workload, budget, the tools your team already uses and where your data needs to be hosted, and we can move you between them.',
      },
      { q: 'How much does a cloud migration cost?', a: scopedPrice('the migration') },
      {
        q: 'Will our systems go down during the migration?',
        a: 'We plan migrations in stages, with a tested way back at each step, and schedule the switch-over for a time that suits your business, so your staff and customers notice as little as possible.',
      },
      {
        q: 'Can you reduce our existing cloud bill?',
        a: 'Usually there is room to. Idle resources, oversized servers and storage nobody cleaned up are common. We start with a review of what you run and what you pay, and tell you what we would change, and roughly what it should save, before we change anything.',
      },
      {
        q: 'Where will our data be hosted?',
        a: "Where your organisation's policies require: on your own servers, or with the cloud provider and region you choose. We recommend an option and explain the trade-offs, and you have the final say.",
      },
      { q: 'What happens after the migration?', a: AFTER_LAUNCH },
    ],
  },
  {
    slug: 'it-equipment',
    name: 'IT Equipment Supply',
    title: 'IT Equipment Suppliers in Nairobi | CosmoBits',
    description:
      'Servers, storage, networking, laptops and desktops for businesses in Kenya, supplied, installed and maintained by a Nairobi team.',
    h1: 'IT equipment supply and installation',
    lead: 'Servers, networking and staff devices, specified for the work you do, installed by our team and supported after delivery.',
    audience: [
      {
        title: 'Offices setting up or moving',
        text: 'A new office, a move or an expansion that needs desks equipped, a network installed and everything working on the first day.',
      },
      {
        title: 'Hardware that holds the team back',
        text: 'Teams on slow laptops, an overworked office server or a network that keeps dropping, who want a planned replacement instead of emergency fixes.',
      },
      {
        title: 'Procurement done properly',
        text: 'Organisations that need equipment specified, quoted and delivered properly, with installation and support included rather than boxes left at reception.',
      },
    ],
    offerings: [
      {
        title: 'Servers and storage',
        text: 'Servers and storage for file sharing, backups and applications you run on site, sized for your workload and set up with backups from day one.',
      },
      {
        title: 'Networking',
        text: 'Routers, switches, firewalls and Wi-Fi, designed for your office layout and the number of people and devices using it.',
      },
      {
        title: 'Laptops and desktops',
        text: 'Staff devices specified for the work each role does, and set up with the software and accounts people need before they arrive.',
      },
      {
        title: 'Installation',
        text: "Racking, cabling and configuration by our team, tested before handover, with documentation of what's installed and where.",
      },
      {
        title: 'Maintenance',
        text: 'Ongoing maintenance and support for the equipment we supply, on the terms we agree with you.',
      },
    ],
    approach: {
      title: 'How We Supply Equipment',
      paragraphs: [
        "We start with what the equipment needs to do, not a catalogue: how many people, which applications, how much data, and what happens if it fails. That sets the specification, and keeps you from paying for capacity you'll never use or buying something you outgrow in a year.",
        'When the hardware also needs software licences or cloud services, we can handle those too, so one team is responsible for the whole setup.',
      ],
    },
    faqs: [
      {
        q: 'Do you install the equipment you supply?',
        a: 'Yes. Installation and configuration are part of the service: we set up what we supply, test it and hand over documentation.',
      },
      {
        q: 'Can you send a quotation for our procurement process?',
        a: "Yes. Send us what you need, or the problem you're trying to solve, and we'll come back with a specification and a quotation.",
      },
      {
        q: 'Do you maintain equipment after installation?',
        a: 'Yes. Maintenance and support for the equipment we supply continue on the terms we agree with you.',
      },
      {
        q: 'Can you plan a full office setup?',
        a: 'Yes. We can cover the devices, the network, the software licences and the cloud services they connect to, planned together so they work together.',
      },
    ],
  },
  {
    slug: 'software-licensing',
    name: 'Software Licensing',
    title: 'Software Licensing in Kenya | CosmoBits',
    description:
      'Microsoft and operating system licences, security suites and volume licensing for businesses in Kenya, bought right and tracked.',
    h1: 'Software licensing and procurement',
    lead: 'Operating systems, security suites and enterprise licences, bought right for how your team works and tracked so renewals never catch you out.',
    audience: [
      {
        title: 'Growing teams',
        text: 'Businesses adding staff who need each new person licensed properly, without paying for seats nobody uses.',
      },
      {
        title: 'Audits, tenders and due diligence',
        text: 'Organisations that need to show their software is properly licensed, whether for an audit, a tender or a client’s checks.',
      },
      {
        title: 'Licences scattered everywhere',
        text: 'Teams with subscriptions bought by different people on different cards, renewing at different times, where nobody has the full picture.',
      },
    ],
    offerings: [
      {
        title: 'OS and Microsoft licensing',
        text: 'Windows and other Microsoft licences, matched to what each role actually uses.',
      },
      {
        title: 'Anti-malware and security suites',
        text: 'Endpoint protection and security software for every device, licensed and kept current.',
      },
      {
        title: 'Volume licensing',
        text: 'Agreements for larger teams, which are often cheaper and easier to manage than buying seat by seat.',
      },
      {
        title: 'Licence tracking',
        text: 'A record of what you own, who uses it and when it renews, so renewals are planned and unused licences are dropped.',
      },
    ],
    approach: {
      title: 'How We Handle Licensing',
      paragraphs: [
        'Licensing goes wrong in both directions: paying for seats and editions nobody uses, or running unlicensed software without realising it. We start by finding out what you have and what each role needs.',
        "Because we also supply equipment and run cloud infrastructure, licences can be part of a wider project, set up on the devices and systems they're for.",
      ],
    },
    faqs: [
      {
        q: 'How do we know whether we are properly licensed?',
        a: 'Start with a licence review: we list the software in use, compare it with what you own, and show you the gaps and the overspend.',
      },
      {
        q: 'Can you manage our renewals?',
        a: 'Yes. Licence tracking keeps a record of what you own and when each licence renews, so you can decide in good time what to renew, change or drop.',
      },
      {
        q: 'Is volume licensing worth it for a small business?',
        a: 'It depends on how many seats you need and which products. We compare the options for your team size and recommend whichever costs less over the term, including staying on per-seat subscriptions if that works out cheaper.',
      },
      {
        q: 'Can you install the software too?',
        a: 'Yes. When we supply devices, we set them up with the licensed software they need; for devices you already have, installation can be part of the work we agree.',
      },
    ],
  },
];

export const getServicePage = (slug: string) => SERVICE_PAGES.find((s) => s.slug === slug);

/** Nav and footer links to the service pages, in display order */
export const SERVICE_LINKS = SERVICE_PAGES.map(({ slug, name }) => ({ name, href: `/services/${slug}` }));
