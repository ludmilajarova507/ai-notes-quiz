import React, { useEffect, useState } from 'react';
import { Check, Loader2, Sparkles } from 'lucide-react';

const STEPS = [
  {
    id: 0,
    title: 'Читаем материал',
    detail: 'Анализируем структуру текста, код и ключевые понятия',
  },
  {
    id: 1,
    title: 'Выделяем главное',
    detail: 'Формируем выжимку TL;DR, тезисы и словарь терминов',
  },
  {
    id: 2,
    title: 'Формируем квиз и 3D-карточки',
    detail: 'Проверяем варианты ответов и пишем пояснения от ИИ',
  },
];

export const GenerationStepper: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer1 = window.setTimeout(() => setActiveStep(1), 900);
    const timer2 = window.setTimeout(() => setActiveStep(2), 2100);
    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, []);

  const progressPercent = ((activeStep + 1) / STEPS.length) * 100;

  return (
    <section
      data-testid="generation-stepper"
      className="space-y-5 rounded-xl border p-6"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-primary)',
            }}
          >
            <Sparkles className="h-4 w-4 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-bold">
              Gemini 3.1 Flash-Lite обрабатывает конспект
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Обычно генерация занимает 2–5 секунд
            </p>
          </div>
        </div>

        <span
          className="font-mono-code rounded-md border px-2 py-1 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--accent-primary)',
          }}
        >
          Шаг {activeStep + 1} / {STEPS.length}
        </span>
      </div>

      {/* Плавный прогресс-бар */}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: 'var(--accent-primary)',
          }}
        />
      </div>

      {/* Список живых этапов */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {STEPS.map((step, index) => {
          const isCompleted = index < activeStep;
          const isCurrent = index === activeStep;

          return (
            <div
              key={step.id}
              className="rounded-lg border p-3.5 transition-colors"
              style={{
                backgroundColor: isCurrent
                  ? 'var(--accent-soft)'
                  : 'var(--bg-canvas)',
                borderColor: isCurrent
                  ? 'var(--accent-border)'
                  : 'var(--border-hairline)',
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                  style={{
                    backgroundColor:
                      isCompleted || isCurrent
                        ? 'var(--accent-primary)'
                        : 'var(--bg-subtle)',
                    color:
                      isCompleted || isCurrent
                        ? 'var(--accent-contrast)'
                        : 'var(--text-muted)',
                  }}
                >
                  {isCompleted ? (
                    <Check className="h-3 w-3" />
                  ) : isCurrent ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    index + 1
                  )}
                </div>
                <span className="text-xs font-semibold">{step.title}</span>
              </div>
              <p
                className="mt-1.5 text-[11px] leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {step.detail}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
