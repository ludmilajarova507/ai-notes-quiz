import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import type { FlashcardItem } from '../types/study';

interface FlashcardsViewProps {
  cards: FlashcardItem[];
  knownCardIds: string[];
  onToggleKnownCard: (cardId: string, known: boolean) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  cards,
  knownCardIds,
  onToggleKnownCard,
}) => {
  const [filterRepeatOnly, setFilterRepeatOnly] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const visibleCards = filterRepeatOnly
    ? cards.filter((card) => !knownCardIds.includes(card.id))
    : cards;

  const safeIndex =
    visibleCards.length > 0
      ? Math.min(currentIndex, visibleCards.length - 1)
      : 0;
  const activeCard = visibleCards[safeIndex] ?? null;

  const knownCount = cards.filter((c) => knownCardIds.includes(c.id)).length;
  const progressPercent =
    cards.length > 0 ? Math.round((knownCount / cards.length) * 100) : 0;

  const goPrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : visibleCards.length - 1));
  };

  const goNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) =>
      prev < visibleCards.length - 1 ? prev + 1 : 0,
    );
  };

  const markCard = (known: boolean) => {
    if (!activeCard) return;
    onToggleKnownCard(activeCard.id, known);
    setIsFlipped(false);
    if (safeIndex < visibleCards.length - 1) {
      setCurrentIndex(safeIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  return (
    <div
      data-testid="flashcards-view"
      className="space-y-5 rounded-xl border p-5 sm:p-6"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Верхняя панель прогресса и фильтра */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-sm font-bold">
            Запоминание терминов и концепций
          </span>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Выучено{' '}
            <span className="font-mono-code font-semibold">{knownCount}</span>{' '}
            из{' '}
            <span className="font-mono-code font-semibold">{cards.length}</span>{' '}
            карточек ({progressPercent}%)
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="cards-filter-all"
            onClick={() => {
              setFilterRepeatOnly(false);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className="cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: !filterRepeatOnly
                ? 'var(--accent-soft)'
                : 'var(--bg-canvas)',
              borderColor: !filterRepeatOnly
                ? 'var(--accent-border)'
                : 'var(--border-hairline)',
              color: !filterRepeatOnly
                ? 'var(--accent-primary)'
                : 'var(--text-secondary)',
            }}
          >
            Все ({cards.length})
          </button>
          <button
            type="button"
            data-testid="cards-filter-repeat"
            onClick={() => {
              setFilterRepeatOnly(true);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className="cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: filterRepeatOnly
                ? 'var(--accent-soft)'
                : 'var(--bg-canvas)',
              borderColor: filterRepeatOnly
                ? 'var(--accent-border)'
                : 'var(--border-hairline)',
              color: filterRepeatOnly
                ? 'var(--accent-primary)'
                : 'var(--text-secondary)',
            }}
          >
            Повторить ({cards.length - knownCount})
          </button>
        </div>
      </div>

      {/* Прогресс-бар карточек */}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: 'var(--status-success)',
          }}
        />
      </div>

      {!activeCard ? (
        <div
          data-testid="all-cards-known-banner"
          className="rounded-xl border p-8 text-center"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <p className="text-base font-bold">Все карточки отмечены как выученные!</p>
          <p
            className="mt-1 text-xs"
            style={{ color: 'var(--text-secondary)' }}
          >
            Отличная работа — можете вернуться ко всем карточкам или закрепить тему в квизе.
          </p>
          <button
            type="button"
            onClick={() => setFilterRepeatOnly(false)}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Показать все карточки
          </button>
        </div>
      ) : (
        <>
          {/* 3D Флеш-карточка */}
          <div className="perspective-1200">
            <div
              data-testid="flashcard-3d-card"
              data-flipped={isFlipped ? 'true' : 'false'}
              role="button"
              tabIndex={0}
              onClick={() => setIsFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
              className={`preserve-3d relative min-h-[250px] w-full cursor-pointer select-none ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Лицевая грань */}
              <div
                className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono-code rounded px-2 py-0.5 text-[11px] font-semibold uppercase"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    Вопрос · {safeIndex + 1} / {visibleCards.length}
                  </span>

                  {knownCardIds.includes(activeCard.id) && (
                    <span
                      className="font-mono-code rounded px-2 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--status-success-bg)',
                        color: 'var(--status-success)',
                      }}
                    >
                      Выучено
                    </span>
                  )}
                </div>

                <div className="my-auto py-4 text-center">
                  <p
                    data-testid="flashcard-front-text"
                    className="text-base font-bold leading-snug sm:text-lg"
                  >
                    {activeCard.front}
                  </p>
                  {activeCard.hint && (
                    <p
                      className="mt-2 text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Подсказка: {activeCard.hint}
                    </p>
                  )}
                </div>

                <div
                  className="flex items-center justify-center gap-1.5 text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Нажмите на карточку для 3D-переворота</span>
                </div>
              </div>

              {/* Оборотная грань */}
              <div
                className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono-code rounded px-2 py-0.5 text-[11px] font-semibold uppercase"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    Ответ
                  </span>
                  <span
                    className="font-mono-code text-[11px]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {safeIndex + 1} / {visibleCards.length}
                  </span>
                </div>

                <div className="my-auto py-4 text-center">
                  <p
                    data-testid="flashcard-back-text"
                    className="text-sm leading-relaxed font-medium sm:text-base"
                  >
                    {activeCard.back}
                  </p>
                </div>

                <div
                  className="text-center text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Нажмите ещё раз, чтобы вернуть вопрос
                </div>
              </div>
            </div>
          </div>

          {/* Управление карточками */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="flashcard-prev-button"
                onClick={goPrev}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <ChevronLeft className="h-4 w-4" />
                Назад
              </button>
              <button
                type="button"
                data-testid="flashcard-next-button"
                onClick={goNext}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                Далее
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="flashcard-mark-repeat"
                onClick={() => markCard(false)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Повторить
              </button>

              <button
                type="button"
                data-testid="flashcard-mark-known"
                onClick={() => markCard(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--status-success-bg)',
                  borderColor: 'var(--status-success-border)',
                  color: 'var(--status-success)',
                }}
              >
                <Check className="h-3.5 w-3.5" />
                Знаю!
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
