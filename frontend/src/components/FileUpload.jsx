import { useRef, useState } from 'react';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export default function FileUpload({
  label = 'Upload File',
  accept = '.pdf,.docx',
  allowedExtensions = ['pdf', 'docx'],
  file,
  onFileSelect,
  error,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState('');

  const validateAndEmit = (candidateFile) => {
    if (!candidateFile) return;
    const ext = candidateFile.name.split('.').pop()?.toLowerCase() || '';
    if (!allowedExtensions.includes(ext)) {
      setLocalError(`Unsupported format. Allowed: ${allowedExtensions.join(', ').toUpperCase()}`);
      return;
    }
    if (candidateFile.size > MAX_BYTES) {
      setLocalError('File exceeds the 5 MB limit.');
      return;
    }
    setLocalError('');
    onFileSelect(candidateFile);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    validateAndEmit(dropped);
  };

  const displayError = error || localError;

  return (
    <div className="flex flex-col gap-gutter-xs">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`cursor-pointer rounded-md border border-dashed p-gutter-md transition-colors duration-state-change flex items-center justify-between gap-gutter-md ${
          dragging
            ? 'border-light-primary bg-light-surface-variant/30'
            : 'border-light-outline-variant bg-light-surface-container-low/60 hover:bg-light-surface-container-low'
        }`}
      >
        <div className="flex items-center gap-gutter-sm min-w-0">
          <span
            className="material-symbols-outlined text-[24px] text-light-primary shrink-0"
            aria-hidden="true"
          >
            {file ? 'picture_as_pdf' : 'cloud_upload'}
          </span>
          <div className="min-w-0">
            <p className="font-body text-sm font-semibold text-light-on-surface truncate">
              {file ? file.name : label}
            </p>
            <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
              {file
                ? `${Math.max(1, Math.round(file.size / 1024))} KB · Ready`
                : `Drag & drop or click (${allowedExtensions.join(', ').toUpperCase()}, max 5 MB)`}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs font-semibold shrink-0">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            upload_file
          </span>
          <span>{file ? 'Replace' : 'Browse'}</span>
        </span>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => validateAndEmit(e.target.files?.[0])}
        />
      </div>

      {displayError && (
        <p className="text-xs font-medium text-light-error flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            error
          </span>
          <span>{displayError}</span>
        </p>
      )}
    </div>
  );
}
