import React, { useRef, useState } from 'react';
import {
  FileText,
  Sparkles,
  Upload,
  X,
  Zap,
  Briefcase,
  Cpu,
  Eye,
} from 'lucide-react';
import type { DemoPreset, QuizCount, StudyGoal } from '../types/study';

interface MaterialInputPanelProps {
  content: string;
  onContentChange: (value: string) => void;
  goal: StudyGoal;
  onGoalChange: (goal: StudyGoal) => void;
  quizCount: QuizCount;
  onQuizCountChange: (count: QuizCount) => void;
  presets: DemoPreset[];
  onSelectPreset: (preset: DemoPreset) => void;
  onOpenPresetInstant: (preset: DemoPreset) => void;
  onFileLoaded: (fileName: string, text: string) => void;
  uploadedFileName: string | null;
  onClearFile: () => void;
  onSubmitGenerate: () => void;
  isGenerating: boolean;
  errorMessage: string | null;
}

const GOAL_OPTIONS: Array<{
  value: StudyGoal;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}> = [
  {
    value: 'quick',
    title: 'Быстро понять суть',
    subtitle: 'Главные мысли простым языком',
    icon: <Zap className="h-3.5 w-3.5" />,
  },
  {
    value: 'interview',
    title: 'Собеседование',
    subtitle: 'Акцент на каверзных вопросах',
    icon: <Briefcase className="h-3.5 w-3.5" />,
  },
  {
    value: 'technical',
    title: 'Технический разбор',
    subtitle: 'Архитектура, детали и термины',
    icon: <Cpu className="h-3.5 w-3.5" />,
  },
];

