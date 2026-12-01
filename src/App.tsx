import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, HelpCircle, Layers } from 'lucide-react';
import { DEMO_PRESETS } from './data/demoPresets';
import { FlashcardsView } from './components/FlashcardsView';
import { GenerationStepper } from './components/GenerationStepper';
import { MaterialInputPanel } from './components/MaterialInputPanel';
import { QuizView } from './components/QuizView';
import { SidebarLibrary } from './components/SidebarLibrary';
import { StatsDashboard } from './components/StatsDashboard';
import { SummaryView } from './components/SummaryView';
import { requestStudyPackGeneration } from './lib/apiClient';
import {
  buildStudyPackMarkdown,
  downloadStudyPackMarkdown,
} from './lib/exportMarkdown';
import {
  computeDashboardMetrics,
  loadSavedTheme,
  loadStudySessions,
  saveStudySessions,
  saveTheme,
} from './lib/storage';
import type {
  DemoPreset,
  QuizCount,
  ResultTab,
  SavedStudySession,
  StudyGoal,
  ThemeMode,
} from './types/study';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadSavedTheme());
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [sessions, setSessions] = useState<SavedStudySession[]>(() =>
    loadStudySessions(),
  );
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>('summary');

  const [inputContent, setInputContent] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [goal, setGoal] = useState<StudyGoal>('quick');
  const [quizCount, setQuizCount] = useState<QuizCount>(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveStudySessions(sessions);
  }, [sessions]);

  const activeSession = useMemo(
    () => sessions.find((item) => item.id === activeSessionId) ?? null,
    [sessions, activeSessionId],
  );

  const metrics = useMemo(() => computeDashboardMetrics(sessions), [sessions]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleCreateNew = () => {
    setActiveSessionId(null);
    setErrorMessage(null);
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  };

  const handleSelectPreset = (preset: DemoPreset) => {
    setInputContent(preset.content);
    setGoal(preset.goal);
    setUploadedFileName(null);
    setErrorMessage(null);
  };

  const handleOpenPresetInstant = (preset: DemoPreset) => {
    const newSession: SavedStudySession = {
      id: `session-${Date.now()}`,
      createdAt: new Date().toISOString(),
      sourcePreview: preset.content.slice(0, 180),
      goal: preset.goal,
      quizCount: 5,
      pack: preset.previewPack,
      bestQuizScore: null,
      knownCardIds: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setActiveTab('summary');
    setErrorMessage(null);
  };

  const handleFileLoaded = (fileName: string, text: string) => {
    setUploadedFileName(fileName);
    setInputContent(text);
    setErrorMessage(null);
  };

  const handleSubmitGenerate = async () => {
    const trimmed = inputContent.trim();
    if (trimmed.length < 40 || isGenerating) return;

    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const { pack } = await requestStudyPackGeneration({
        content: trimmed,
        goal,
        quizCount,
      });

      const newSession: SavedStudySession = {
        id: `session-${Date.now()}`,
        createdAt: new Date().toISOString(),
        sourcePreview: trimmed.slice(0, 180),
        goal,
        quizCount,
        pack,
        bestQuizScore: null,
        knownCardIds: [],
      };

      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      setActiveTab('summary');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Не удалось получить ответ от модели gemini-3.1-flash-lite',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleKnownCard = (cardId: string, known: boolean) => {
    if (!activeSession) return;
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== activeSession.id) return session;
        const exists = session.knownCardIds.includes(cardId);
        const nextKnown = known
          ? exists
            ? session.knownCardIds
            : [...session.knownCardIds, cardId]
          : session.knownCardIds.filter((id) => id !== cardId);
        return { ...session, knownCardIds: nextKnown };
      }),
    );
  };

  const handleCompleteQuiz = (scorePercent: number) => {
    if (!activeSession) return;
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== activeSession.id) return session;
        const best =
          session.bestQuizScore === null
            ? scorePercent
            : Math.max(session.bestQuizScore, scorePercent);
        return { ...session, bestQuizScore: best };
      }),
    );
  };

  const handleExportMarkdown = () => {
    if (!activeSession) return;
    downloadStudyPackMarkdown(activeSession);
  };

  const handleCopySummary = async () => {
    if (!activeSession) return;
    const text = buildStudyPackMarkdown(activeSession);
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <div className="flex min-h-screen w-full lg:h-screen lg:overflow-hidden">
      <SidebarLibrary
        sessions={sessions}
        activeSessionId={activeSessionId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectSession={(id) => {
          setActiveSessionId(id);
          setActiveTab('summary');
        }}
        onDeleteSession={handleDeleteSession}
        onCreateNew={handleCreateNew}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-4xl space-y-6 pb-10">
          <StatsDashboard
            metrics={metrics}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            canExport={Boolean(activeSession)}
            onExportMarkdown={handleExportMarkdown}
          />

          {isGenerating ? (
            <GenerationStepper />
          ) : !activeSession ? (
            <MaterialInputPanel
              content={inputContent}
              onContentChange={setInputContent}
              goal={goal}
              onGoalChange={setGoal}
              quizCount={quizCount}
              onQuizCountChange={setQuizCount}
              presets={DEMO_PRESETS}
              onSelectPreset={handleSelectPreset}
              onOpenPresetInstant={handleOpenPresetInstant}
              onFileLoaded={handleFileLoaded}
              uploadedFileName={uploadedFileName}
              onClearFile={() => setUploadedFileName(null)}
              onSubmitGenerate={handleSubmitGenerate}
              isGenerating={isGenerating}
              errorMessage={errorMessage}
            />
          ) : (
            <div data-testid="study-pack-workspace" className="space-y-5">
              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 sm:p-5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="space-y-1">
                  <button
                    type="button"
                    data-testid="back-to-input-button"
                    onClick={handleCreateNew}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Новый материал</span>
                  </button>
                  <h2
                    data-testid="active-pack-title"
                    className="text-lg font-bold tracking-tight sm:text-xl"
                  >
                    {activeSession.pack.title}
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Разделы конспекта"
                  className="flex flex-wrap items-center gap-1.5 rounded-xl border p-1"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'summary'}
                    data-testid="tab-summary"
                    onClick={() => setActiveTab('summary')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor:
                        activeTab === 'summary'
                          ? 'var(--bg-surface)'
                          : 'transparent',
                      color:
                        activeTab === 'summary'
                          ? 'var(--accent-primary)'
                          : 'var(--text-secondary)',
                      border:
                        activeTab === 'summary'
                          ? '1px solid var(--border-hairline)'
                          : '1px solid transparent',
                    }}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Конспект</span>
                    <span
                      className="font-mono-code rounded px-1.5 py-0.5 text-[10px]"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      {activeSession.pack.keyPoints.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'flashcards'}
                    data-testid="tab-flashcards"
                    onClick={() => setActiveTab('flashcards')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor:
                        activeTab === 'flashcards'
                          ? 'var(--bg-surface)'
                          : 'transparent',
                      color:
                        activeTab === 'flashcards'
                          ? 'var(--accent-primary)'
                          : 'var(--text-secondary)',
                      border:
                        activeTab === 'flashcards'
                          ? '1px solid var(--border-hairline)'
                          : '1px solid transparent',
                    }}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Карточки</span>
                    <span
                      className="font-mono-code rounded px-1.5 py-0.5 text-[10px]"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      {activeSession.pack.flashcards.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'quiz'}
                    data-testid="tab-quiz"
                    onClick={() => setActiveTab('quiz')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor:
                        activeTab === 'quiz'
                          ? 'var(--bg-surface)'
                          : 'transparent',
                      color:
                        activeTab === 'quiz'
                          ? 'var(--accent-primary)'
                          : 'var(--text-secondary)',
                      border:
                        activeTab === 'quiz'
                          ? '1px solid var(--border-hairline)'
                          : '1px solid transparent',
                    }}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Квиз</span>
                    <span
                      className="font-mono-code rounded px-1.5 py-0.5 text-[10px]"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      {activeSession.pack.quiz.length}
                    </span>
                  </button>
                </div>
              </div>

              {activeTab === 'summary' && (
                <SummaryView
                  pack={activeSession.pack}
                  onCopyMarkdown={handleCopySummary}
                />
              )}
              {activeTab === 'flashcards' && (
                <FlashcardsView
                  key={activeSession.id}
                  cards={activeSession.pack.flashcards}
                  knownCardIds={activeSession.knownCardIds}
                  onToggleKnownCard={handleToggleKnownCard}
                />
              )}
              {activeTab === 'quiz' && (
                <QuizView
                  key={activeSession.id}
                  questions={activeSession.pack.quiz}
                  bestScore={activeSession.bestQuizScore}
                  onCompleteQuiz={handleCompleteQuiz}
                />
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
