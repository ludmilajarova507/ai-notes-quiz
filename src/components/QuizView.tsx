import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { QuizQuestion } from '../types/study';

interface QuizViewProps {
  questions: QuizQuestion[];
  bestScore: number | null;
  onCompleteQuiz: (scorePercent: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizView: React.FC<QuizViewProps> = ({
  questions,
  bestScore,
  onCompleteQuiz,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const currentQuestion = questions[currentIndex];
  const hasAnswered = selectedOption !== null;

  const handleSelectOption = (optionIndex: number) => {
    if (hasAnswered) return;
    setSelectedOption(optionIndex);
  };

  const handleNext = () => {
    if (selectedOption === null) return;
    const updatedAnswers = [...answers, selectedOption];
    setAnswers(updatedAnswers);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      const correctCount = updatedAnswers.reduce((acc, answerIdx, qIdx) => {
        return acc + (questions[qIdx]?.correctIndex === answerIdx ? 1 : 0);
      }, 0);
      const scorePercent = Math.round((correctCount / questions.length) * 100);
      setIsFinished(true);
      onCompleteQuiz(scorePercent);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setIsFinished(false);
  };

  if (isFinished) {
    const correctTotal = answers.reduce((acc, ans, idx) => {
      return acc + (questions[idx]?.correctIndex === ans ? 1 : 0);
    }, 0);
    const finalScore = Math.round((correctTotal / questions.length) * 100);
    const isHighSuccess = finalScore >= 80;

    return (
      <section
        data-testid="quiz-result-screen"
        className="space-y-6 rounded-xl border p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: isHighSuccess
            ? 'var(--accent-border)'
            : 'var(--border-hairline)',
        }}
      >
        <div className="text-center">
          <div
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border"
            style={{
              backgroundColor: isHighSuccess
                ? 'var(--accent-soft)'
                : 'var(--bg-subtle)',
              borderColor: isHighSuccess
                ? 'var(--accent-border)'
                : 'var(--border-hairline)',
              color: 'var(--accent-primary)',
            }}
          >
            {isHighSuccess ? (
              <Trophy className="h-8 w-8" />
            ) : (
              <Award className="h-8 w-8" />
            )}
          </div>

          {isHighSuccess && (
            <span
              data-testid="quiz-high-score-badge"
              className="font-mono-code mb-2 inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--status-success-bg)',
                borderColor: 'var(--status-success-border)',
                color: 'var(--status-success)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Блестящий результат! Тема отлично усвоена
            </span>
          )}

          <h3 className="mt-1 text-2xl font-bold">
            Ваш результат:{' '}
            <span
              data-testid="quiz-final-score"
              className="font-mono-code"
              style={{ color: 'var(--accent-primary)' }}
            >
              {finalScore}%
            </span>
          </h3>
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Правильных ответов: {correctTotal} из {questions.length}
            {bestScore !== null ? ` · Лучший результат: ${Math.max(bestScore, finalScore)}%` : ''}
          </p>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            data-testid="quiz-restart-button"
            onClick={handleRestart}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Пройти квиз ещё раз
          </button>
        </div>
      </section>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  const progressPercent = Math.round(
    ((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100,
  );

  return (
    <section
      data-testid="quiz-view"
      className="space-y-5 rounded-xl border p-5 sm:p-6"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Шапка прогресса квиза */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle
            className="h-4 w-4"
            style={{ color: 'var(--accent-primary)' }}
          />
          <span
            data-testid="quiz-progress-label"
            className="font-mono-code text-xs font-semibold"
          >
            Вопрос {currentIndex + 1} из {questions.length}
          </span>
        </div>

        {bestScore !== null && (
          <span
            className="font-mono-code rounded px-2 py-0.5 text-xs"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            Рекорд: {bestScore}%
          </span>
        )}
      </div>

      <div
        className="h-1.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: 'var(--accent-primary)',
          }}
        />
      </div>

      {/* Текст вопроса */}
      <h3
        data-testid="quiz-question-text"
        className="pt-1 text-base font-bold leading-snug sm:text-lg"
      >
        {currentQuestion.question}
      </h3>

      {/* Варианты ответов с мгновенной подсветкой */}
      <div className="space-y-2.5">
        {currentQuestion.options.map((optionText, idx) => {
          const isCorrectOption = idx === currentQuestion.correctIndex;
          const isChosen = idx === selectedOption;

          let bg = 'var(--bg-canvas)';
          let border = 'var(--border-hairline)';
          let textColor = 'var(--text-primary)';
          let stateAttr = 'idle';

          if (hasAnswered) {
            if (isCorrectOption) {
              bg = 'var(--status-success-bg)';
              border = 'var(--status-success-border)';
              textColor = 'var(--status-success)';
              stateAttr = 'correct';
            } else if (isChosen && !isCorrectOption) {
              bg = 'var(--status-error-bg)';
              border = 'var(--status-error-border)';
              textColor = 'var(--status-error)';
              stateAttr = 'wrong';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              data-testid={`quiz-option-${idx}`}
              data-answer-state={stateAttr}
              disabled={hasAnswered}
              onClick={() => handleSelectOption(idx)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors disabled:cursor-default"
              style={{
                backgroundColor: bg,
                borderColor: border,
                color: textColor,
              }}
            >
              <div className="flex items-start gap-3">
                <span
                  className="font-mono-code mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold"
                  style={{
                    borderColor: border,
                    backgroundColor: 'var(--bg-surface)',
                  }}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="leading-relaxed font-medium">{optionText}</span>
              </div>

              {hasAnswered && isCorrectOption && (
                <CheckCircle2
                  className="h-5 w-5 shrink-0"
                  style={{ color: 'var(--status-success)' }}
                />
              )}
              {hasAnswered && isChosen && !isCorrectOption && (
                <XCircle
                  className="h-5 w-5 shrink-0"
                  style={{ color: 'var(--status-error)' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Мгновенное пояснение от ИИ после клика */}
      {hasAnswered && (
        <div
          data-testid="quiz-ai-explanation"
          className="space-y-3 rounded-xl border p-4"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--accent-border)',
          }}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <Sparkles
              className="h-3.5 w-3.5"
              style={{ color: 'var(--accent-primary)' }}
            />
            <span style={{ color: 'var(--accent-primary)' }}>
              Пояснение ИИ:
            </span>
          </div>
          <p
            className="text-xs leading-relaxed sm:text-sm"
            style={{ color: 'var(--text-primary)' }}
          >
            {currentQuestion.explanation}
          </p>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              data-testid="quiz-next-button"
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <span>
                {currentIndex < questions.length - 1
                  ? 'Следующий вопрос'
                  : 'Завершить и показать итог'}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
