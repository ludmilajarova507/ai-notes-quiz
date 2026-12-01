# Конспект.AI — Умный конспект, 3D-карточки и Квиз-генератор

Веб-приложение в эстетике умного блокнота (Linear / Notion) для студентов и разработчиков в сфере AI и IT. За несколько секунд превращает лекции, конспекты и `.txt`/`.md` файлы в структурированную выжимку (TL;DR + тезисы + словарь терминов), двусторонние 3D флеш-карточки и интерактивный квиз с мгновенным объяснением ответов на базе модели **`gemini-3.1-flash-lite`**.

## Стек технологий
- **Frontend:** React 19, TypeScript (`strict`), Vite 6, Tailwind CSS v4, Lucide Icons
- **Backend (Serverless):** Netlify Functions v2 (`netlify/functions/generate.mts`) + локальный Vite middleware (`/api/generate`)
- **AI SDK:** `@google/genai` (`>= 3.5.0`), Interactions API (`ai.interactions.create`), модель `gemini-3.1-flash-lite`, JSON Structured Output + `Zod`
- **Хранение и экспорт:** `localStorage` (библиотека конспектов, поиск, прогресс карточек и лучший балл квиза) + экспорт в `.md`
- **Тестирование и контроль качества:** ESLint 9, TypeScript (`tsc --noEmit`), Playwright E2E

## Быстрый старт

```bash
npm install
cp .env.example .env
# Укажите GEMINI_API_KEY=... в файле .env
npm run dev
```

## Скрипты проверки и тестирования

```bash
npm run lint        # Проверка линтером ESLint
npm run typecheck   # Проверка типов TypeScript
npm run build       # Production-сборка в dist/
npm run test:e2e    # Запуск E2E-тестов Playwright
```
