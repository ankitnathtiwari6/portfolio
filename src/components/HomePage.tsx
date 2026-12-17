import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

const RESUME = `${process.env.PUBLIC_URL}/resume.pdf`;
const EMAIL = "ankitnathtiwari@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/ankit-nath-tiwari-6b86a510b/";
const GITHUB = "https://github.com/ankitnathtiwari6";

// Old multi-page routes map onto sections of the single page.
const ROUTE_TO_SECTION: Record<string, string> = {
  about: "top",
  experience: "experience",
  skills: "skills",
  education: "experience",
  contact: "contact",
};

const NAV = [
  ["Work", "work"],
  ["Approach", "approach"],
  ["Experience", "experience"],
  ["Skills", "skills"],
  ["Contact", "contact"],
];

type Metric = { value: string; label: string };
type Project = {
  kicker: string;
  title: string;
  summary: string;
  points: string[];
  metrics?: Metric[];
  stack: string;
};

const PROJECTS: Project[] = [
  {
    kicker: "Agent · Retrieval",
    title: "Agentic Search for recruiters",
    summary:
      "A search agent over hundreds of thousands of résumés, now used by most of the talent acquisition team at Wing Assistant.",
    points: [
      "An LLM planner turns a brief or job requisition into an editable scorecard. It emits typed JSON and never writes database queries itself.",
      "Code applies must-have rules as hard filters across keyword (BM25) and vector search; an optional LLM judge reads the top CVs and quotes the evidence for each one.",
      "A chat agent refines the search one action per turn, with every result saved as a version the recruiter can restore. Scripted 15-turn conversations that check state after each turn caught the model claiming changes it never made.",
      "The same agent powers AI Suggestions on every job requisition: it reads the requisition, the client success notes, the comment thread and attached screenshots, builds the search by itself, and keeps one cached list for all recruiters that refreshes in the background.",
    ],
    metrics: [
      { value: "98%", label: "good results in top 10" },
      { value: "92%", label: "Boolean search baseline" },
      { value: "60%", label: "vector-only baseline" },
      { value: "$0.003", label: "per search, without judge" },
    ],
    stack: "OpenAI · MongoDB Atlas Search · Pinecone · TypeScript · React",
  },
  {
    kicker: "Evals · Research",
    title: "Finding where the search was actually weak",
    summary:
      "Hand-labelled eval sets and a blind LLM grader, used to test each part of the system against baselines on our own data.",
    points: [
      "Measured the ranking against the grader and showed the code-based score was the weak point: rank correlation only 0.26–0.64.",
      "Having the LLM read the whole CV for a wider pool raised good candidates in the top 25 from 14.6 to 21, at about $0.08 per requisition.",
      "Rebuilt free-text search to follow a recruiter's Boolean logic from a written spec with acceptance tests: spec-matching top results went from 7 of 20 to 300 of 300, and it passed all 95 checked searches in a 103-search production eval.",
    ],
    metrics: [
      { value: "0.26–0.64", label: "rank correlation of code score" },
      { value: "14.6 → 21", label: "good candidates in top 25" },
      { value: "300 / 300", label: "results meeting the spec" },
    ],
    stack: "Blind LLM grading · precision@k · recall@k · rank correlation",
  },
  {
    kicker: "Agent · Evals · Governance",
    title: "Shortlist quality agent",
    summary:
      "Built a quality check that gives recruiters evidence before a candidate goes to a client. Each candidate gets an explainable score, and a low score asks for a written reason before the move goes through.",
    points: [
      "Builds a rubric for each requisition from the Agentic Search scorecard and client context, including past client rejections from the account notes. The model rates each row 0–5 against written anchors and must quote the CV word for word; code computes the 0–100 total and applies caps when a key requirement is missing.",
      "Calibrated on 447 candidates that recruiters had already sent to clients, 186 of whom the client picked. Client picks barely separated on CV evidence (AUC 0.57), and on all 30 cards where the score contradicted the client's choice, a larger reviewer model sided with the score. So client selection was dropped as the label, and score bands were set on the model's own scale instead of a fixed line that would have flagged 93% of cards.",
      "Chose an open-weight model (GLM) by eval: on 60 cards reviewed by a larger model it matched the reviewer's ranking (Spearman 0.94) and its pass/fail call on 57 of 60.",
      "Runs as a background worker that scores cards as they move, re-checks only when the evidence changes, caps model calls per hour, and fails open if it cannot score. A settings switch turns it off, to badges only, or to the full gate.",
    ],
    metrics: [
      { value: "0.94", label: "rank agreement with reviewer model" },
      { value: "57 / 60", label: "pass/fail agreement" },
      { value: "447", label: "client-shared candidates in calibration" },
      { value: "~$0.001", label: "per score" },
    ],
    stack: "GLM (open-weight) · rubric with quoted evidence · Node.js worker · MongoDB",
  },
  {
    kicker: "Benchmarks · Open-weight models",
    title: "Model and embedding comparisons on production data",
    summary:
      "Choosing models on accuracy, cost and latency measured on our own requisitions, not on leaderboards.",
    points: [
      "Tested open-weight LLMs (GLM, DeepSeek, Gemma) against the production model and kept the current one: the only much cheaper option was 3–5x slower.",
      "An open-weight embedding model (Qwen3) beat the production embedding by 4.2 points of recall@100 across more than a hundred requisitions, at about one-thirteenth of the cost.",
    ],
    metrics: [
      { value: "+4.2 pts", label: "recall@100, open embedding" },
      { value: "~1/13", label: "of the embedding cost" },
    ],
    stack: "GLM · DeepSeek · Gemma · Qwen3 embeddings · OpenAI",
  },
  {
    kicker: "Voice AI · Scaling",
    title: "Live voice-to-voice AI interviewer",
    summary:
      "An interviewer that adapts its follow-up questions to each answer, built on a Python LiveKit agent, a Node API and a React client, with a sub-500 ms latency target.",
    points: [
      "Sized for bulk invites: 1,500+ invites and 400–500 interviews a day, about 40 at once at peak.",
      "Moved from a single Docker server to Kubernetes: one process per interview, memory caps, autoscaling on worker load and graceful shutdown. Load-tested at 100+ concurrent interviews, more than twice the planned peak.",
      "Interview answers and pay are pulled from hundreds of transcripts into profiles by an LLM; an audit caught lakhs and local currency read as USD, fixed with prompt changes and sanity caps.",
    ],
    metrics: [
      { value: "100+", label: "concurrent interviews, load-tested" },
      { value: "<500 ms", label: "voice latency target" },
    ],
    stack: "LiveKit Agents · WebRTC · Deepgram · Python · Node.js · Kubernetes",
  },
  {
    kicker: "Reliability",
    title: "Production failures, traced to the source",
    summary:
      "Most production problems in AI systems are not the model. These were found by following the evidence across model, framework, data, media and infrastructure.",
    points: [
      "Infrastructure: OOM kills came from a scraper whose page reads created a room, and an idle ~140 MB agent, on every request. Room creation moved to the moment a candidate joins.",
      "Model and framework: the interviewer cut off 37% of its own questions because end-of-turn logic interrupted it while the candidate's last words were still processing. Questions are now non-interruptible.",
      "Delivery: retakes got no interviewer because a dead room was left behind; fixed cleanup and the join path, and a retake now gets an agent in about a second.",
      "Media: video uploads failed for nearly every Safari, iPhone and Firefox user; nginx logs split by browser showed WebM files with no duration. Recordings that took 14–41 s to start now start in 3–6 s.",
      "Data: a scheduled sync overwrote newer webhook data with an hours-old snapshot. Measured whether webhooks alone could replace it (they could not), added source-of-truth rules and regenerated the affected AI summaries.",
    ],
    metrics: [
      { value: "37%", label: "questions cut off, before the fix" },
      { value: "14–41 s → 3–6 s", label: "recording start time" },
    ],
    stack: "nginx log analysis · Node.js profiling · LiveKit · Kubernetes",
  },
  {
    kicker: "Client delivery",
    title: "Voice agents for client businesses",
    summary:
      "Independent projects. Working directly with each client, from understanding their call workflow to go-live and fixes after launch: appointment booking, builders and customer support.",
    points: [
      "Outbound AI voice counsellor for an MBBS-abroad admissions firm that calls and follows up with prospects.",
      "Service-desk agent that answers support calls, looks up the caller's records and books service slots. Added guards after the model chained tool calls and picked slots before the caller did.",
      "End-to-end tests where a simulated caller speaks through real speech-to-text and text-to-speech; call evals for language match, tool-call timing, background-voice cancellation, slot negotiation and booking confirmation.",
    ],
    stack: "LiveKit · Twilio · Deepgram · LLM tool calling · Python",
  },
];

