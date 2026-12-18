import { BookOpenCheck, LogOut, Moon, RotateCcw, Sun } from 'lucide-react';
import { User } from '../../types';

interface HeaderProps {
  currentUser: User;
  allUsers: User[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSwitchUser: (userId: string) => void;
  onLogout: () => void;
  onResetDemoData: () => void;
}

export function Header({
  currentUser,
  allUsers,
  theme,
  onToggleTheme,
  onSwitchUser,
  onLogout,
  onResetDemoData,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Joineazy
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  currentUser.role === 'admin'
                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300'
                    : 'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                }`}
              >
                {currentUser.role === 'admin' ? 'Admin (Professor)' : 'Student'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Assignment &amp; Review Dashboard
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="quick-user-switcher" className="sr-only">
            Switch active user
          </label>
          <select
            id="quick-user-switcher"
            value={currentUser.id}
            onChange={(e) => onSwitchUser(e.target.value)}
            aria-label="Switch active user"
            className="max-w-[200px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <optgroup label="Admins (Professors)">
              {allUsers
                .filter((u) => u.role === 'admin')
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} (Admin)
                  </option>
                ))}
            </optgroup>
            <optgroup label="Students">
              {allUsers
                .filter((u) => u.role === 'student')
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} (Student)
                  </option>
                ))}
            </optgroup>
          </select>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onResetDemoData}
            aria-label="Reset demo data"
            title="Reset demo data to initial state"
            className="rounded-xl border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
