export default function ChatBubble({ role, content, questionIndex, createdAt }) {
  const isAi = role === 'AI';
  const timeLabel = createdAt
    ? new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className={`flex flex-col gap-1 ${isAi ? 'items-start' : 'items-end'}`}>
      <div className="flex items-center gap-2 text-xs text-light-on-surface-variant font-label">
        <span className="font-semibold text-light-on-surface">
          {isAi ? 'Alex · AI Interviewer' : 'You'}
        </span>
        {questionIndex != null && (
          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-light-surface-container">
            Q{questionIndex}
          </span>
        )}
        {timeLabel && <span className="font-mono text-[11px]">{timeLabel}</span>}
      </div>

      <div
        className={`max-w-[90%] rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
          isAi
            ? 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/50'
            : 'bg-light-primary text-light-on-primary'
        }`}
      >
        {content}
      </div>
    </div>
  );
}
