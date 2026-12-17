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
    title: "Agentic Search agent",
    summary:
      "Turns a recruiter's brief or a job requisition into a search over hundreds of thousands of résumés. Used for 90% of recruiter searches at Wing Assistant.",
    points: [
      "An LLM planner writes a typed, editable scorecard; code enforces must-haves as hard filters across keyword (BM25) and vector search; an optional LLM judge quotes evidence from each CV.",
      "A chat agent refines the search one action per turn with restorable versions, tested with scripted 15-turn conversations.",
    ],
    metrics: [
      { value: "90%", label: "of recruiter searches" },
      { value: "98%", label: "top-10 precision" },
      { value: "92%", label: "Boolean baseline" },
      { value: "60%", label: "vector-only baseline" },
    ],
    stack: "OpenAI · MongoDB Atlas Search · Pinecone · TypeScript · React",
  },
  {
    kicker: "Agent · Matching",
    title: "Candidate Suggestion agent",
    summary:
      "Builds a ranked candidate list for every job requisition on its own, from the requisition, notes and comments, and keeps it fresh in the background.",
    points: [],
    metrics: [{ value: "50%", label: "of shortlisted candidates come from its suggestions" }],
    stack: "Agentic Search · background jobs · Node.js",
  },
  {
    kicker: "Agent · Guardrails",
    title: "Shortlist Quality agent",
    summary:
      "Scores every candidate before they go to a client, and shows the evidence behind the score.",
    points: [
      "Builds a rubric for each requisition; the model must quote the CV word for word, code computes the total, and a weak score asks for a written reason before the move goes through.",
      "Runs as a background worker that re-scores only when the evidence changes and fails open if it cannot score.",
    ],
    metrics: [
      { value: "70% → 10%", label: "shortlisted candidates flagged weak" },
      { value: "95%", label: "agreement with a larger reviewer model" },
    ],
    stack: "Open-weight LLM (GLM) · rubric with quoted evidence · Node.js worker",
  },
  {
    kicker: "Agent · Data",
    title: "Résumé Extraction agent",
    summary:
      "Turns raw résumés into structured candidate profiles that search and matching run on.",
    points: [],
    metrics: [{ value: "1M+", label: "résumés processed" }],
    stack: "OpenAI structured outputs · MongoDB · Pinecone",
  },
  {
    kicker: "Voice AI · Scaling",
    title: "AI Voice Interviewer",
    summary:
      "A live voice-to-voice interviewer that adapts its follow-up questions to each answer, built on a Python LiveKit agent, a Node API and a React client.",
    points: [
      "Moved from a single Docker server to Kubernetes: one process per interview, memory caps, autoscaling on worker load and graceful shutdown.",
      "Traced production failures to the source: end-of-turn logic cut off 37% of the interviewer's questions (now non-interruptible), and recordings that took 14–41 s to start now start in 3–6 s.",
    ],
    metrics: [
      { value: "10,000+", label: "interviews conducted" },
      { value: "100+", label: "concurrent interviews, load-tested" },
      { value: "<500 ms", label: "voice latency target" },
    ],
    stack: "LiveKit Agents · WebRTC · Deepgram · Python · Node.js · Kubernetes",
  },
  {
    kicker: "Agent · Voice",
    title: "Interview Analysis agent",
    summary:
      "Reads each interview and gives a hire / maybe / no-hire recommendation, then fills the candidate's answers and expected pay into their profile.",
    points: [
      "Audited the extraction against transcripts and added sanity caps after it misread local currencies.",
    ],
    stack: "OpenAI · structured outputs · Node.js",
  },
  {
    kicker: "Evals · Research",
    title: "Evals and research",
    summary:
      "Hand-labelled eval sets, a blind LLM grader and baselines, run on our own data before anything ships.",
    points: [
      "Showed the ranking stage was the weak point (rank correlation 0.26–0.64); having the LLM read the whole CV raised good candidates in the top 25 from 14.6 to 21.",
      "Rebuilt free-text search to follow a recruiter's Boolean logic from a written spec; it passed all 95 checked searches in a 103-search production eval.",
      "Benchmarked open-weight LLMs (GLM, DeepSeek, Gemma) and embeddings; Qwen3 embeddings beat production by 4.2 points of recall@100.",
    ],
    metrics: [
      { value: "+44%", label: "good candidates in top 25" },
      { value: "95 / 95", label: "searches passing the spec" },
      { value: "+4.2 pts", label: "recall@100, open embedding" },
    ],
    stack: "Blind LLM grading · precision@k · recall@k · rank correlation",
  },
  {
    kicker: "Client delivery",
    title: "Voice agents for client businesses",
    summary:
      "Independent projects, from the client's call workflow to go-live: appointment booking, builders and customer support.",
    points: [
      "Outbound AI voice counsellor for an MBBS-abroad admissions firm that calls and follows up with prospects.",
      "Service-desk agent that answers support calls, looks up the caller's records and books service slots, with guards on tool calls.",
      "End-to-end tests where a simulated caller speaks through real speech-to-text and text-to-speech, plus call evals for language match, tool-call timing and booking confirmation.",
    ],
    stack: "LiveKit · Twilio · Deepgram · LLM tool calling · Python",
  },
];

