import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { SidebarLibrary } from './components/SidebarLibrary';
import { StatsDashboard } from './components/StatsDashboard';
import type { SavedStudySession, ThemeMode } from './types/study';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sessions, setSessions] = useState<SavedStudySession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  };

  return (
    <div className="flex min-h-screen w-full lg:h-screen lg:overflow-hidden">
      <SidebarLibrary
        sessions={sessions}
        activeSessionId={activeSessionId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectSession={setActiveSessionId}
        onDeleteSession={handleDeleteSession}
        onCreateNew={() => setActiveSessionId(null)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-4xl space-y-6">
          <StatsDashboard
            metrics={{
              topicsStudied: sessions.length,
              averageQuizScore: null,
              totalKnownCards: 0,
            }}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            canExport={false}
            onExportMarkdown={() => {}}
          />

          <section
            className="rounded-xl border p-8 text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div
              className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-primary)',
              }}
            >
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold">
              Рабочая область конспекта готова
            </h2>
            <p
              className="mx-auto mt-1 max-w-md text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              Дизайн-система «Умный блокнот», переключение тем, сайдбар
              библиотеки и мини-дашборд настроены.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
