import type {
  DashboardMetrics,
  SavedStudySession,
  ThemeMode,
} from '../types/study';

export const LIBRARY_STORAGE_KEY = 'ai_notes_quiz_library_v1';
export const THEME_STORAGE_KEY = 'ai_notes_quiz_theme_v1';

export function loadSavedTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Игнорируем переполнение или приватный режим хранилища
  }
}

export function loadStudySessions(): SavedStudySession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedStudySession =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as SavedStudySession).id === 'string' &&
        typeof (item as SavedStudySession).pack?.title === 'string',
    );
  } catch {
    return [];
  }
}

export function saveStudySessions(sessions: SavedStudySession[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Игнорируем ошибку записи при превышении квоты
  }
}

export function computeDashboardMetrics(
  sessions: SavedStudySession[],
): DashboardMetrics {
  const scoredSessions = sessions.filter((s) => s.bestQuizScore !== null);
  const averageQuizScore =
    scoredSessions.length > 0
      ? Math.round(
          scoredSessions.reduce(
            (sum, item) => sum + (item.bestQuizScore ?? 0),
            0,
          ) / scoredSessions.length,
        )
      : null;

  const totalKnownCards = sessions.reduce(
    (sum, item) => sum + item.knownCardIds.length,
    0,
  );

  return {
    topicsStudied: sessions.length,
    averageQuizScore,
    totalKnownCards,
  };
}
