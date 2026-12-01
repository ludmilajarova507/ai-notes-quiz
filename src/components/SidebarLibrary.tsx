import React from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Trash2,
  Trophy,
  X,
  FileText,
} from 'lucide-react';
import type { SavedStudySession, StudyGoal } from '../types/study';

interface SidebarLibraryProps {
  sessions: SavedStudySession[];
  activeSessionId: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onCreateNew: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const GOAL_BADGES: Record<StudyGoal, string> = {
  quick: 'Суть',
  interview: 'Интервью',
  technical: 'Тех. разбор',
};

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: 'short',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export const SidebarLibrary: React.FC<SidebarLibraryProps> = ({
  sessions,
  activeSessionId,
  searchQuery,
  onSearchChange,
  onSelectSession,
  onDeleteSession,
  onCreateNew,
  mobileOpen,
  onCloseMobile,
}) => {
  const filteredSessions = sessions.filter((session) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    const inTitle = session.pack.title.toLowerCase().includes(query);
    const inTldr = session.pack.tldr.toLowerCase().includes(query);
    const inTerms = session.pack.glossary.some((g) =>
      g.term.toLowerCase().includes(query),
    );
    return inTitle || inTldr || inTerms;
  });

  const sidebarContent = (
    <aside
      data-testid="sidebar-library"
      className="flex h-full w-80 flex-col border-r"
      style={{
        backgroundColor: 'var(--bg-sidebar)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Бренд-шапка сайдбара */}
      <div
        className="flex items-center justify-between border-b px-5 py-4"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)',
            }}
          >
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight">Конспект.AI</span>
              <span
                className="font-mono-code rounded px-1.5 py-0.5 text-[10px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--accent-primary)',
                }}
              >
                3.1-lite
              </span>
            </div>
            <p
              className="text-[11px]"
              style={{ color: 'var(--text-muted)' }}
            >
              Библиотека конспектов
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Закрыть библиотеку"
          className="rounded-md p-1.5 lg:hidden"
          style={{ color: 'var(--text-secondary)' }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Кнопка нового конспекта + поиск */}
      <div className="space-y-3 p-4">
        <button
          type="button"
          data-testid="new-study-button"
          onClick={() => {
            onCreateNew();
            onCloseMobile();
          }}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-contrast)',
          }}
        >
          <Plus className="h-4 w-4" />
          Новый конспект
        </button>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            data-testid="library-search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск по темам и терминам..."
            className="w-full rounded-lg border py-2 pr-3 pl-8.5 text-xs outline-none transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </div>

      {/* Заголовок списка */}
      <div className="flex items-center justify-between px-4 pb-2">
        <span
          className="font-mono-code text-[11px] font-medium tracking-wider uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          Сохранено ({filteredSessions.length})
        </span>
      </div>

      {/* Список сохранённых конспектов */}
      <div className="flex-1 space-y-1.5 overflow-y-auto px-3 pb-4">
        {filteredSessions.length === 0 ? (
          <div
            className="rounded-lg border p-4 text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <FileText
              className="mx-auto mb-2 h-5 w-5"
              style={{ color: 'var(--text-muted)' }}
            />
            <p
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {searchQuery.trim()
                ? 'По запросу ничего не найдено'
                : 'Пока нет сохранённых разборов'}
            </p>
            <p
              className="mt-1 text-[11px]"
              style={{ color: 'var(--text-muted)' }}
            >
              {searchQuery.trim()
                ? 'Попробуйте другое ключевое слово'
                : 'Выберите демо-тему или вставьте свой конспект'}
            </p>
          </div>
        ) : (
          filteredSessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <div
                key={session.id}
                data-testid={`library-item-${session.id}`}
                onClick={() => {
                  onSelectSession(session.id);
                  onCloseMobile();
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSession(session.id);
                    onCloseMobile();
                  }
                }}
                className="group relative cursor-pointer rounded-lg border p-3 transition-colors"
                style={{
                  backgroundColor: isActive
                    ? 'var(--bg-surface)'
                    : 'transparent',
                  borderColor: isActive
                    ? 'var(--accent-border)'
                    : 'var(--border-hairline)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="line-clamp-2 text-xs font-semibold leading-snug">
                    {session.pack.title}
                  </h3>
                  <button
                    type="button"
                    data-testid={`delete-session-${session.id}`}
                    aria-label={`Удалить ${session.pack.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="shrink-0 cursor-pointer rounded p-1 opacity-70 transition-opacity hover:opacity-100"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-mono-code rounded px-1.5 py-0.5 text-[10px]"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--text-secondary)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      {GOAL_BADGES[session.goal]}
                    </span>
                    <span
                      className="font-mono-code text-[10px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {formatShortDate(session.createdAt)}
                    </span>
                  </div>

                  {session.bestQuizScore !== null && (
                    <span
                      data-testid={`session-score-${session.id}`}
                      className="font-mono-code inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <Trophy className="h-2.5 w-2.5" />
                      {session.bestQuizScore}%
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Фиксированный сайдбар на десктопе */}
      <div className="hidden lg:block lg:h-screen lg:shrink-0">
        {sidebarContent}
      </div>

      {/* Выдвижной сайдбар на мобильных экранах */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
