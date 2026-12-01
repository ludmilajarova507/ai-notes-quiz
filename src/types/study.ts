export type ThemeMode = 'light' | 'dark';

export type StudyGoal = 'quick' | 'interview' | 'technical';

export type QuizCount = 5 | 10;

export type ResultTab = 'summary' | 'flashcards' | 'quiz';

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  hint?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface GeneratedStudyPack {
  title: string;
  tldr: string;
  keyPoints: string[];
  glossary: GlossaryTerm[];
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
}

export interface SavedStudySession {
  id: string;
  createdAt: string;
  sourcePreview: string;
  goal: StudyGoal;
  quizCount: QuizCount;
  pack: GeneratedStudyPack;
  bestQuizScore: number | null;
  knownCardIds: string[];
}

export interface DemoPreset {
  id: string;
  label: string;
  tag: string;
  goal: StudyGoal;
  content: string;
  previewPack: GeneratedStudyPack;
}

export interface DashboardMetrics {
  topicsStudied: number;
  averageQuizScore: number | null;
  totalKnownCards: number;
}
