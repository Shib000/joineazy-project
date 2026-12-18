import { INITIAL_ASSIGNMENTS, INITIAL_SUBMISSIONS } from '../data/seedData';
import { AppState } from '../types';

const STORAGE_KEY = 'joineazy_dashboard_state_v1';
const USER_STORAGE_KEY = 'joineazy_current_user_v1';
const THEME_STORAGE_KEY = 'joineazy_theme_v1';

export function loadAppState(): { state: AppState; error: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial: AppState = {
        assignments: INITIAL_ASSIGNMENTS,
        submissions: INITIAL_SUBMISSIONS,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return { state: initial, error: null };
    }

    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!Array.isArray(parsed.assignments) || typeof parsed.submissions !== 'object' || parsed.submissions === null) {
      throw new Error('Stored dashboard data is corrupted.');
    }

    return {
      state: {
        assignments: parsed.assignments,
        submissions: parsed.submissions,
      },
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load data from localStorage.';
    return {
      state: {
        assignments: INITIAL_ASSIGNMENTS,
        submissions: INITIAL_SUBMISSIONS,
      },
      error: `${message} Loaded default seeded data instead.`,
    };
  }
}

export function saveAppState(state: AppState): string | null {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : 'Failed to save changes to localStorage.';
  }
}

export function resetAppState(): AppState {
  const initial: AppState = {
    assignments: INITIAL_ASSIGNMENTS,
    submissions: INITIAL_SUBMISSIONS,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // Ignore storage quota errors on reset
  }
  return initial;
}

export function loadCurrentUserId(): string | null {
  try {
    return localStorage.getItem(USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveCurrentUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(USER_STORAGE_KEY, userId);
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore
  }
}
