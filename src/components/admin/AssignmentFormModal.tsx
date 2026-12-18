import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Assignment, TargetAudience, User } from '../../types';
import { getTodayISO } from '../../utils/dateUtils';

export interface AssignmentFormValues {
  title: string;
  description: string;
  dueDate: string;
  driveLink: string;
  targetAudience: TargetAudience;
  assignedStudentIds: string[];
}

interface AssignmentFormModalProps {
  isOpen: boolean;
  editingAssignment: Assignment | null;
  students: User[];
  onSave: (values: AssignmentFormValues) => void;
  onClose: () => void;
}

export function AssignmentFormModal({
  isOpen,
  editingAssignment,
  students,
  onSave,
  onClose,
}: AssignmentFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [driveLink, setDriveLink] = useState('');
  const [targetAudience, setTargetAudience] = useState<TargetAudience>('all');
  const [assignedStudentIds, setAssignedStudentIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingAssignment) {
      setTitle(editingAssignment.title);
      setDescription(editingAssignment.description);
      setDueDate(editingAssignment.dueDate);
      setDriveLink(editingAssignment.driveLink);
      setTargetAudience(editingAssignment.targetAudience);
      setAssignedStudentIds(editingAssignment.assignedStudentIds);
    } else {
      setTitle('');
      setDescription('');
      setDueDate(getTodayISO());
      setDriveLink('https://drive.google.com/drive/folders/');
      setTargetAudience('all');
      setAssignedStudentIds([]);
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

  const toggleStudent = (studentId: string) => {
    setAssignedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const trimmedLink = driveLink.trim();

    if (!trimmedTitle) {
      setFormError('Please enter an assignment title.');
      return;
    }
    if (!trimmedDesc) {
      setFormError('Please enter an assignment description.');
      return;
    }
    if (!dueDate) {
      setFormError('Please select a due date.');
      return;
    }
    try {
      const parsed = new URL(trimmedLink);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Invalid protocol');
      }
    } catch {
      setFormError('Please enter a valid http/https Drive link URL.');
      return;
    }
    if (targetAudience === 'selected' && assignedStudentIds.length === 0) {
      setFormError('Please select at least one student or switch to "All Students".');
      return;
    }

    onSave({
      title: trimmedTitle,
      description: trimmedDesc,
      dueDate,
      driveLink: trimmedLink,
      targetAudience,
      assignedStudentIds: targetAudience === 'all' ? [] : assignedStudentIds,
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
            {editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}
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
              placeholder="e.g. React State Management Lab"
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
              placeholder="Describe deliverables and submission instructions..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="asg-due"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Due Date
              </label>
              <input
                id="asg-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="asg-drive"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                External Drive Link
              </label>
              <input
                id="asg-drive"
                type="url"
                value={driveLink}
                onChange={(e) => setDriveLink(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Assign To
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTargetAudience('all')}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  targetAudience === 'all'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                All Students ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setTargetAudience('selected')}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  targetAudience === 'selected'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                Selected Students
              </button>
            </div>

            {targetAudience === 'selected' && (
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {assignedStudentIds.length} of {students.length} selected
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAssignedStudentIds(students.map((s) => s.id))}
                      className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssignedStudentIds([])}
                      className="font-semibold text-slate-500 hover:underline dark:text-slate-400"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {students.map((student) => (
                    <label
                      key={student.id}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-white dark:hover:bg-slate-800"
                    >
                      <input
                        type="checkbox"
                        checked={assignedStudentIds.includes(student.id)}
                        onChange={() => toggleStudent(student.id)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {student.name}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        ({student.department})
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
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