const APPROACH = [
  {
    title: "Models propose, code decides",
    body: "Typed JSON plans, hard rules in code, guarded tool calls, sanity caps on outputs, and evidence behind every AI score.",
  },
  {
    title: "Evals before opinions",
    body: "Hand-labelled sets, blind LLM grading and baselines first; changes ship when the numbers support them.",
  },
  {
    title: "Debug in production",
    body: "Follow the evidence across model, framework, data, media and infrastructure, and check every fix on live traffic.",
  },
  {
    title: "Scale for real load",
    body: "One process per session, memory caps, autoscaling, graceful shutdown, and load tests at peak before launch.",
  },
];

type Job = { role: string; org: string; dates: string; intro: string; points: string[] };

const EXPERIENCE: Job[] = [
  {
    role: "Software Engineer",
    org: "Wing Assistant (M32 Labs)",
    dates: "Mar 2025 – Present",
    intro:
      "Built and run the AI agents the talent acquisition team uses every day to staff client roles, working with recruiters from the problem to production.",
    points: [
      "Agentic Search agent: used for 90% of recruiter searches; 98% top-10 precision against 92% for Boolean and 60% for vector-only.",
      "Candidate Suggestion agent: a ranked list for every requisition; 50% of shortlisted candidates come from it.",
      "Shortlist Quality agent: rubric scores with quoted CV evidence; candidates flagged weak fell from 70% to 10%; 95% agreement with a larger model.",
      "Résumé Extraction agent: 1M+ résumés processed into structured profiles.",
      "AI Voice Interviewer: 10,000+ interviews conducted; moved to Kubernetes and load-tested at 100+ concurrent interviews.",
      "Interview Analysis agent: hire / maybe / no-hire recommendations, with answers and pay filled into profiles.",
      "Evals and research: good candidates in the top 25 up 44% (14.6 → 21); open-weight model and embedding benchmarks.",
    ],
  },
  {
    role: "Full Stack Developer",
    org: "Pesto Tech",
    dates: "Feb 2022 – Nov 2024",
    intro:
      "Pesto trains remote developers and places them with hiring partners. Second-largest contributor to its main platform.",
    points: [
      "Built a spoken AI interviewer on my own that ran 1,000+ interviews, 100+ at once: WebRTC in the browser, Deepgram and Whisper transcription, end-of-speech detection, an LLM choosing the next question and GPT-4o scoring.",
      "Built AI video and coding interviews (editors for 7 languages, screen recording, cheating signals); monthly interview capacity went from 100 to thousands.",
      "Built an AI recruiter for hiring partners: LLM job extraction, semantic matching (Pinecone), interview questions, outreach and scheduling. Time-to-hire fell by over 50%.",
      "Turned uploaded résumés into developer profiles with OpenAI function calling, cutting onboarding time by 80% and tripling signups.",
    ],
  },
  {
    role: "Software Engineer",
    org: "Indus OS (acquired by PhonePe)",
    dates: "Sep 2021 – Feb 2022",
    intro: "Built APK upload in the Indus Appstore developer console and integrated the CMS portal.",
    points: [],
  },
  {
    role: "Full Stack Developer",
    org: "Newsbird",
    dates: "Sep 2019 – Aug 2021",
    intro: "Built web applications with React, Node.js, MongoDB, nginx and AWS.",
    points: [],
  },
  {
    role: "Graduate Engineer",
    org: "Indian Highways Management Company Ltd. (IHMCL)",
    dates: "2016 – 2018",
    intro: "Nodal officer for the FASTag electronic toll rollout on national highways, overseeing implementation at 150+ of about 500 toll plazas.",
    points: [],
  },
  {
    role: "GIS Engineer",
    org: "Capricot Technologies",
    dates: "2015 – 2016",
    intro: "Built the RIICO GIS (Rajdhara) application for Rajasthan state agencies.",
    points: [],
  },
  {
    role: "Education",
    org: "",
    dates: "2010 – 2014",
    intro: "B.Tech, Civil Engineering, National Institute of Technology, Patna (CGPA 8.18/10).",
    points: [],
  },
];

