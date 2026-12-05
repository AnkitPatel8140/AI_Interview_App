import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import FileUpload from '../components/FileUpload';
import apiClient, { extractErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function UploadPage() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jdMode, setJdMode] = useState('paste'); // 'paste' | 'file'
  const [jdTitle, setJdTitle] = useState('');
  const [jdText, setJdText] = useState('');
  const [jdFile, setJdFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadedDocs, setUploadedDocs] = useState(() => {
    try {
      const saved = localStorage.getItem('interviewlab_active_docs');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!resumeFile) {
      setError('Please upload your resume (PDF or DOCX, max 5 MB).');
      return;
    }
    if (jdMode === 'paste' && !jdText.trim()) {
      setError('Please paste the job description text or switch to file upload.');
      return;
    }
    if (jdMode === 'file' && !jdFile) {
      setError('Please select a job description file.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', resumeFile);
    if (jdTitle.trim()) {
      formData.append('jdTitle', jdTitle.trim());
    }
    if (jdMode === 'file' && jdFile) {
      formData.append('jdFile', jdFile);
    } else {
      formData.append('jobDescription', jdText.trim());
    }

    setUploading(true);
    try {
      const { data } = await apiClient.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadedDocs(data);
      localStorage.setItem('interviewlab_active_docs', JSON.stringify(data));
      addToast('Resume and Job Description uploaded successfully!', 'success');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to upload documents.');
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const ready = Boolean(uploadedDocs?.resumeId && uploadedDocs?.jdId);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant/40">
          <div>
            <h1 className="font-headline text-3xl font-bold text-light-on-surface">
              1. Add your resume and job description
            </h1>
            <p className="text-sm text-light-on-surface-variant mt-1">
              Both documents are parsed securely and used to tailor your questions and AI interview.
            </p>
          </div>
          {ready && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-xs font-semibold self-start">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                check_circle
              </span>
              <span>2 of 2 Inputs Ready</span>
            </span>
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
            {/* Resume Card */}
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col justify-between gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">description</span>
                  </span>
                  <div>
                    <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                      Your Resume
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      PDF or DOCX up to 5 MB
                    </p>
                  </div>
                </div>
                {resumeFile && (
                  <span className="px-2.5 py-1 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-xs font-semibold">
                    Selected
                  </span>
                )}
              </header>

              <FileUpload
                label="Drop your resume here"
                accept=".pdf,.docx"
                allowedExtensions={['pdf', 'docx']}
                file={resumeFile}
                onFileSelect={setResumeFile}
              />
            </article>

            {/* Job Description Card */}
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col gap-gutter-md">
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-secondary inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">work_outline</span>
                  </span>
                  <div>
                    <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                      Job Description
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Paste text or upload a file
                    </p>
                  </div>
                </div>

                <div className="inline-flex p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/50">
                  <button
                    type="button"
                    onClick={() => setJdMode('paste')}
                    className={`px-3 py-1 rounded-full text-xs font-label font-semibold ${
                      jdMode === 'paste'
                        ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    Paste Text
                  </button>
                  <button
                    type="button"
                    onClick={() => setJdMode('file')}
                    className={`px-3 py-1 rounded-full text-xs font-label font-semibold ${
                      jdMode === 'file'
                        ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    Upload File
                  </button>
                </div>
              </header>

              <input
                type="text"
                value={jdTitle}
                onChange={(e) => setJdTitle(e.target.value)}
                placeholder="Role title (optional, e.g. Senior Backend Engineer)"
                className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none"
              />

              {jdMode === 'paste' ? (
                <textarea
                  rows={5}
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste the full job description, responsibilities, and required skills..."
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md text-sm text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none"
                />
              ) : (
                <FileUpload
                  label="Drop job description file"
                  accept=".pdf,.docx,.txt"
                  allowedExtensions={['pdf', 'docx', 'txt']}
                  file={jdFile}
                  onFileSelect={setJdFile}
                />
              )}
            </article>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            {ready ? (
              <p className="text-sm text-light-tertiary font-medium flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">verified</span>
                <span>
                  Active pair: <strong>{uploadedDocs.resumeFileName}</strong> &amp;{' '}
                  <strong>{uploadedDocs.jdTitle}</strong>
                </span>
              </p>
            ) : (
              <p className="text-sm text-light-on-surface-variant">
                Upload both documents to unlock AI Interview and Question Generator.
              </p>
            )}

            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]">
                {uploading ? 'hourglass_top' : 'cloud_done'}
              </span>
              <span>{uploading ? 'Extracting & Saving...' : 'Upload & Continue'}</span>
            </button>
          </div>
        </form>

        {/* Step 2: Action Cards (disabled until upload succeeds) */}
        <section className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant/40">
          <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
            2. Choose your practice mode
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-2">
                <span className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">smart_toy</span>
                </span>
                <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                  Start AI Interview
                </h3>
                <p className="text-sm text-light-on-surface-variant">
                  Converse with Alex, our AI interviewer, via text or voice. Receive adaptive
                  follow-ups and a full scorecard at the end.
                </p>
              </div>
              <button
                type="button"
                disabled={!ready}
                onClick={() => navigate('/interview')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change"
              >
                <span>Start AI Interview</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(26,28,28,0.06)] flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-2">
                <span className="w-10 h-10 rounded-full bg-light-secondary text-light-on-secondary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                </span>
                <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                  Generate Questions
                </h3>
                <p className="text-sm text-light-on-surface-variant">
                  Create 5 to 20 tailored technical, project-based, and behavioral questions with
                  collapsible interviewer hints.
                </p>
              </div>
              <button
                type="button"
                disabled={!ready}
                onClick={() => navigate('/questions')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-secondary text-light-on-secondary font-label text-sm font-semibold hover:bg-light-secondary-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change"
              >
                <span>Generate Questions</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