const APPROACH = [
  {
    title: "Governance and guardrails",
    body: "Models propose, code decides. Plans come back as typed JSON, hard rules are enforced in code, tool calls are guarded, outputs get sanity caps, and LLM spend has cost limits. Where a person must stay in the loop, the system asks for a written reason instead of silently blocking, and every AI score shows the evidence behind it.",
  },
  {
    title: "Evals before opinions",
    body: "Hand-labelled sets, blind LLM grading and baselines come first. Changes ship when the numbers support them, and negative results count: a cheaper model that is 3–5x slower stays on the shelf.",
  },
  {
    title: "Observability and debugging",
    body: "Production is the test that matters. Log analysis split by client and browser, event-loop and memory profiling, per-request cost tracking, and checking every fix against production data after it ships.",
  },
  {
    title: "Scaling for real load",
    body: "Size the system from the traffic plan, isolate each session in its own process, cap memory, autoscale on worker load, shut down gracefully, and load-test at peak concurrency before launch.",
  },
];

type Job = { role: string; org: string; dates: string; intro: string; points: string[] };

const EXPERIENCE: Job[] = [
  {
    role: "Software Engineer",
    org: "Wing Assistant (M32 Labs)",
    dates: "Mar 2025 – Present",
    intro:
      "Own the AI features of the recruiting platform the talent acquisition team uses every day to staff client roles, from working out the problem with recruiters to shipping, measuring and running it in production.",
    points: [
      "Built Agentic Search: an LLM planner that turns a brief or job requisition into a typed scorecard, code-enforced hard filters over hybrid keyword and vector retrieval, and an optional LLM judge that quotes evidence from each CV. Now used by most of the talent acquisition team.",
      "Added a chat agent that refines a search one action per turn with restorable versions, tested with scripted 15-turn conversations that check state after every turn.",
      "Set up the evals: 100 hand-labelled searches with a blind LLM grader (98% good in the top 10, against 92% for Boolean and 60% for vector-only), ranking research that found the weak stage, and open-weight model and embedding benchmarks on production data.",
      "Built a shortlist quality agent that scores every candidate moved toward a client against a per-requisition rubric with quoted CV evidence; weak scores need a written reason. Calibrated on 447 client-shared candidates and checked against a larger reviewer model (Spearman 0.94).",
      "Extended Agentic Search to AI Suggestions on every requisition, built automatically from the requisition, client notes, comments and screenshots.",
      "Rebuilt free-text search to follow a recruiter's Boolean logic from a written spec with acceptance tests; it passed all 95 checked searches in a 103-search production eval.",
      "Built the live voice-to-voice AI interviewer (Python LiveKit agent, Node API, React client) and moved it from a single Docker server to Kubernetes for bulk invites: one process per interview, memory caps, autoscaling and graceful shutdown.",
      "Traced and fixed production failures across infrastructure, model and framework, delivery, data and media, from OOM kills and cut-off questions to failed Safari uploads and slow-starting recordings.",
      "Used an LLM to extract answers and pay from interview transcripts into candidate profiles, with an audit and sanity caps after it misread lakhs and local currency as USD.",
      "Fixed a sync that overwrote newer webhook data with stale snapshots: measured whether webhooks alone could replace it, added source-of-truth rules and regenerated the affected AI summaries.",
    ],
  },
  {
    role: "Full Stack Developer",
    org: "Pesto Tech",
    dates: "Feb 2022 – Nov 2024",
    intro:
      "Pesto trains remote developers and places them with hiring partners. Second-largest contributor to its main platform, with portals for developers, mentors, hiring partners and operations.",
    points: [
      "Built a spoken AI interview on my own that ran 100+ interviews at once: candidates answer aloud in the browser over WebRTC, Deepgram and Whisper transcribe them, the system detects when they have finished speaking, an LLM chooses the next question, and GPT-4o scores the whole interview.",
      "Built AI video and coding interviews: in-browser editors for 7 languages, chunked screen-recording uploads, cheating signals such as tab switching, and booking with the least busy mentor. Monthly interview capacity went from 100 to thousands.",
      "Built an AI recruiter for hiring partners: a job shared as a link, text or PDF is extracted by an LLM, moved through stages, matched to developers with semantic search (Pinecone), and given interview questions, outreach emails and calendar scheduling. Time-to-hire fell by over 50%.",
      "Turned uploaded résumés into complete developer profiles with OpenAI function calling, cutting onboarding time by 80% and tripling signups.",
      "Built the learning platform and mentor portal: live classes in a customised 100ms classroom, AI review of students' GitHub projects into PDF reports, and automated scheduling that cut mentor admin work by 80%.",
    ],
  },
  {
    role: "Earlier",
    org: "",
    dates: "2015 – 2021",
    intro:
      "Software Engineer at Indus OS (acquired by PhonePe), working on the Indus Appstore developer console. Full Stack Developer at Newsbird (React, Node.js, MongoDB, AWS). Before that, engineering roles in highways and GIS. B.Tech, NIT Patna.",
    points: [],
  },
];

