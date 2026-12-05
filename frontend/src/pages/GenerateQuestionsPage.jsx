import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import QuestionCard from '../components/QuestionCard';
import Loader from '../components/Loader';
import apiClient, { extractErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';

const COUNTS = [5, 10, 15, 20];
const DIFFICULTIES = [
  { value: 'EASY', label: 'Easy' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HARD', label: 'Hard' },
];

export default function GenerateQuestionsPage() {
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [questionSet, setQuestionSet] = useState(null);

  const [activeDocs] = useState(() => {
    try {
      const saved = localStorage.getItem('interviewlab_active_docs');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const { addToast } = useToast();

  useEffect(() => {
    if (!activeDocs) return;
    // Load latest matching question set if any, or leave empty until generated
  }, [activeDocs]);

  const handleGenerate = async () => {
    if (!activeDocs?.resumeId || !activeDocs?.jdId) {
      addToast('Please upload your resume and job description first.', 'error');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { data } = await apiClient.post('/questions/generate', {
        resumeId: activeDocs.resumeId,
        jdId: activeDocs.jdId,
        count,
        difficulty,
      });
      setQuestionSet(data);
      addToast(`Generated ${data.questions?.length || count} tailored questions!`, 'success');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to generate questions.');
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAll = async () => {
    if (!questionSet?.questions?.length) return;
    const text = questionSet.questions
      .map(
        (q, i) =>
          `${i + 1}. [${q.category} | ${q.difficulty}] ${q.question}\n   Hint: ${q.expectedAnswerHint || ''}`
      )
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      addToast('All questions copied to clipboard!', 'success');
    } catch {
      addToast('Unable to copy to clipboard.', 'error');
    }
  };

  const handleDownloadTxt = () => {
    if (!questionSet?.questions?.length) return;
    const header = `InterviewLab Question Bank\nResume: ${questionSet.resumeFileName}\nRole: ${questionSet.jdTitle}\nDifficulty: ${questionSet.difficulty}\n\n`;
    const body = questionSet.questions
      .map(
        (q, i) =>
          `${i + 1}. [${q.category} | ${q.difficulty}] ${q.question}\n   What interviewers look for: ${q.expectedAnswerHint || 'N/A'}`
      )
      .join('\n\n');
    const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interviewlab-questions-${questionSet.difficulty.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-3xl font-bold text-light-on-surface">
              Question Generator
            </h1>
            {activeDocs ? (
              <p className="text-sm text-light-on-surface-variant mt-1">
                Tailored to <span className="font-semibold text-light-on-surface">{activeDocs.resumeFileName}</span> &amp;{' '}
                <span className="font-semibold text-light-on-surface">{activeDocs.jdTitle}</span>
              </p>
            ) : (
              <p className="text-sm text-light-error mt-1">
                No active resume &amp; JD found. Please upload your documents first.
              </p>
            )}
          </div>

          <Link
            to="/upload"
            className="no-print inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low self-start"
          >
            <span className="material-symbols-outlined text-[18px]">edit_document</span>
            <span>Update Resume / JD</span>
          </Link>
        </section>

        {/* Config Bar */}
        <article className="no-print bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
          <div className="flex flex-col sm:flex-row gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                Number of questions
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Number of questions">
                {COUNTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCount(c)}
                    className={`px-gutter-md py-2 rounded-full font-mono text-xs font-semibold tabular-nums transition-colors duration-state-change ${
                      count === c
                        ? 'bg-light-secondary text-light-on-secondary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                Difficulty level
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Difficulty level">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setDifficulty(d.value)}
                    className={`px-gutter-md py-2 rounded-full font-label text-xs font-semibold transition-colors duration-state-change ${
                      difficulty === d.value
                        ? 'bg-light-secondary text-light-on-secondary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={loading || !activeDocs}
            onClick={handleGenerate}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-secondary text-light-on-secondary font-label text-sm font-semibold hover:bg-light-secondary-container disabled:opacity-50 transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span>{loading ? 'Generating...' : `Generate ${count} Questions`}</span>
          </button>
        </article>

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-light-error-container text-light-on-error-container px-gutter-md py-3 text-sm font-medium flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        {loading && <Loader label="Crafting tailored interview questions..." />}

        {!loading && questionSet?.questions?.length > 0 && (
          <section className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Generated Questions
                </h2>
                <p className="font-mono text-xs text-light-on-surface-variant">
                  Showing {questionSet.questions.length} questions · {questionSet.difficulty}
                </p>
              </div>

              <div className="no-print flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-xs font-label font-semibold hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[16px]">refresh</span>
                  <span>Regenerate</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-xs font-label font-semibold hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  <span>Copy All</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-xs font-label font-semibold hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  <span>Download TXT</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-xs font-label font-semibold hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
                  <span>Save PDF</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {questionSet.questions.map((item, idx) => (
                <QuestionCard key={idx} index={idx} item={item} />
              ))}
            </div>
          </section>
        )}

        {!loading && !questionSet && (
          <div className="rounded-lg border border-dashed border-light-outline-variant p-12 text-center flex flex-col items-center gap-2 text-light-on-surface-variant">
            <span className="material-symbols-outlined text-[36px] text-light-secondary">
              quiz
            </span>
            <p className="font-headline text-lg font-semibold text-light-on-surface">
              Ready to generate your question bank
            </p>
            <p className="text-sm max-w-md">
              Select the number of questions and difficulty above, then click Generate to build a
              resume- and JD-specific prep set.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
