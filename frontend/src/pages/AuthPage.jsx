import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../api/client';

export default function AuthPage({ defaultMode = 'login' }) {
  const [mode, setMode] = useState(defaultMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const { login, signup, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMode(location.pathname === '/signup' ? 'signup' : defaultMode);
  }, [location.pathname, defaultMode]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const isSignup = mode === 'signup';

  const switchMode = (nextMode) => {
    setFormError('');
    setMode(nextMode);
    navigate(nextMode === 'signup' ? '/signup' : '/login', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (isSignup) {
      if (name.trim().length < 2) {
        setFormError('Full name must be at least 2 characters.');
        return;
      }
      if (password.length < 6) {
        setFormError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        await signup(name.trim(), email.trim(), password);
        addToast('Account created! Welcome to InterviewLab.', 'success');
      } else {
        await login(email.trim(), password);
        addToast('Signed in successfully.', 'success');
      }
      const redirectTo = location.state?.from?.pathname || '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Authentication failed');
      setFormError(msg);
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-gutter-md md:px-page-margin py-gutter-xl bg-light-surface">
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <div className="inline-flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              graphic_eq
            </span>
          </span>
          <span className="font-headline text-xl font-semibold text-light-on-surface">
            InterviewLab
          </span>
        </div>
        <span className="font-label text-xs font-semibold text-light-on-surface-variant">
          AI Interview Studio
        </span>
      </header>

      <main className="max-w-md w-full mx-auto my-auto py-gutter-xl">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-xl shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-2xl font-semibold text-light-on-surface">
              {isSignup ? 'Create your account' : 'Sign in to InterviewLab'}
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant">
              {isSignup
                ? 'Save your resume, target roles, and voice interview feedback.'
                : 'Access your saved resumes, role briefs, and mock interview sessions.'}
            </p>
          </div>

          <div
            className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/50"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => switchMode('login')}
              className={`py-2 px-gutter-md rounded-full font-label text-sm font-semibold transition-colors duration-state-change ${
                !isSignup
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              onClick={() => switchMode('signup')}
              className={`py-2 px-gutter-md rounded-full font-label text-sm font-semibold transition-colors duration-state-change ${
                isSignup
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Sign up
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-md bg-light-error-container text-light-on-error-container px-gutter-md py-2.5 text-sm font-medium flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                error
              </span>
              <span>{formError}</span>
            </div>
          )}

          <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit}>
            {isSignup && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-xs font-semibold text-light-on-surface">
                  Full name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rostova"
                  required
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-xs font-semibold text-light-on-surface">
                Email address
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                >
                  mail
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-gutter-md py-2.5 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-xs font-semibold text-light-on-surface">
                Password
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                >
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-10 py-2.5 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            {isSignup && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-xs font-semibold text-light-on-surface">
                  Confirm password
                </span>
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                  >
                    lock_reset
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    required
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-gutter-md py-2.5 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-body text-sm font-semibold transition-colors duration-state-change hover:bg-light-primary-container disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Please wait...'
                  : isSignup
                  ? 'Create Account'
                  : 'Sign In to InterviewLab'}
              </span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </form>
        </article>
      </main>

      <footer className="max-w-6xl w-full mx-auto flex items-center justify-between text-light-on-surface-variant text-xs">
        <span>InterviewLab · Role-specific interview rehearsal</span>
        <span className="font-mono">JWT-secured session</span>
      </footer>
    </div>
  );
}