const SKILLS: [string, string][] = [
  ["Agents and LLMs", "Tool calling, planner and judge agents, chat agents, MCP servers, RAG, structured outputs, prompt caching, OpenAI API, open-weight models (GLM, DeepSeek, Gemma, Qwen3 embeddings)"],
  ["Evals", "Hand-labelled eval sets, blind LLM grading, baselines, precision@k, recall@k, rank correlation, model and embedding benchmarks, multi-turn agent tests, simulated-caller tests"],
  ["Retrieval", "Hybrid retrieval (BM25 + vector), metadata pre-filtering, LLM reranking with quoted evidence, MongoDB Atlas Search, Pinecone"],
  ["LLMs in production", "Rate limits, retries and timeouts, context-length limits, streaming, token cost tracking and cost limits, concurrency guards"],
  ["Voice and real-time", "LiveKit Agents (Python and Node), WebRTC, Twilio, Deepgram STT and TTS, turn detection, interruption handling"],
  ["Infrastructure", "Kubernetes, Docker, AWS, GCP, GitHub Actions, nginx, PostgreSQL, MongoDB"],
  ["Languages", "Python, TypeScript, JavaScript, Node.js, React, GraphQL"],
];

export const Home = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const seg = pathname.replace(/^\/+|\/+$/g, "").split("/")[0];
    if (seg === "resume") {
      window.location.replace(RESUME);
      return;
    }
    const id = ROUTE_TO_SECTION[seg];
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [pathname]);

  return (
    <div className="min-h-screen bg-paper text-ink font-sans antialiased">
      <header className="sticky top-0 z-10 bg-paper/90 backdrop-blur border-b border-rule">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <a href="#top" className="font-serif text-lg">Ankit Nath Tiwari</a>
          <nav className="hidden sm:flex gap-6 text-sm text-muted">
            {NAV.map(([label, id]) => (
              <a key={id} href={`#${id}`} className="hover:text-ink">{label}</a>
            ))}
            <a href={RESUME} className="text-accent hover:underline">Résumé</a>
          </nav>
          <a href={RESUME} className="sm:hidden text-sm text-accent">Résumé</a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6">
        {/* Hero */}
        <section id="top" className="pt-20 pb-16 sm:pt-28 sm:pb-20 border-b border-rule">
          <p className="text-sm tracking-wide text-muted mb-5">Applied AI Engineer · New Delhi, India · open to relocation</p>
          <h1 className="font-serif text-4xl sm:text-5xl leading-tight max-w-3xl">
            I build AI agents and keep them working once real users depend on them.
          </h1>
          <p className="mt-6 text-lg text-muted leading-relaxed max-w-2xl">
            Production agents, search, evals and voice AI. At Wing Assistant I own the AI recruiter and
            the AI voice interviewer end to end: I work out the problem with the people who use them,
            measure it with evals, ship the fix, and trace production failures to their source.
          </p>
          <div className="mt-9 flex flex-wrap gap-3 text-sm">
            <a href={RESUME} className="px-5 py-2.5 bg-ink text-paper rounded hover:bg-black">Download résumé</a>
            <a href={`mailto:${EMAIL}`} className="px-5 py-2.5 border border-ink/20 rounded hover:border-ink">Email</a>
            <a href={LINKEDIN} className="px-5 py-2.5 border border-ink/20 rounded hover:border-ink">LinkedIn</a>
            <a href={GITHUB} className="px-5 py-2.5 border border-ink/20 rounded hover:border-ink">GitHub</a>
          </div>
          <dl className="mt-14 grid grid-cols-2 sm:grid-cols-5 gap-y-6 gap-x-8">
            {[
              ["7+ years", "in software"],
              ["98%", "top-10 precision, Agentic Search"],
              ["1M+", "résumés processed with AI, across two companies"],
              ["10,000+", "interviews run by AI interviewers I built, across two companies"],
              ["100+", "concurrent voice interviews, load-tested"],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="font-serif text-2xl">{v}</dt>
                <dd className="text-xs text-muted mt-1 leading-snug">{l}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Work */}
        <section id="work" className="py-16 border-b border-rule scroll-mt-14">
          <SectionTitle eyebrow="Selected work" title="Agents, evals and voice AI in production" />
          <div className="mt-10 space-y-14">
            {PROJECTS.map((p) => (
              <article key={p.title} className="grid sm:grid-cols-[180px_1fr] gap-x-10 gap-y-3">
                <p className="text-xs uppercase tracking-widest text-accent pt-1.5">{p.kicker}</p>
                <div>
                  <h3 className="font-serif text-2xl leading-snug">{p.title}</h3>
                  <p className="mt-3 text-muted leading-relaxed">{p.summary}</p>
                  <ul className="mt-4 space-y-2.5">
                    {p.points.map((pt) => (
                      <li key={pt} className="pl-4 relative leading-relaxed text-[15px] before:content-[''] before:absolute before:left-0 before:top-[0.7em] before:w-1.5 before:h-px before:bg-ink/50">
                        {pt}
                      </li>
                    ))}
                  </ul>
                  {p.metrics && (
                    <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-rule pt-5">
                      {p.metrics.map((m) => (
                        <div key={m.label}>
                          <dt className="font-serif text-xl">{m.value}</dt>
                          <dd className="text-xs text-muted mt-0.5">{m.label}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <p className="mt-5 text-xs text-muted">{p.stack}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Approach */}
        <section id="approach" className="py-16 border-b border-rule scroll-mt-14">
          <SectionTitle eyebrow="Approach" title="How I build agents for production" />
          <div className="mt-10 grid sm:grid-cols-2 gap-x-12 gap-y-10">
            {APPROACH.map((a, i) => (
              <div key={a.title}>
                <p className="font-serif text-accent">0{i + 1}</p>
                <h3 className="font-serif text-xl mt-1">{a.title}</h3>
                <p className="mt-2 text-muted leading-relaxed text-[15px]">{a.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="py-16 border-b border-rule scroll-mt-14">
          <SectionTitle eyebrow="Experience" title="Where I've done it" />
          <div className="mt-10 divide-y divide-rule">
            {EXPERIENCE.map((e) => (
              <div key={e.role + e.org} className="py-8 first:pt-0 grid sm:grid-cols-[180px_1fr] gap-x-10 gap-y-1">
                <p className="text-sm text-muted pt-1">{e.dates}</p>
                <div>
                  <h3 className="font-serif text-xl">
                    {e.role}
                    {e.org && <span className="text-muted">, {e.org}</span>}
                  </h3>
                  <p className="mt-2 text-muted leading-relaxed text-[15px]">{e.intro}</p>
                  {e.points.length > 0 && (
                    <ul className="mt-4 space-y-2.5">
                      {e.points.map((pt) => (
                        <li key={pt} className="pl-4 relative leading-relaxed text-[15px] before:content-[''] before:absolute before:left-0 before:top-[0.7em] before:w-1.5 before:h-px before:bg-ink/50">
                          {pt}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="py-16 border-b border-rule scroll-mt-14">
          <SectionTitle eyebrow="Skills" title="Toolkit" />
          <dl className="mt-10 divide-y divide-rule">
            {SKILLS.map(([k, v]) => (
              <div key={k} className="py-4 grid sm:grid-cols-[180px_1fr] gap-x-10 gap-y-1">
                <dt className="text-sm font-medium">{k}</dt>
                <dd className="text-muted text-[15px] leading-relaxed">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Contact */}
        <section id="contact" className="py-20 scroll-mt-14">
          <SectionTitle eyebrow="Contact" title="Let's talk" />
          <p className="mt-5 text-muted leading-relaxed max-w-xl">
            Open to applied AI, AI search and forward deployed roles, remote or on site.
            The fastest way to reach me is email.
          </p>
          <div className="mt-8 space-y-2 text-[15px]">
            <p><a className="text-accent hover:underline" href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            <p><a className="text-accent hover:underline" href={LINKEDIN}>linkedin.com/in/ankit-nath-tiwari-6b86a510b</a></p>
            <p><a className="text-accent hover:underline" href={GITHUB}>github.com/ankitnathtiwari6</a></p>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="max-w-4xl mx-auto px-6 py-8 text-xs text-muted">© {new Date().getFullYear()} Ankit Nath Tiwari</div>
      </footer>
    </div>
  );
};

const SectionTitle = ({ eyebrow, title }: { eyebrow: string; title: string }) => (
  <div>
    <p className="text-xs uppercase tracking-widest text-muted">{eyebrow}</p>
    <h2 className="font-serif text-3xl mt-2">{title}</h2>
  </div>
);
