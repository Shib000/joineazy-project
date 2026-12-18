import { useEffect, useState } from 'react';
import { LoginScreen } from './components/auth/LoginScreen';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AssignmentFormValues } from './components/admin/AssignmentFormModal';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { ErrorBanner } from './components/common/ErrorBanner';
import { Header } from './components/common/Header';
import { LoadingState } from './components/common/LoadingState';
import { StudentDashboard } from './components/student/StudentDashboard';
import { SEEDED_STUDENTS, SEEDED_USERS } from './data/seedData';
import { AppState, Assignment } from './types';
import {
  loadAppState,
  loadCurrentUserId,
  loadThemePreference,
  resetAppState,
  saveAppState,
  saveCurrentUserId,
  saveThemePreference,
} from './utils/storage';

export function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState().state);
  const [error, setError] = useState<string | null>(() => loadAppState().error);
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadCurrentUserId());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState<boolean>(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  // Brief initial hydration/loading state
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist appState whenever it changes
  const updateAppState = (updater: (prev: AppState) => AppState) => {
    setAppState((prev) => {
      const next = updater(prev);
      const saveError = saveAppState(next);
      if (saveError) {
        setError(saveError);
      }
      return next;
    });
  };

  const currentUser = SEEDED_USERS.find((u) => u.id === currentUserId) ?? null;

  const handleSelectUser = (userId: string) => {
    setIsLoading(true);
    setCurrentUserId(userId);
    saveCurrentUserId(userId);
    window.setTimeout(() => setIsLoading(false), 150);
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    saveCurrentUserId(null);
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSubmitAssignment = (assignmentId: string, studentId: string) => {
    updateAppState((prev) => ({
      ...prev,
      submissions: {
        ...prev.submissions,
        [assignmentId]: {
          ...(prev.submissions[assignmentId] ?? {}),
          [studentId]: {
            submitted: true,
            submittedAt: new Date().toISOString(),
          },
        },
      },
    }));
  };

  const handleCreateAssignment = (values: AssignmentFormValues) => {
    if (!currentUser) return;
    const newAssignment: Assignment = {
      id: `asg-${Date.now()}`,
      title: values.title,
      description: values.description,
      dueDate: values.dueDate,
      driveLink: values.driveLink,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString(),
      targetAudience: values.targetAudience,
      assignedStudentIds: values.assignedStudentIds,
    };

    updateAppState((prev) => ({
      ...prev,
      assignments: [newAssignment, ...prev.assignments],
    }));
  };

  const handleUpdateAssignment = (id: string, values: AssignmentFormValues) => {
    updateAppState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((asg) =>
        asg.id === id
          ? {
              ...asg,
              title: values.title,
              description: values.description,
              dueDate: values.dueDate,
              driveLink: values.driveLink,
              targetAudience: values.targetAudience,
              assignedStudentIds: values.assignedStudentIds,
            }
          : asg
      ),
    }));
  };

  const handleDeleteAssignment = (id: string) => {
    updateAppState((prev) => {
      const nextSubmissions = { ...prev.submissions };
      delete nextSubmissions[id];
      return {
        assignments: prev.assignments.filter((asg) => asg.id !== id),
        submissions: nextSubmissions,
      };
    });
  };

  const handleResetDemoData = () => {
    const fresh = resetAppState();
    setAppState(fresh);
    setError(null);
    setIsResetDialogOpen(false);
  };

  const handleRetryLoad = () => {
    const { state, error: loadErr } = loadAppState();
    setAppState(state);
    setError(loadErr);
  };

  if (!currentUser) {
    return (
      <LoginScreen
        users={SEEDED_USERS}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onSelectUser={handleSelectUser}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        currentUser={currentUser}
        allUsers={SEEDED_USERS}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onSwitchUser={handleSelectUser}
        onLogout={handleLogout}
        onResetDemoData={() => setIsResetDialogOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {error && (
          <ErrorBanner
            message={error}
            onDismiss={() => setError(null)}
            onRetry={handleRetryLoad}
          />
        )}

        {isLoading ? (
          <LoadingState label={`Loading ${currentUser.role === 'admin' ? 'Professor' : 'Student'} dashboard...`} />
        ) : currentUser.role === 'student' ? (
          <StudentDashboard
            student={currentUser}
            assignments={appState.assignments}
            submissions={appState.submissions}
            allUsers={SEEDED_USERS}
            onSubmitAssignment={handleSubmitAssignment}
          />
        ) : (
          <AdminDashboard
            admin={currentUser}
            assignments={appState.assignments}
            submissions={appState.submissions}
            students={SEEDED_STUDENTS}
            onCreateAssignment={handleCreateAssignment}
            onUpdateAssignment={handleUpdateAssignment}
            onDeleteAssignment={handleDeleteAssignment}
          />
        )}
      </main>

      <ConfirmDialog
        isOpen={isResetDialogOpen}
        title="Reset Demo Data"
        description="This will restore all assignments and student submissions back to the initial seeded state. Any custom changes will be lost."
        confirmLabel="Reset Data"
        variant="danger"
        onConfirm={handleResetDemoData}
        onCancel={() => setIsResetDialogOpen(false)}
      />
    </div>
  );
}

export default App;