export const MaterialInputPanel: React.FC<MaterialInputPanelProps> = ({
  content,
  onContentChange,
  goal,
  onGoalChange,
  quizCount,
  onQuizCountChange,
  presets,
  onSelectPreset,
  onOpenPresetInstant,
  onFileLoaded,
  uploadedFileName,
  onClearFile,
  onSubmitGenerate,
  isGenerating,
  errorMessage,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const trimmedLength = content.trim().length;
  const isReady = trimmedLength >= 40 && !isGenerating;

  const processFile = (file: File) => {
    setFileError(null);
    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.txt') && !lowerName.endsWith('.md')) {
      setFileError('Поддерживаются только текстовые файлы .txt и .md');
      return;
    }
    if (file.size > 512 * 1024) {
      setFileError('Размер файла не должен превышать 512 КБ');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      onFileLoaded(file.name, text);
    };
    reader.onerror = () => {
      setFileError('Не удалось прочитать файл. Попробуйте другой .txt/.md файл.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <section
      data-testid="material-input-panel"
      className="space-y-5 rounded-xl border p-5 sm:p-6"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Чипы демо-тем в один клик */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="font-mono-code text-[11px] font-semibold tracking-wider uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            Демо-темы по AI / IT в один клик
          </span>
          <span
            className="text-[11px]"
            style={{ color: 'var(--text-muted)' }}
          >
            Нажмите на тему для подстановки или на иконку глаза для мгновенного примера
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <div
              key={preset.id}
              className="inline-flex items-center overflow-hidden rounded-lg border transition-colors"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <button
                type="button"
                data-testid={`preset-chip-${preset.id}`}
                onClick={() => onSelectPreset(preset)}
                className="inline-flex cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-xs font-medium transition-colors"
                style={{ color: 'var(--text-primary)' }}
              >
                <span
                  className="font-mono-code rounded px-1.5 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  {preset.tag}
                </span>
                <span>{preset.label}</span>
              </button>
              <button
                type="button"
                data-testid={`preset-instant-${preset.id}`}
                onClick={() => onOpenPresetInstant(preset)}
                title="Открыть готовый демо-разбор мгновенно"
                aria-label={`Открыть готовый разбор: ${preset.label}`}
                className="cursor-pointer border-l px-2.5 py-1.5 transition-colors"
                style={{
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--accent-primary)',
                }}
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Зона ввода текста + Drag & Drop .txt / .md */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className="rounded-xl border transition-colors"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: isDragging
            ? 'var(--accent-primary)'
            : 'var(--border-hairline)',
        }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2">
            <FileText
              className="h-4 w-4"
              style={{ color: 'var(--accent-primary)' }}
            />
            <span className="text-xs font-semibold">Исходный учебный материал</span>
            {uploadedFileName && (
              <span
                data-testid="uploaded-file-badge"
                className="font-mono-code inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px]"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent-primary)',
                }}
              >
                {uploadedFileName}
                <button
                  type="button"
                  onClick={onClearFile}
                  aria-label="Сбросить файл"
                  className="cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              data-testid="file-upload-input"
              accept=".txt,.md,text/plain,text/markdown"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  processFile(file);
                }
                e.target.value = '';
              }}
            />

            <button
              type="button"
              data-testid="upload-trigger-button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              Загрузить .txt / .md
            </button>

            {content.length > 0 && (
              <button
                type="button"
                data-testid="clear-content-button"
                onClick={() => {
                  onContentChange('');
                  onClearFile();
                }}
                className="cursor-pointer rounded-md px-2 py-1 text-xs transition-colors"
                style={{ color: 'var(--text-muted)' }}
              >
                Очистить
              </button>
            )}
          </div>
        </div>

        <textarea
          data-testid="material-textarea"
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          rows={7}
          placeholder="Вставьте сюда лекцию, конспект урока, документацию, статью или перетащите файл .txt / .md (минимум 40 символов)..."
          className="w-full resize-y bg-transparent p-4 text-sm leading-relaxed outline-none"
          style={{ color: 'var(--text-primary)' }}
        />

        <div
          className="flex items-center justify-between border-t px-4 py-2 text-[11px]"
          style={{
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-muted)',
          }}
        >
          <span>Поддерживаются заметки, фрагменты кода и Markdown</span>
          <span data-testid="char-counter" className="font-mono-code">
            {trimmedLength} симв. {trimmedLength < 40 ? '(мин. 40)' : ''}
          </span>
        </div>
      </div>

      {(fileError || errorMessage) && (
        <div
          data-testid="generation-error-banner"
          role="alert"
          className="rounded-lg border px-4 py-3 text-xs font-medium"
          style={{
            backgroundColor: 'var(--status-error-bg)',
            borderColor: 'var(--status-error-border)',
            color: 'var(--status-error)',
          }}
        >
          {fileError || errorMessage}
        </div>
      )}

      {/* Настройки разбора: цель и число вопросов */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="space-y-2 md:col-span-2">
          <label
            className="font-mono-code block text-[11px] font-semibold tracking-wider uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            Цель разбора материала
          </label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {GOAL_OPTIONS.map((option) => {
              const selected = goal === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  data-testid={`goal-option-${option.value}`}
                  onClick={() => onGoalChange(option.value)}
                  className="flex cursor-pointer flex-col items-start rounded-lg border p-3 text-left transition-colors"
                  style={{
                    backgroundColor: selected
                      ? 'var(--accent-soft)'
                      : 'var(--bg-canvas)',
                    borderColor: selected
                      ? 'var(--accent-border)'
                      : 'var(--border-hairline)',
                  }}
                >
                  <div
                    className="flex items-center gap-1.5 text-xs font-semibold"
                    style={{
                      color: selected
                        ? 'var(--accent-primary)'
                        : 'var(--text-primary)',
                    }}
                  >
                    {option.icon}
                    <span>{option.title}</span>
                  </div>
                  <span
                    className="mt-1 text-[11px] leading-tight"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {option.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label
            className="font-mono-code block text-[11px] font-semibold tracking-wider uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            Вопросов в квизе
          </label>
          <div className="grid h-[calc(100%-1.5rem)] min-h-[62px] grid-cols-2 gap-2">
            {([5, 10] as QuizCount[]).map((count) => {
              const selected = quizCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  data-testid={`quiz-count-${count}`}
                  onClick={() => onQuizCountChange(count)}
                  className="font-mono-code flex cursor-pointer flex-col items-center justify-center rounded-lg border p-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: selected
                      ? 'var(--accent-soft)'
                      : 'var(--bg-canvas)',
                    borderColor: selected
                      ? 'var(--accent-border)'
                      : 'var(--border-hairline)',
                    color: selected
                      ? 'var(--accent-primary)'
                      : 'var(--text-primary)',
                  }}
                >
                  <span className="text-base font-bold">{count}</span>
                  <span className="text-[10px] font-normal">вопросов</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Кнопка запуска генерации */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Модель ИИ:{' '}
          <span className="font-mono-code font-medium" style={{ color: 'var(--text-secondary)' }}>
            gemini-3.1-flash-lite
          </span>{' '}
          (Structured JSON Output)
        </p>

        <button
          type="button"
          data-testid="generate-submit-button"
          disabled={!isReady}
          onClick={onSubmitGenerate}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-contrast)',
          }}
        >
          <Sparkles className="h-4 w-4" />
          <span>
            {isGenerating
              ? 'Генерируем разбор...'
              : 'Сгенерировать конспект и квиз'}
          </span>
        </button>
      </div>
    </section>
  );
};
