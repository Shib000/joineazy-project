import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, ShieldAlert, X } from 'lucide-react';
import { Assignment } from '../../types';

interface TwoStepSubmitModalProps {
  assignment: Assignment | null;
  groupName?: string;
  onConfirm: (assignmentId: string) => void;
  onClose: () => void;
}

export function TwoStepSubmitModal({
  assignment,
  groupName,
  onConfirm,
  onClose,
}: TwoStepSubmitModalProps) {
  const [step, setStep] = useState<1 | 2>(1);

  useEffect(() => {
    if (assignment) {
      setStep(1);
    }
  }, [assignment]);

  useEffect(() => {
    if (!assignment) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [assignment, onClose]);

  if (!assignment) return null;

  const isGroup = assignment.submissionType === 'group';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            Step {step} of 2 {isGroup && groupName ? `• ${groupName}` : ''}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission dialog"
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === 1 ? (
          <div className="mt-4">
            <h3
              id="submit-modal-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Confirm OneDrive Upload
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Before acknowledging{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {assignment.title}
              </span>
              {isGroup && groupName ? ` on behalf of ${groupName}` : ''}, please confirm that your files are uploaded to the OneDrive link.
            </p>

            <a
              href={assignment.oneDriveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Open OneDrive Submission Folder
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Not Yet
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                Yes, I have submitted
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <h3
                id="submit-modal-title"
                className="text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                Final Confirmation
              </h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {isGroup
                ? `As the group leader of ${groupName ?? 'your group'}, confirming will mark this assignment as submitted for all group members.`
                : `Are you sure you want to finalize your submission for "${assignment.title}"? Your acknowledgement timestamp will be recorded.`}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={() => onConfirm(assignment.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm &amp; Submit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
