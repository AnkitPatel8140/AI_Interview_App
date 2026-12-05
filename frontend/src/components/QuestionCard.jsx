import { useState } from 'react';

export default function QuestionCard({ index, item }) {
  const [expanded, setExpanded] = useState(false);

  const badgePalette =
    item.difficulty?.toUpperCase() === 'HARD'
      ? 'bg-light-surface-variant text-light-primary'
      : item.difficulty?.toUpperCase() === 'EASY'
      ? 'bg-light-tertiary/15 text-light-tertiary'
      : 'bg-light-surface-container text-light-on-surface-variant';

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary font-mono text-xs font-bold inline-flex items-center justify-center tabular-nums">
            {index + 1}
          </span>
          <span className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-xs font-semibold">
            {item.category || 'GENERAL'}
          </span>
        </div>

        {item.difficulty && (
          <span className={`px-3 py-1 rounded-full font-label text-xs font-semibold ${badgePalette}`}>
            {item.difficulty}
          </span>
        )}
      </div>

      <p className="font-headline text-lg font-semibold text-light-on-surface leading-snug">
        {item.question}
      </p>

      {item.expectedAnswerHint && (
        <div className="border-t border-light-outline-variant/40 pt-gutter-sm">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 text-sm font-label font-semibold text-light-secondary hover:underline"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {expanded ? 'expand_less' : 'expand_more'}
            </span>
            <span>{expanded ? 'Hide sample answer / what interviewers look for' : 'Show sample answer / what interviewers look for'}</span>
          </button>

          {expanded && (
            <div className="mt-gutter-sm p-gutter-md rounded-md bg-light-surface-container-low/70 border border-light-outline-variant/40 text-sm text-light-on-surface-variant leading-relaxed">
              {item.expectedAnswerHint}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
