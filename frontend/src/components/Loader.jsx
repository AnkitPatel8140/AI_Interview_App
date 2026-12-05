export default function Loader({ label = 'Loading...', fullScreen = false }) {
  const wrapperClass = fullScreen
    ? 'min-h-screen flex flex-col items-center justify-center gap-3 bg-light-surface text-light-on-surface'
    : 'flex flex-col items-center justify-center gap-3 py-12 text-light-on-surface';

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <div className="w-9 h-9 rounded-full border-2 border-light-outline-variant border-t-light-primary animate-spin" />
      <p className="font-label text-sm text-light-on-surface-variant">{label}</p>
    </div>
  );
}
