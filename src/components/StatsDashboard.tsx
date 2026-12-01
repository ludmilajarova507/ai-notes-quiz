import React from 'react';
import {
  Award,
  BookMarked,
  Download,
  Layers,
  Menu,
  Moon,
  Sun,
} from 'lucide-react';
import type { DashboardMetrics, ThemeMode } from '../types/study';

interface StatsDashboardProps {
  metrics: DashboardMetrics;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMobileSidebar: () => void;
  canExport: boolean;
  onExportMarkdown: () => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  metrics,
  theme,
  onToggleTheme,
  onOpenMobileSidebar,
  canExport,
  onExportMarkdown,
}) => {
  return (
    <header className="space-y-4">
      {/* Верхняя панель управления */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Открыть библиотеку"
            className="cursor-pointer rounded-lg border p-2 lg:hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <Menu className="h-4 w-4" />
          </button>

          <div>
            <h1 className="text-lg font-bold tracking-tight sm:text-xl">
              Умный блокнот и Квиз-генератор
            </h1>
            <p
              className="text-xs sm:text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              Выжимка конспекта, карточки и проверка знаний на базе{' '}
              <span className="font-mono-code font-medium">
                gemini-3.5-flash-lite
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canExport && (
            <button
              type="button"
              data-testid="export-markdown-button"
              onClick={onExportMarkdown}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Скачать .md</span>
            </button>
          )}

          <button
            type="button"
            data-testid="theme-toggle-button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'light'
                ? 'Включить тёмную тему'
                : 'Включить светлую тему'
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                <span>Тёмная</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                <span>Светлая</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Мини-дашборд статистики */}
      <div
        data-testid="stats-dashboard"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <div
          className="flex items-center justify-between rounded-xl border px-4 py-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <p
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Изучено тем
            </p>
            <p
              data-testid="metric-topics-count"
              className="font-mono-code mt-0.5 text-xl font-bold"
            >
              {metrics.topicsStudied}
            </p>
          </div>
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)',
            }}
          >
            <BookMarked className="h-4 w-4" />
          </div>
        </div>

        <div
          className="flex items-center justify-between rounded-xl border px-4 py-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <p
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Средний балл квизов
            </p>
            <p
              data-testid="metric-avg-score"
              className="font-mono-code mt-0.5 text-xl font-bold"
            >
              {metrics.averageQuizScore !== null
                ? `${metrics.averageQuizScore}%`
                : '—'}
            </p>
          </div>
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)',
            }}
          >
            <Award className="h-4 w-4" />
          </div>
        </div>

        <div
          className="flex items-center justify-between rounded-xl border px-4 py-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <p
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Выучено карточек
            </p>
            <p
              data-testid="metric-known-cards"
              className="font-mono-code mt-0.5 text-xl font-bold"
            >
              {metrics.totalKnownCards}
            </p>
          </div>
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)',
            }}
          >
            <Layers className="h-4 w-4" />
          </div>
        </div>
      </div>
    </header>
  );
};
