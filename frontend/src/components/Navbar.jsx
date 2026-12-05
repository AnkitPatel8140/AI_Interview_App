import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold transition-colors duration-state-change'
      : 'px-gutter-md py-2 rounded-full text-light-on-surface-variant font-label text-sm font-semibold transition-colors duration-state-change hover:bg-light-surface-container-low hover:text-light-on-surface';

  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant/50 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
        <Link to="/" className="inline-flex items-center gap-gutter-sm shrink-0">
          <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              graphic_eq
            </span>
          </span>
          <span className="font-headline text-xl font-semibold text-light-on-surface">
            InterviewLab
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-xs">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/upload" className={navLinkClass}>
            Upload
          </NavLink>
          <NavLink to="/questions" className={navLinkClass}>
            Questions
          </NavLink>
          <NavLink to="/interview" className={navLinkClass}>
            AI Interview
          </NavLink>
          <NavLink to="/history" className={navLinkClass}>
            History
          </NavLink>
        </nav>

        <div className="flex items-center gap-gutter-md shrink-0">
          <div className="hidden sm:flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded-full bg-light-surface-container text-light-on-surface font-label text-xs font-semibold inline-flex items-center justify-center">
              {initials}
            </span>
            <span className="font-label text-sm font-semibold text-light-on-surface">
              {user?.name}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant text-light-on-surface-variant font-label text-xs font-semibold hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              logout
            </span>
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-1 px-gutter-md pb-2.5 overflow-x-auto"
      >
        <NavLink to="/" end className={navLinkClass}>
          Home
        </NavLink>
        <NavLink to="/upload" className={navLinkClass}>
          Upload
        </NavLink>
        <NavLink to="/questions" className={navLinkClass}>
          Questions
        </NavLink>
        <NavLink to="/interview" className={navLinkClass}>
          AI Interview
        </NavLink>
        <NavLink to="/history" className={navLinkClass}>
          History
        </NavLink>
      </nav>
    </header>
  );
}
