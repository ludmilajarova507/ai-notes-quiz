import type { SavedStudySession, StudyGoal } from '../types/study';

const GOAL_NAMES: Record<StudyGoal, string> = {
  quick: 'Быстро понять суть',
  interview: 'Подготовка к собеседованию',
  technical: 'Технический разбор',
};

export function slugifyFilename(title: string): string {
  const normalized = title
    .toLowerCase()
    .trim()
    .replace(/[^a-zа-яё0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  return normalized ? `${normalized}.md` : 'konspekt-ai.md';
}

export function buildStudyPackMarkdown(session: SavedStudySession): string {
  const { pack, goal, createdAt, bestQuizScore } = session;
  const formattedDate = new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
  }).format(new Date(createdAt));

  const lines: string[] = [
    `# ${pack.title}`,
    '',
    `> **Режим разбора:** ${GOAL_NAMES[goal]} | **Дата:** ${formattedDate}${
      bestQuizScore !== null ? ` | **Лучший результат квиза:** ${bestQuizScore}%` : ''
    }`,
    '',
    '## Краткая выжимка (TL;DR)',
    '',
    pack.tldr,
    '',
    '## Главные тезисы',
    '',
    ...pack.keyPoints.map((point, idx) => `${idx + 1}. ${point}`),
    '',
    '## Словарь ключевых терминов',
    '',
    ...pack.glossary.map((item) => `- **\`${item.term}\`** — ${item.definition}`),
    '',
    '## Карточки для запоминания',
    '',
    ...pack.flashcards.flatMap((card, idx) => [
      `### Карточка ${idx + 1}: ${card.front}`,
      `- **Ответ:** ${card.back}`,
      '',
    ]),
    '## Вопросы для самопроверки (Квиз)',
    '',
    ...pack.quiz.flatMap((q, idx) => [
      `### ${idx + 1}. ${q.question}`,
      ...q.options.map(
        (opt, optIdx) =>
          `- [${optIdx === q.correctIndex ? 'x' : ' '}] ${opt}`,
      ),
      `- *Пояснение ИИ:* ${q.explanation}`,
      '',
    ]),
  ];

  return lines.join('\n');
}

export function downloadStudyPackMarkdown(session: SavedStudySession): void {
  const markdown = buildStudyPackMarkdown(session);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = slugifyFilename(session.pack.title);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
