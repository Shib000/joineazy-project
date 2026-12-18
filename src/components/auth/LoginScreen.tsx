import { BookOpenCheck, GraduationCap, Moon, ShieldCheck, Sun } from 'lucide-react';
import { User } from '../../types';

interface LoginScreenProps {
  users: User[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelectUser: (userId: string) => void;
}

export function LoginScreen({ users, theme, onToggleTheme, onSelectUser }: LoginScreenProps) {
  const admins = users.filter((u) => u.role === 'admin');
  const students = users.filter((u) => u.role === 'student');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="fixed top-4 right-4">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-xs transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      <div className="animate-fade-slide w-full max-w-3xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
            <BookOpenCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Joineazy Assignment &amp; Review Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Select a seeded Professor (Admin) or Student account to enter the dashboard.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Admins */}
          <section
            aria-labelledby="admin-login-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h2
                  id="admin-login-heading"
                  className="text-sm font-semibold text-slate-900 dark:text-white"
                >
                  Admin (Professor)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Create assignments &amp; track class completion
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {admins.map((admin) => (
                <button
                  key={admin.id}
                  type="button"
                  onClick={() => onSelectUser(admin.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition-all hover:border-purple-400 hover:bg-purple-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500 dark:border-slate-800 dark:hover:border-purple-700 dark:hover:bg-purple-950/30"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                    {admin.avatarInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {admin.name}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {admin.department} • {admin.email}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Students */}
          <section
            aria-labelledby="student-login-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div>
                <h2
                  id="student-login-heading"
                  className="text-sm font-semibold text-slate-900 dark:text-white"
                >
                  Students
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  View assignments, open Drive links &amp; submit
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {students.map((student) => (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => onSelectUser(student.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-2.5 text-left transition-all hover:border-sky-400 hover:bg-sky-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-800 dark:hover:border-sky-700 dark:hover:bg-sky-950/30"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
                    {student.avatarInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {student.name}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {student.department} • {student.email}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
