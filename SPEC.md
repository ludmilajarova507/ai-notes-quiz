# SPEC (Technical Specification) — Конспект.AI (`ai-notes-quiz`)

## 1. Архитектура и технологический стек
Проект спроектирован как легковесное одностраничное приложение (SPA) с серверной функцией для безопасных вызовов Gemini API и мгновенного деплоя на Netlify.

- **Frontend:** React 19 + TypeScript 5 (`strict: true`) + Vite 6
- **Стилизация:** Tailwind CSS v4 + CSS-переменные дизайн-токенов (поддержка `data-theme="light"` / `data-theme="dark"`)
- **Иконки:** `lucide-react`
- **Шрифты:** Google Fonts — `Plus Jakarta Sans` (UI и текст конспекта) и `JetBrains Mono` (термины, бейджи, счётчики, код)
- **Backend / Serverless:** Netlify Functions v2 (`netlify/functions/generate.mts`) + встроенный серверный middleware Vite для локальной разработки (`vite dev`) и предпросмотра (`vite preview`) по единому маршруту `POST /api/generate`
- **AI SDK:** `@google/genai` (`>= 3.5.0`), актуальный **Interactions API** (`ai.interactions.create`), модель **`gemini-3.5-flash-lite`**, строгий JSON Structured Output + серверная валидация через `zod`
- **Хранение данных:** браузерное хранилище `localStorage` с версионированным ключом `ai_notes_quiz_library_v1` и `ai_notes_quiz_theme_v1`
- **Контроль качества:** ESLint 9 (Flat Config), TypeScript (`tsc --noEmit`), Playwright (`@playwright/test`)
- **Инфраструктура и деплой:** Git + GitHub CLI (`gh`) + Netlify CLI (`netlify-cli`)

## 2. Дизайн-система «Умный блокнот» (Linear / Notion Minimalism)

### 2.1. Цветовые токены
| Токен | Светлая тема (по умолчанию) | Тёмная тема | Назначение |
|---|---|---|---|
| `--bg-canvas` | `#FAF8F5` | `#141210` | Основной фон рабочей области |
| `--bg-sidebar` | `#F3EFE8` | `#191614` | Фон левого сайдбара библиотеки |
| `--bg-surface` | `#FFFFFF` | `#1E1B18` | Плоские карточки и панели (`1px` рамка) |
| `--bg-subtle` | `#F7F3EC` | `#26221E` | Вторичные плашки, ховеры, чипы |
| `--border-hairline` | `#E6E0D5` | `#312C27` | Чёткие границы `1px solid` |
| `--text-primary` | `#1C1917` | `#F5F2EB` | Основной графитовый/светлый текст |
| `--text-secondary` | `#57534E` | `#A8A29E` | Вторичный текст и подписи |
| `--accent-primary` | `#D97706` | `#F59E0B` | Янтарно-оранжевый акцент |
| `--accent-hover` | `#B45309` | `#D97706` | Активное состояние кнопки акцента |
| `--status-success` | `#15803D` | `#22C55E` | Верный ответ квиза / выученная карточка |
| `--status-error` | `#DC2626` | `#EF4444` | Неверный ответ квиза |

### 2.2. Анимации и интерактив
- **3D Flashcards:** контейнер с `perspective: 1200px`, карточка с `transform-style: preserve-3d`, переход `transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)` и `backface-visibility: hidden` для обеих граней.
- **Прогресс-бары:** плавная ширина `transition: width 300ms ease-out`.
- **Пошаговый лоадер ИИ:** переключение активных фаз (*«Читаем материал» → «Выделяем главное» → «Формируем квиз»*) с индикацией выполненных шагов.

## 3. Модели данных (TypeScript & Zod)

```typescript
export type StudyGoal = 'quick' | 'interview' | 'technical';
export type QuizCount = 5 | 10;

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  hint?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number; // 0..3
  explanation: string;
}

export interface GeneratedStudyPack {
  title: string;
  tldr: string;
  keyPoints: string[];
  glossary: GlossaryTerm[];
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
}

export interface SavedStudySession {
  id: string;
  createdAt: string;
  sourcePreview: string;
  goal: StudyGoal;
  quizCount: QuizCount;
  pack: GeneratedStudyPack;
  bestQuizScore: number | null; // 0..100
  knownCardIds: string[];
}
```

