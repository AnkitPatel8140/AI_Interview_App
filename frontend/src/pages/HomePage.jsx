import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const STEPS = [
  {
    num: '01',
    icon: 'upload_file',
    title: 'Upload Resume & JD',
    desc: 'Drop your PDF or DOCX resume alongside the target job description (pasted text or file).',
  },
  {
    num: '02',
    icon: 'tune',
    title: 'Choose Your Practice Mode',
    desc: 'Pick either a structured Question Bank or a live conversational AI Mock Interview.',
  },
  {
    num: '03',
    icon: 'mic',
    title: 'Rehearse with Voice or Text',
    desc: 'Answer one tailored question at a time with optional speech-to-text and spoken AI prompts.',
  },
  {
    num: '04',
    icon: 'analytics',
    title: 'Review Actionable Feedback',
    desc: 'Receive an overall score, strengths, gaps, per-question critique, and concrete tips.',
  },
];

const HIGHLIGHTS = [
  {
    icon: 'psychology',
    title: 'Resume + JD Grounded',
    desc: 'Every question probes the exact overlap and skill gaps between your experience and the role.',
  },
  {
    icon: 'record_voice_over',
    title: 'Optional Live Voice Studio',
    desc: 'Built-in Web Speech API lets you speak naturally and hear the AI interviewer read questions aloud.',
  },
  {
    icon: 'fact_check',
    title: 'Structured Scoring Rubric',
    desc: 'Exportable question banks with interviewer hints, plus 0–10 scored mock interview reports.',
  },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col gap-section">
        {/* Hero Section */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg pb-gutter-xl border-b border-light-outline-variant/40">
          <div className="flex flex-col gap-gutter-md max-w-2xl">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-light-surface-variant text-light-primary font-label text-xs font-semibold">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                auto_awesome
              </span>
              <span>Welcome back, {user?.name}</span>
            </span>

            <h1 className="font-display text-3xl md:text-[44px] md:leading-[50px] font-bold text-light-on-surface tracking-tight">
              Calibrate your pitch for the exact role.
            </h1>

            <p className="font-body text-base md:text-lg text-light-on-surface-variant leading-relaxed">
              InterviewLab pairs your resume with any job description to generate calibrated
              practice questions or run a live, voice-led AI mock interview with real-time
              follow-ups and structured feedback.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Link
                to="/upload"
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors duration-state-change"
              >
                <span>Get Started</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
              <Link
                to="/history"
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  history
                </span>
                <span>View Past Sessions</span>
              </Link>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] max-w-sm w-full">
            <p className="font-mono text-xs text-light-on-surface-variant uppercase tracking-wider mb-2">
              Studio Modes
            </p>
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                </span>
                <div>
                  <p className="font-headline text-sm font-semibold text-light-on-surface">
                    AI Mock Interview
                  </p>
                  <p className="text-xs text-light-on-surface-variant">
                    Conversational interviewer with adaptive follow-ups &amp; 0–10 scorecard.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-light-secondary text-light-on-secondary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">quiz</span>
                </span>
                <div>
                  <p className="font-headline text-sm font-semibold text-light-on-surface">
                    Question Generator
                  </p>
                  <p className="text-xs text-light-on-surface-variant">
                    5–20 difficulty-calibrated questions with interviewer answer hints.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
              How InterviewLab works
            </h2>
            <span className="font-mono text-xs text-light-on-surface-variant">4-STEP WORKFLOW</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {STEPS.map((step) => (
              <article
                key={step.num}
                className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(26,28,28,0.04)] flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {step.icon}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-bold text-light-on-surface-variant">
                    {step.num}
                  </span>
                </div>
                <h3 className="font-headline text-base font-semibold text-light-on-surface">
                  {step.title}
                </h3>
                <p className="text-sm text-light-on-surface-variant leading-relaxed">{step.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {HIGHLIGHTS.map((item) => (
            <article
              key={item.title}
              className="rounded-lg bg-light-surface-container-low/80 border border-light-outline-variant/50 p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <span className="material-symbols-outlined text-[24px] text-light-tertiary">
                {item.icon}
              </span>
              <h3 className="font-headline text-lg font-semibold text-light-on-surface">
                {item.title}
              </h3>
              <p className="text-sm text-light-on-surface-variant leading-relaxed">{item.desc}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
