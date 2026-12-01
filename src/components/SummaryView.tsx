import React, { useState } from 'react';
import { BookOpen, Check, Copy, ListChecks, Terminal } from 'lucide-react';
import type { GeneratedStudyPack } from '../types/study';

interface SummaryViewProps {
  pack: GeneratedStudyPack;
  onCopyMarkdown: () => Promise<void> | void;
}

export const SummaryView: React.FC<SummaryViewProps> = ({
  pack,
  onCopyMarkdown,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await onCopyMarkdown();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div data-testid="summary-view" className="space-y-6">
      {/* Блок TL;DR */}
      <section
        className="rounded-xl border p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen
              className="h-4 w-4"
              style={{ color: 'var(--accent-primary)' }}
            />
            <span
              className="font-mono-code text-xs font-semibold tracking-wider uppercase"
              style={{ color: 'var(--accent-primary)' }}
            >
              Краткая выжимка (TL;DR)
            </span>
          </div>

          <button
            type="button"
            data-testid="copy-summary-button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" style={{ color: 'var(--status-success)' }} />
                <span>Скопировано</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Копировать MD</span>
              </>
            )}
          </button>
        </div>

        <div
          className="rounded-lg border-l-4 p-4 text-sm leading-relaxed"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderLeftColor: 'var(--accent-primary)',
            color: 'var(--text-primary)',
          }}
        >
          <p data-testid="summary-tldr">{pack.tldr}</p>
        </div>
      </section>

      {/* Ключевые тезисы по пунктам */}
      <section
        className="rounded-xl border p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="mb-4 flex items-center gap-2">
          <ListChecks
            className="h-4 w-4"
            style={{ color: 'var(--accent-primary)' }}
          />
          <h3 className="text-sm font-bold">Главные тезисы по пунктам</h3>
        </div>

        <ol className="space-y-3">
          {pack.keyPoints.map((point, index) => (
            <li
              key={index}
              data-testid={`key-point-${index}`}
              className="flex items-start gap-3 rounded-lg border p-3.5 text-sm leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <span
                className="font-mono-code mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent-primary)',
                }}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Словарь ключевых терминов */}
      <section
        className="rounded-xl border p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="mb-4 flex items-center gap-2">
          <Terminal
            className="h-4 w-4"
            style={{ color: 'var(--accent-primary)' }}
          />
          <h3 className="text-sm font-bold">Словарь ключевых терминов</h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {pack.glossary.map((item, idx) => (
            <div
              key={idx}
              data-testid={`glossary-item-${idx}`}
              className="rounded-lg border p-4"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <span
                className="font-mono-code inline-block rounded px-2 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                }}
              >
                {item.term}
              </span>
              <p
                className="mt-2 text-xs leading-relaxed sm:text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                {item.definition}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
