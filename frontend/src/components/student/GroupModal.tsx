import { FormEvent, useEffect, useState } from 'react';
import { Crown, Plus, UserPlus, Users, X } from 'lucide-react';
import { Group, User } from '../../types';

interface GroupModalProps {
  isOpen: boolean;
  courseTitle: string;
  existingGroups: Group[];
  allUsers: User[];
  onCreateGroup: (groupName: string) => void;
  onJoinGroup: (groupId: string) => void;
  onClose: () => void;
}

export function GroupModal({
  isOpen,
  courseTitle,
  existingGroups,
  allUsers,
  onCreateGroup,
  onJoinGroup,
  onClose,
}: GroupModalProps) {
  const [groupName, setGroupName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setGroupName('');
    setError(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getUserName = (id: string) =>
    allUsers.find((u) => u.id === id)?.name ?? 'Student';

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = groupName.trim();
    if (trimmed.length < 2) {
      setError('Group name must be at least 2 characters.');
      return;
    }
    if (existingGroups.some((g) => g.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('A group with this name already exists in this course.');
      return;
    }
    onCreateGroup(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="group-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="group-modal-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              Create or Join a Group
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {courseTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close group dialog"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Create a new group */}
        <form onSubmit={handleCreate} className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
            <Plus className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            Create a New Group (You become Leader)
          </h3>

          {error && (
            <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Enter group name (e.g. Pixel Pioneers)"
              aria-label="New group name"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              Create Group
            </button>
          </div>
        </form>

        {/* Join an existing group */}
        <div className="mt-5">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
            <Users className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            Or Join an Existing Group ({existingGroups.length})
          </h3>

          {existingGroups.length === 0 ? (
            <p className="mt-2.5 rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              No groups exist in this course yet. Create the first one above!
            </p>
          ) : (
            <ul className="mt-2.5 space-y-2.5">
              {existingGroups.map((group) => (
                <li
                  key={group.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {group.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Crown className="h-3 w-3 text-amber-500" />
                      Leader: {getUserName(group.leaderId)} • {group.memberIds.length}{' '}
                      {group.memberIds.length === 1 ? 'member' : 'members'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                      Members: {group.memberIds.map(getUserName).join(', ')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onJoinGroup(group.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/60 dark:text-indigo-300"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Join Group
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
