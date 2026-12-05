import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';
import QuestionCard from '../components/QuestionCard';
import apiClient, { extractErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function HistoryPage() {
  const [interviews, setInterviews] = useState([]);
  const [questionSets, setQuestionSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSet, setSelectedSet] = useState(null);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    Promise.all([apiClient.get('/interview/history'), apiClient.get('/questions/history')])
      .then(([intRes, qRes]) => {
        setInterviews(intRes.data || []);
        setQuestionSets(qRes.data || []);
      })
      .catch((err) => {
        addToast(extractErrorMessage(err, 'Failed to load history'), 'error');
      })
      .finally(() => setLoading(false));
  }, [addToast]);

  const inspectInterview = async (id) => {
    try {
      const { data } = await apiClient.get(`/interview/${id}`);
      setSelectedInterview(data);
      setSelectedSet(null);
    } catch (err) {
      addToast(extractErrorMessage(err, 'Failed to load interview details'), 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
        <div>
          <h1 className="font-headline text-3xl font-bold text-light-on-surface">
            Practice History
          </h1>
          <p className="text-sm text-light-on-surface-variant mt-1">
            Review your past AI mock interviews and generated question banks.
          </p>
        </div>

        {loading ? (
          <Loader label="Loading your practice history..." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            {/* Past Interviews */}
            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                Mock Interviews ({interviews.length})
              </h2>
              {interviews.length === 0 ? (
                <div className="rounded-lg border border-dashed border-light-outline-variant p-8 text-center text-sm text-light-on-surface-variant">
                  No mock interviews completed yet.
                </div>
              ) : (
                interviews.map((s) => (
                  <article
                    key={s.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-md flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-headline text-base font-semibold text-light-on-surface truncate">
                        {s.jdTitle || 'Interview Session'}
                      </p>
                      <p className="font-mono text-xs text-light-on-surface-variant">
                        {s.resumeFileName} · {s.status}{' '}
                        {s.overallScore != null ? `· Score ${s.overallScore}/10` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => inspectInterview(s.id)}
                      className="px-3.5 py-1.5 rounded-full border border-light-outline-variant text-xs font-label font-semibold hover:bg-light-surface-container-low shrink-0"
                    >
                      Inspect
                    </button>
                  </article>
                ))
              )}
            </section>

            {/* Past Question Sets */}
            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                Question Sets ({questionSets.length})
              </h2>
              {questionSets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-light-outline-variant p-8 text-center text-sm text-light-on-surface-variant">
                  No question sets generated yet.
                </div>
              ) : (
                questionSets.map((qs) => (
                  <article
                    key={qs.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-md flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-headline text-base font-semibold text-light-on-surface truncate">
                        {qs.jdTitle || 'Question Set'}
                      </p>
                      <p className="font-mono text-xs text-light-on-surface-variant">
                        {qs.count} questions · {qs.difficulty} · {qs.resumeFileName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSet(qs);
                        setSelectedInterview(null);
                      }}
                      className="px-3.5 py-1.5 rounded-full border border-light-outline-variant text-xs font-label font-semibold hover:bg-light-surface-container-low shrink-0"
                    >
                      View
                    </button>
                  </article>
                ))
              )}
            </section>
          </div>
        )}

        {selectedSet && (
          <section className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant/40">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold">
                {selectedSet.jdTitle} ({selectedSet.difficulty})
              </h2>
              <button
                type="button"
                onClick={() => setSelectedSet(null)}
                className="text-xs font-label font-semibold text-light-secondary hover:underline"
              >
                Close
              </button>
            </div>
            {selectedSet.questions.map((q, idx) => (
              <QuestionCard key={idx} index={idx} item={q} />
            ))}
          </section>
        )}

        {selectedInterview && (
          <section className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant/40">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold">
                Session: {selectedInterview.jdTitle}{' '}
                {selectedInterview.overallScore != null &&
                  `(${selectedInterview.overallScore}/10)`}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedInterview(null)}
                className="text-xs font-label font-semibold text-light-secondary hover:underline"
              >
                Close
              </button>
            </div>
            {selectedInterview.feedback && (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-headline text-sm font-semibold text-light-tertiary mb-2">
                    Strengths
                  </h3>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    {selectedInterview.feedback.strengths?.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-headline text-sm font-semibold text-light-primary mb-2">
                    Weaknesses
                  </h3>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    {selectedInterview.feedback.weaknesses?.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
