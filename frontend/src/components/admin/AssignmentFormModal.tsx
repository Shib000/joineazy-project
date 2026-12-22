import { FormEvent, useEffect, useState } from 'react';
import { User as UserIcon, Users, X } from 'lucide-react';
import { Assignment, SubmissionType } from '../../types';
import { getNowDateTimeLocal } from '../../utils/dateUtils';

export interface AssignmentFormValues {
  title: string;
  description: string;
  deadline: string;
  oneDriveLink: string;
  submissionType: SubmissionType;
}

interface AssignmentFormModalProps {
  isOpen: boolean;
  editingAssignment: Assignment | null;
  onSave: (values: AssignmentFormValues) => void;
  onClose: () => void;
}

export function AssignmentFormModal({
  isOpen,
  editingAssignment,
  onSave,
  onClose,
}: AssignmentFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState(getNowDateTimeLocal());
  const [oneDriveLink, setOneDriveLink] = useState('');
  const [submissionType, setSubmissionType] = useState<SubmissionType>('individual');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingAssignment) {
      setTitle(editingAssignment.title);
      setDescription(editingAssignment.description);
      setDeadline(editingAssignment.deadline);
      setOneDriveLink(editingAssignment.oneDriveLink);
      setSubmissionType(editingAssignment.submissionType);
    } else {
      setTitle('');
      setDescription('');
      setDeadline(getNowDateTimeLocal());
      setOneDriveLink('https://onedrive.live.com/?id=');
      setSubmissionType('individual');
    }
    setFormError(null);
  }, [isOpen, editingAssignment]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const trimmedLink = oneDriveLink.trim();

    if (!trimmedTitle) {
      setFormError('Please enter an assignment title.');
      return;
    }
    if (!trimmedDesc) {
      setFormError('Please enter an assignment description.');
      return;
    }
    if (!deadline) {
      setFormError('Please select a deadline date and time.');
      return;
    }
    try {
      const parsed = new URL(trimmedLink);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Invalid URL protocol');
      }
    } catch {
      setFormError('Please enter a valid http/https OneDrive link.');
      return;
    }

    onSave({
      title: trimmedTitle,
      description: trimmedDesc,
      deadline,
      oneDriveLink: trimmedLink,
      submissionType,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-form-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="assignment-form-title"
            className="text-lg font-semibold text-slate-900 dark:text-white"
          >
            {editingAssignment ? 'Edit Assignment' : 'Create Assignment'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="asg-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Title
            </label>
            <input
              id="asg-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Collaborative Design System Sprint"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="asg-desc"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Description
            </label>
            <textarea
              id="asg-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe deliverables and OneDrive submission instructions..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="asg-deadline"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Deadline (Date &amp; Time)
              </label>
              <input
                id="asg-deadline"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="asg-onedrive"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                OneDrive Link
              </label>
              <input
                id="asg-onedrive"
                type="url"
                value={oneDriveLink}
                onChange={(e) => setOneDriveLink(e.target.value)}
                placeholder="https://onedrive.live.com/..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Submission Type
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSubmissionType('individual')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                  submissionType === 'individual'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <UserIcon className="h-4 w-4" />
                Individual
              </button>
              <button
                type="button"
                onClick={() => setSubmissionType('group')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                  submissionType === 'group'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Users className="h-4 w-4" />
                Group
              </button>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              {editingAssignment ? 'Save Changes' : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
