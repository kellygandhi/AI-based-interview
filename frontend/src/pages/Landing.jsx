import { Link } from 'react-router-dom';
import { Cpu, MessageSquareText, Brain, Sparkles, ArrowRight } from 'lucide-react';
import ScoreRing from '../components/ui/ScoreRing';

const STEPS = [
  {
    n: '01',
    title: 'Upload',
    body: 'Add your resume as a PDF or Word file. MockMate AI reads your skills and experience.',
  },
  {
    n: '02',
    title: 'Target role',
    body: 'Tell it the job you’re preparing for and how tough you want the questions.',
  },
  {
    n: '03',
    title: 'Mock interview',
    body: 'Answer questions in a live chat. Each response is scored as you go.',
  },
  {
    n: '04',
    title: 'Readout',
    body: 'Get a full breakdown, written feedback, and a PDF report you can revisit.',
  },
];

const AXES = [
  {
    icon: Cpu,
    title: 'Technical',
    color: 'text-axis-technical',
    bg: 'bg-axis-technical/10',
    body: 'How accurate and deep your domain knowledge is.',
  },
  {
    icon: MessageSquareText,
    title: 'Communication',
    color: 'text-axis-communication',
    bg: 'bg-axis-communication/10',
    body: 'How clearly and concisely you explain your thinking.',
  },
  {
    icon: Brain,
    title: 'Problem solving',
    color: 'text-axis-problem',
    bg: 'bg-axis-problem/10',
    body: 'How well you reason through unfamiliar situations.',
  },
  {
    icon: Sparkles,
    title: 'Confidence',
    color: 'text-axis-confidence',
    bg: 'bg-axis-confidence/10',
    body: 'How decisive and assured your answers sound.',
  },
];

export default function Landing() {
  return (
    <div className="bg-mist">
      {/* Hero */}
      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 font-mono text-xs font-semibold text-signal">
              M
            </span>
            <span className="font-display text-lg font-semibold">
              MockMate <span className="text-signal">AI</span>
            </span>
          </div>
          <nav className="flex items-center gap-2">
            <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-white/70 hover:text-white">
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-signal px-4 py-2 text-sm font-medium text-ink hover:bg-signal-dark"
            >
              Get started
            </Link>
          </nav>
        </div>

        <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-10 md:grid-cols-2 md:items-center md:pb-28">
          <div className="animate-fade-slide-up">
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-signal">
              AI mock interviews
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight md:text-5xl">
              Rehearse the interview before it counts.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/70">
              Upload your resume, choose the role you’re targeting, and MockMate AI runs a
              live mock interview built from your background — then scores your technical
              depth, communication, problem solving, and confidence.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-3 text-sm font-medium text-ink hover:bg-signal-dark"
              >
                Start practicing — it’s free
                <ArrowRight size={16} />
              </Link>
              <a
                href="#how-it-works"
                className="rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-white/80 hover:border-white/30 hover:text-white"
              >
                See how it works
              </a>
            </div>
          </div>

          <div className="animate-fade-slide-up rounded-2xl border border-white/10 bg-white/[0.04] p-6 [animation-delay:120ms]">
            <div className="flex items-center gap-5">
              <ScoreRing
                value={82}
                size={104}
                strokeWidth={9}
                color="#E8A33D"
                label="82"
                sublabel="Readiness"
                labelClassName="text-2xl text-white"
              />
              <div className="grid flex-1 grid-cols-2 gap-3 font-mono text-xs text-white/70">
                <div>
                  <span className="text-axis-technical">Technical</span>
                  <p className="text-base text-white">88</p>
                </div>
                <div>
                  <span className="text-axis-communication">Communication</span>
                  <p className="text-base text-white">76</p>
                </div>
                <div>
                  <span className="text-axis-problem">Problem solving</span>
                  <p className="text-base text-white">81</p>
                </div>
                <div>
                  <span className="text-axis-confidence">Confidence</span>
                  <p className="text-base text-white">83</p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
              <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white/85">
                Walk me through how you’d debug a memory leak in a Node.js service.
              </div>
              <div className="ml-6 rounded-xl bg-signal px-4 py-3 text-sm text-ink">
                I’d start by capturing a heap snapshot under load, compare it against a
                baseline, then isolate the retained objects...
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
          From resume to readout, in four steps
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-4">
          {STEPS.map((step) => (
            <div key={step.n} className="rounded-2xl border border-line bg-surface p-5">
              <span className="font-mono text-sm text-signal-dark">{step.n}</span>
              <h3 className="mt-3 font-display text-base font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What gets scored */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
          Every answer is scored on four axes
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          The same four scores follow you everywhere in MockMate AI — in the chat, on your
          dashboard, and in your downloadable report — so progress is easy to track over time.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-4">
          {AXES.map(({ icon: Icon, title, color, bg, body }) => (
            <div key={title} className="rounded-2xl border border-line bg-surface p-5">
              <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${bg}`}>
                <Icon size={18} className={color} />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Your next interview deserves a rehearsal.
            </h2>
            <p className="mt-2 text-sm text-muted">Free to start. No credit card required.</p>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-3 text-sm font-medium text-ink hover:bg-signal-dark"
          >
            Create your free account
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="px-6 py-8 text-center text-xs text-muted">
        MockMate AI · Mock interviews and scores are generated by AI and may not reflect
        every real interviewer’s judgment.
      </footer>
    </div>
  );
}