## 4. Спецификация API (`POST /api/generate`)

### 4.1. Запрос
```json
{
  "content": "Исходный текст конспекта или статьи (от 40 до 40000 символов)",
  "goal": "quick | interview | technical",
  "quizCount": 5
}
```

### 4.2. Вызов `gemini-3.5-flash-lite` на сервере
В модуле `src/server/generateStudyPack.ts` (используемом и в `netlify/functions/generate.mts`, и в dev/preview сервере Vite):
- Инициализируется `new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })`.
- Вызывается `ai.interactions.create`:
  - `model: "gemini-3.5-flash-lite"`
  - `system_instruction`: детальная инструкция эксперта-методиста по IT и AI с адаптацией под выбранный `goal` (`quick` / `interview` / `technical`) и строгим требованием генерировать ровно `quizCount` тестовых вопросов с 4 вариантами ответа и подробным объяснением.
  - `response_format`: `{ type: "text", mime_type: "application/json", schema: studyPackJsonSchema }`.
- Полученный `interaction.output_text` парсится и валидируется через `Zod`, каждому вопросу и карточке назначаются детерминированные `id`.

### 4.3. Коды ответа
- `200 OK`: `{ pack: GeneratedStudyPack, model: "gemini-3.5-flash-lite" }`
- `400 Bad Request`: некорректная длина текста или неверные параметры (`{ error: string }`)
- `500 / 502`: отсутствие `GEMINI_API_KEY` или ошибка внешнего API с понятным русскоязычным сообщением для пользователя.

## 5. Структура директорий проекта
```text
ai-notes-quiz/
├── PRD.md
├── SPEC.md
├── TASKS.md
├── netlify.toml
├── package.json
├── playwright.config.ts
├── vite.config.ts
├── netlify/
│   └── functions/
│       └── generate.mts          # Serverless-функция Netlify для продакшена
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css                 # Токены темы, шрифты, утилиты 3D-переворота
│   ├── types/
│   │   └── study.ts              # Типы конспекта, квиза, карточек и библиотеки
│   ├── data/
│   │   └── demoPresets.ts        # Демо-темы по AI/IT и стартовый пример конспекта
│   ├── lib/
│   │   ├── storage.ts            # CRUD и поиск в localStorage + расчёт метрик дашборда
│   │   ├── exportMarkdown.ts     # Формирование и скачивание .md файла
│   │   └── apiClient.ts          # Клиентский запрос к POST /api/generate
│   ├── server/
│   │   └── generateStudyPack.ts  # Общее ядро интеграции с gemini-3.5-flash-lite
│   └── components/
│       ├── SidebarLibrary.tsx    # Левый сайдбар с поиском, оценками и удалением
│       ├── StatsDashboard.tsx    # Верхний мини-дашборд статистики + переключатель темы
│       ├── MaterialInputPanel.tsx# Поле текста, загрузка .txt/.md, чипы демо-тем, настройки
│       ├── GenerationStepper.tsx # Живой пошаговый индикатор работы ИИ
│       ├── SummaryView.tsx       # Вкладка Конспект (TL;DR, тезисы, словарь терминов)
│       ├── FlashcardsView.tsx    # Вкладка 3D Флеш-карточек (Знаю / Повторить)
│       └── QuizView.tsx          # Вкладка Квиза (мгновенная подсветка, пояснение, экран успеха)
└── tests/
    └── e2e/
        └── study-flow.spec.ts    # Комплексные E2E-тесты Playwright
```

## 6. Конфигурация Netlify (`netlify.toml`)
- `command = "npm run build"`
- `publish = "dist"`
- `functions = "netlify/functions"`
- Прокси-редирект: `/api/*` → `/.netlify/functions/:splat` (`status = 200`), благодаря чему фронтенд всегда обращается к `/api/generate` как локально, так и в облаке Netlify.
