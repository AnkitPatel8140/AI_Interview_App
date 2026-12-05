import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ChatBubble from '../components/ChatBubble';
import Loader from '../components/Loader';
import apiClient, { extractErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function AiInterviewPage() {
  const [activeDocs] = useState(() => {
    try {
      const saved = localStorage.getItem('interviewlab_active_docs');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [totalQuestions, setTotalQuestions] = useState(8);
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [answerText, setAnswerText] = useState('');
  const [loading, setLoading] = useState(false);
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState('');

  // Voice & Timer
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [listening, setListening] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  const recognitionRef = useRef(null);
  const transcriptEndRef = useRef(null);
  const { addToast } = useToast();

  // Per-question timer
  useEffect(() => {
    if (!sessionId || feedback) return;
    setSecondsElapsed(0);
    const id = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [sessionId, currentIdx, feedback]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speak = (text) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const toggleMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addToast('Speech recognition is not supported in this browser.', 'error');
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          transcript += event.results[i][0].transcript + ' ';
        }
      }
      if (transcript.trim()) {
        setAnswerText((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
      }
    };

    recognition.onerror = () => {
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const startInterview = async () => {
    if (!activeDocs?.resumeId || !activeDocs?.jdId) {
      addToast('Please upload your resume and job description first.', 'error');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { data } = await apiClient.post('/interview/start', {
        resumeId: activeDocs.resumeId,
        jdId: activeDocs.jdId,
        totalQuestions,
      });
      setSessionId(data.sessionId);
      setCurrentIdx(data.currentQuestionIndex);
      setCompleted(data.completed);
      setMessages([data.aiMessage]);
      setFeedback(null);
      speak(data.aiMessage.content);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to start interview.');
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async (e) => {
    e?.preventDefault();
    if (!answerText.trim() || !sessionId || loading) return;

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }

    const userMsg = {
      id: `local-${Date.now()}`,
      role: 'USER',
      content: answerText.trim(),
      questionIndex: currentIdx,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    const outgoing = answerText.trim();
    setAnswerText('');
    setLoading(true);
    setError('');

    try {
      const { data } = await apiClient.post(`/interview/${sessionId}/answer`, {
        answer: outgoing,
      });
      setCurrentIdx(data.currentQuestionIndex);
      setCompleted(data.completed);
      setMessages((prev) => [...prev, data.aiMessage]);
      speak(data.aiMessage.content);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to submit answer.');
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const endInterview = async () => {
    if (!sessionId) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setEnding(true);
    setError('');
    try {
      const { data } = await apiClient.post(`/interview/${sessionId}/end`);
      setFeedback(data.feedback);
      setCompleted(true);
      addToast('Interview completed! Feedback report ready.', 'success');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to generate feedback report.');
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setEnding(false);
    }
  };

  const latestAiMessage = [...messages].reverse().find((m) => m.role === 'AI');

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
        {/* Top Status Bar */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <div className="flex items-center gap-gutter-sm mb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-xs font-semibold">
                <span className="material-symbols-outlined text-[14px]">mic</span>
                <span>{sessionId ? (feedback ? 'Completed' : 'Live Session') : 'Setup'}</span>
              </span>
              {sessionId && (
                <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                  Question {currentIdx} of {totalQuestions}
                </span>
              )}
            </div>
            <h1 className="font-headline text-2xl font-bold text-light-on-surface">
              {activeDocs?.jdTitle || 'AI Mock Interview Studio'}
            </h1>
          </div>

          {sessionId && !feedback && (
            <div className="flex items-center gap-gutter-sm">
              <span className="px-gutter-md py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 font-mono text-sm text-light-on-surface tabular-nums">
                {formatTimer(secondsElapsed)}
              </span>
              <button
                type="button"
                onClick={() => setTtsEnabled((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-xs font-label font-semibold hover:bg-light-surface-container-low"
                title="Toggle AI voice playback"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {ttsEnabled ? 'volume_up' : 'volume_off'}
                </span>
                <span>{ttsEnabled ? 'Voice On' : 'Voice Off'}</span>
              </button>
              <button
                type="button"
                disabled={ending}
                onClick={endInterview}
                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[18px]">call_end</span>
                <span>{ending ? 'Scoring...' : 'End Interview'}</span>
              </button>
            </div>
          )}
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-light-error-container text-light-on-error-container px-gutter-md py-3 text-sm font-medium flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* Pre-session Setup */}
        {!sessionId && !loading && (
          <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-xl shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col gap-gutter-lg max-w-2xl">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">smart_toy</span>
              </span>
              <div>
                <h2 className="font-headline text-xl font-semibold text-light-on-surface">
                  Meet Alex, your AI Interviewer
                </h2>
                <p className="text-sm text-light-on-surface-variant">
                  One question at a time, adaptive follow-ups, and a scored debrief.
                </p>
              </div>
            </div>

            {!activeDocs ? (
              <div className="rounded-md bg-light-error-container text-light-on-error-container p-gutter-md text-sm">
                No active resume and job description found.{' '}
                <Link to="/upload" className="underline font-semibold">
                  Upload your documents
                </Link>{' '}
                to start.
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                    Interview length (questions)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[5, 8, 10, 12].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setTotalQuestions(n)}
                        className={`px-4 py-2 rounded-full font-mono text-xs font-semibold ${
                          totalQuestions === n
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant'
                        }`}
                      >
                        {n} questions
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startInterview}
                  className="self-start inline-flex items-center gap-2 px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container"
                >
                  <span>Begin Mock Interview</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </>
            )}
          </article>
        )}

        {loading && !sessionId && <Loader label="Initializing Alex and reading your resume..." />}
        {ending && <Loader label="Evaluating your answers and building feedback report..." />}

        {/* Active Two-Column Studio */}
        {sessionId && !feedback && !ending && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            {/* Left Stage: AI Bot & Input */}
            <article className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-xl shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col justify-between gap-gutter-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]">smart_toy</span>
                  </span>
                  <div>
                    <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                      Alex · AI Interviewer
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      {loading
                        ? 'Thinking of the next question...'
                        : listening
                        ? 'Listening to your microphone...'
                        : 'Ready for your response'}
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-light-surface-container-low font-mono text-xs text-light-on-surface-variant">
                  Q{currentIdx}/{totalQuestions}
                </span>
              </div>

              {/* Current AI Prompt */}
              <div className="rounded-lg bg-light-surface-container-low/60 border border-light-outline-variant/40 p-gutter-lg flex flex-col items-center text-center gap-4">
                <div className="flex items-center justify-center gap-1.5 h-10" aria-hidden="true">
                  {[4, 8, 11, 7, 10, 6, 9, 5].map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${h * 3}px` }}
                      className={`w-1.5 rounded-full bg-light-primary ${
                        listening || loading ? 'animate-pulse' : 'opacity-70'
                      }`}
                    />
                  ))}
                </div>
                <p className="font-headline text-lg md:text-xl font-semibold text-light-on-surface leading-snug">
                  {latestAiMessage?.content}
                </p>
              </div>

              {/* Answer Input + Voice */}
              <form onSubmit={submitAnswer} className="flex flex-col gap-gutter-md">
                <textarea
                  rows={4}
                  value={answerText}
                  disabled={loading || completed}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Type your answer here or use the microphone button..."
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md text-sm text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <button
                    type="button"
                    onClick={toggleMic}
                    disabled={loading || completed}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-label text-xs font-semibold transition-colors duration-state-change ${
                      listening
                        ? 'bg-light-error text-light-on-error'
                        : 'bg-light-tertiary text-light-on-tertiary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {listening ? 'mic_off' : 'mic'}
                    </span>
                    <span>{listening ? 'Stop Mic' : 'Speak Answer'}</span>
                  </button>

                  {completed ? (
                    <button
                      type="button"
                      onClick={endInterview}
                      className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container"
                    >
                      <span>View Feedback Report</span>
                      <span className="material-symbols-outlined text-[18px]">analytics</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={loading || !answerText.trim()}
                      className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container disabled:opacity-50"
                    >
                      <span>{loading ? 'Sending...' : 'Submit Answer'}</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  )}
                </div>
              </form>
            </article>

            {/* Right Column: Live Transcript */}
            <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col gap-gutter-md max-h-[620px]">
              <div className="flex items-center justify-between border-b border-light-outline-variant/40 pb-2">
                <h2 className="font-headline text-base font-semibold text-light-on-surface">
                  Live Transcript
                </h2>
                <span className="font-mono text-xs text-light-on-surface-variant">
                  {messages.length} turns
                </span>
              </div>

              <div className="flex-1 overflow-y-auto flex flex-col gap-gutter-md pr-1">
                {messages.map((m) => (
                  <ChatBubble
                    key={m.id}
                    role={m.role}
                    content={m.content}
                    questionIndex={m.questionIndex}
                    createdAt={m.createdAt}
                  />
                ))}
                <div ref={transcriptEndRef} />
              </div>
            </aside>
          </div>
        )}

        {/* Feedback Report */}
        {feedback && (
          <section className="flex flex-col gap-gutter-lg">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-xl shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
              <div>
                <span className="font-mono text-xs uppercase text-light-tertiary font-bold">
                  Interview Debrief
                </span>
                <h2 className="font-headline text-2xl font-bold text-light-on-surface mt-1">
                  Overall Performance Report
                </h2>
                <p className="text-sm text-light-on-surface-variant mt-1">
                  Evaluated against your resume and target job description.
                </p>
              </div>
              <div className="flex items-center gap-3 px-6 py-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant/50">
                <span className="font-display text-4xl font-bold text-light-primary tabular-nums">
                  {feedback.overallScore?.toFixed(1)}
                </span>
                <span className="font-mono text-sm text-light-on-surface-variant">/ 10</span>
              </div>
            </article>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg">
                <h3 className="font-headline text-lg font-semibold text-light-tertiary mb-3">
                  Strengths
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-light-on-surface">
                  {(feedback.strengths || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg">
                <h3 className="font-headline text-lg font-semibold text-light-primary mb-3">
                  Areas to Improve
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-light-on-surface">
                  {(feedback.weaknesses || []).map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </article>
            </div>

            {feedback.perQuestion?.length > 0 && (
              <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg flex flex-col gap-4">
                <h3 className="font-headline text-lg font-semibold text-light-on-surface">
                  Per-Question Feedback
                </h3>
                <div className="flex flex-col gap-3">
                  {feedback.perQuestion.map((pq, idx) => (
                    <div
                      key={idx}
                      className="rounded-md bg-light-surface-container-low/70 border border-light-outline-variant/40 p-gutter-md flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-headline text-sm font-semibold text-light-on-surface">
                          Q{idx + 1}: {pq.question}
                        </p>
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant">
                          {pq.score}/10
                        </span>
                      </div>
                      <p className="text-xs text-light-on-surface-variant">
                        <strong>Summary:</strong> {pq.answerSummary}
                      </p>
                      <p className="text-sm text-light-on-surface">{pq.feedback}</p>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {feedback.improvementTips?.length > 0 && (
              <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg">
                <h3 className="font-headline text-lg font-semibold text-light-secondary mb-3">
                  Actionable Improvement Tips
                </h3>
                <ul className="list-decimal pl-5 space-y-2 text-sm text-light-on-surface">
                  {feedback.improvementTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </article>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setSessionId(null);
                  setMessages([]);
                  setFeedback(null);
                  setCompleted(false);
                }}
                className="px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container"
              >
                Start Another Interview
              </button>
              <Link
                to="/history"
                className="px-gutter-lg py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-sm font-semibold hover:bg-light-surface-container-low"
              >
                View History
              </Link>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