const SKILLS: [string, string][] = [
  ["Agents and LLMs", "Agentic workflows, multi-agent systems, tool calling, planner and judge agents, chat agents, MCP servers, RAG, structured outputs, prompt caching, OpenAI API, Anthropic API, Hugging Face, fine-tuning, open-weight models (GLM, DeepSeek, Gemma, Qwen3 embeddings)"],
  ["Evals", "Hand-labelled eval sets, blind LLM grading, baselines, precision@k, recall@k, rank correlation, model and embedding benchmarks, multi-turn agent tests, simulated-caller tests"],
  ["Retrieval", "Hybrid retrieval (BM25 + vector), metadata pre-filtering, LLM reranking with quoted evidence, MongoDB Atlas Search, Pinecone"],
  ["LLMs in production", "Rate limits, retries and timeouts, context-length limits, streaming, concurrency guards, background workers"],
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
            At Wing Assistant I built the AI agents behind the recruiting platform: search, candidate
            suggestions, shortlist quality, résumé extraction, a live voice interviewer and interview
            analysis, and the evals that measure them.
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
              ["1M+", "résumés processed by AI agents"],
              ["10,000+", "AI voice interviews conducted"],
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
          <SectionTitle eyebrow="Selected work" title="The agents I built, and their numbers" />
          <div className="mt-10 space-y-14">
            {PROJECTS.map((p) => (
              <article key={p.title} className="grid sm:grid-cols-[180px_1fr] gap-x-10 gap-y-3">
                <p className="text-xs uppercase tracking-widest text-accent pt-1.5">{p.kicker}</p>
                <div>
                  <h3 className="font-serif text-2xl leading-snug">{p.title}</h3>
                  <p className="mt-3 text-muted leading-relaxed">{p.summary}</p>
                  {p.points.length > 0 && <ul className="mt-4 space-y-2.5">
                    {p.points.map((pt) => (
                      <li key={pt} className="pl-4 relative leading-relaxed text-[15px] before:content-[''] before:absolute before:left-0 before:top-[0.7em] before:w-1.5 before:h-px before:bg-ink/50">
                        {pt}
                      </li>
                    ))}
                  </ul>}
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
                  {e.intro && <p className="mt-2 text-muted leading-relaxed text-[15px]">{e.intro}</p>}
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
            Open to applied AI, AI engineering, agentic and voice AI roles, remote or on site.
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
