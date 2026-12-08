/**
 * One-off: add the owner's AI Engineering Intern advert (8 Dec 2026) as a DRAFT,
 * so it can be reviewed, given a closing date and opened from /admin/jobs.
 * Safe to re-run: does nothing if the slug already exists.
 *
 *   node --env-file=.env scripts/seed-ai-intern.mjs
 *
 * Facts that have their own fields (location, office, dates, stipend, the
 * "first 20 applications" rule) are left out of the description, because the
 * job page builds them from the fields.
 */
import { randomUUID } from 'node:crypto';
import pg from 'pg';

const SLUG = 'ai-engineering-intern';

const description = `
<h2>About CosmoBits</h2>
<p>CosmoBits is a Nairobi technology company that builds AI and software solutions for businesses across Africa: chatbots, document automation, predictive models, and the software that puts them in people's hands.</p>

<h2>About the role</h2>
<p>You'll join our AI team and work on live client projects from week one. The job is to make AI work on real, messy data: picking the right approach, building it, measuring whether it's actually good, and improving it until it is. You'll work closely with our founder and take on real responsibility early.</p>

<h2>What you'll do</h2>
<ul>
<li><strong>Build with large language models:</strong> prompting, structured outputs, retrieval-augmented generation (RAG) and tool use, for chatbots, document processing and classification.</li>
<li><strong>Build AI agents.</strong> Design multi-step agents that use tools and APIs to finish tasks, such as pulling data, filling forms or drafting replies. Give them clear limits on what they can do alone, and a human check before anything important.</li>
<li><strong>Build evals.</strong> Create test sets and automated evaluations for every AI feature, and run them each time a prompt, model or dataset changes, so nothing gets quietly worse. Where an LLM grades another LLM's output, check those grades against human judgement.</li>
<li><strong>Build guardrails.</strong> Validate what goes into and comes out of our models:
<ul>
<li>block prompt injection;</li>
<li>redact personal data;</li>
<li>keep chatbots on topic;</li>
<li>catch made-up answers;</li>
<li>reject outputs that don't match the expected format.</li>
</ul>
</li>
<li><strong>Train and tune machine learning models</strong> for prediction and classification. That includes choosing features, handling imbalanced data, comparing models properly and checking results for bias.</li>
<li><strong>Work with text and documents:</strong> extract data from PDFs and scanned files, classify text, and summarise it.</li>
<li><strong>Prepare and clean data:</strong> turn raw client data into something a model can learn from, and document what you changed.</li>
<li><strong>Connect your models to products</strong> through simple APIs, so they work inside the software our clients use.</li>
<li><strong>Keep up with the field.</strong> Test new models and tools, and tell us honestly whether they're worth using.</li>
</ul>

<h2>What we're looking for</h2>
<h3>You must have</h3>
<ul>
<li>strong Python, with pandas and NumPy;</li>
<li>a sound grasp of machine learning basics: training and validation splits, overfitting, and choosing the right metric;</li>
<li>built at least one AI project end to end, using LLM APIs, scikit-learn, PyTorch or similar;</li>
<li>comfort with Git, and the habit of writing clean, tested code;</li>
<li>final-year student or recent graduate in Computer Science, Software Engineering, Data Science, Statistics or similar. A self-taught engineer with a strong GitHub also qualifies.</li>
</ul>
<h3>It helps if you've</h3>
<ul>
<li>built an agent with a framework such as LangGraph, the OpenAI Agents SDK or the Claude Agent SDK, or with the Model Context Protocol (MCP);</li>
<li>built RAG systems or worked with vector databases;</li>
<li>used an eval framework such as promptfoo, Ragas, DeepEval or LangSmith;</li>
<li>used guardrail tools such as Guardrails AI or NeMo Guardrails, or written your own input and output checks;</li>
<li>fine-tuned a model, or used Hugging Face;</li>
<li>worked on OCR, document AI or computer vision.</li>
</ul>

<h2>How you work</h2>
<p>You're curious about why a model fails, not just whether it works. You handle client data carefully and ask early when you're stuck.</p>

<h2>What you get</h2>
<ul>
<li>A monthly stipend.</li>
<li>Weekly one-to-one mentoring.</li>
<li>Real client AI work for your portfolio, and a reference letter at the end.</li>
<li>Strong interns may be offered a longer engagement.</li>
</ul>
`
  .trim()
  .replace(/\n+/g, '');

const job = {
  slug: SLUG,
  title: 'AI Engineering Intern',
  department: 'AI',
  location: 'Nairobi, Kenya',
  officeAddress: 'APA Arcade, Hurlingham',
  workplaceType: 'HYBRID',
  employmentType: 'INTERNSHIP',
  startDate: new Date('2026-12-14T00:00:00+03:00'),
  duration: '2–3 months',
  compensation: 'Monthly stipend',
  summary:
    'Join our AI team for 2–3 months and work on live client projects from week one: LLM apps, agents, evals, guardrails and machine learning models on real, messy data.',
  description,
  askGithub: true,
  askLinkedin: true,
  maxApplications: 20,
};

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const existing = await client.query('SELECT id, status FROM "JobPost" WHERE slug = $1', [SLUG]);
  if (existing.rowCount) {
    console.log(`Already there (${existing.rows[0].status}): /admin/jobs, slug ${SLUG}. Nothing changed.`);
  } else {
    const cols = Object.keys(job);
    const values = Object.values(job);
    await client.query(
      `INSERT INTO "JobPost" (id, ${cols.map((c) => `"${c}"`).join(', ')}, status, "createdBy", "createdAt", "updatedAt")
       VALUES ($1, ${cols.map((_, i) => `$${i + 2}`).join(', ')}, 'DRAFT', 'seed-ai-intern', now(), now())`,
      [randomUUID(), ...values],
    );
    console.log(`Added "${job.title}" as a DRAFT. Review it, set a closing date and open it in /admin/jobs.`);
  }
} finally {
  await client.end();
}
