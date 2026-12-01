import { expect, test } from '@playwright/test';

test.describe('Конспект.AI — Комплексные E2E сценарии', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
  });

  test('Светлая тема по умолчанию и сохранение переключения на тёмную тему', async ({
    page,
  }) => {
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.getByTestId('theme-toggle-button').click();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.getByTestId('theme-toggle-button').click();
    await expect(html).toHaveAttribute('data-theme', 'light');
  });

  test('Демо-тема, конспект, 3D-переворот карточек, квиз с подсветкой, поиск и скачивание .md', async ({
    page,
  }) => {
    // 1. Открытие готовой демо-темы по RAG в один клик
    await page.getByTestId('preset-instant-rag-architecture').click();

    await expect(page.getByTestId('study-pack-workspace')).toBeVisible();
    await expect(page.getByTestId('active-pack-title')).toContainText('RAG');
    await expect(page.getByTestId('summary-tldr')).toBeVisible();
    await expect(page.getByTestId('metric-topics-count')).toHaveText('1');

    // 2. Переход во вкладку 3D флеш-карточек и проверка переворота + отметки «Знаю!»
    await page.getByTestId('tab-flashcards').click();
    const card3d = page.getByTestId('flashcard-3d-card');
    await expect(card3d).toHaveAttribute('data-flipped', 'false');
    await card3d.click();
    await expect(card3d).toHaveAttribute('data-flipped', 'true');

    await page.getByTestId('flashcard-mark-known').click();
    await expect(page.getByTestId('metric-known-cards')).toHaveText('1');

    // 3. Прохождение пошагового квиза с мгновенной подсветкой и пояснением ИИ
    await page.getByTestId('tab-quiz').click();
    await expect(page.getByTestId('quiz-progress-label')).toContainText(
      'Вопрос 1 из 5',
    );

    // В демо-теме RAG правильные ответы: [0, 1, 1, 1, 1]
    const ragCorrectIndices = [0, 1, 1, 1, 1];
    for (let i = 0; i < ragCorrectIndices.length; i++) {
      const option = page.getByTestId(`quiz-option-${ragCorrectIndices[i]}`);
      await option.click();
      await expect(option).toHaveAttribute('data-answer-state', 'correct');
      await expect(page.getByTestId('quiz-ai-explanation')).toBeVisible();
      await page.getByTestId('quiz-next-button').click();
    }

    // Проверка финального экрана успеха при 100%
    await expect(page.getByTestId('quiz-result-screen')).toBeVisible();
    await expect(page.getByTestId('quiz-final-score')).toHaveText('100%');
    await expect(page.getByTestId('quiz-high-score-badge')).toBeVisible();
    await expect(page.getByTestId('metric-avg-score')).toHaveText('100%');

    // 4. Поиск по библиотеке в левом сайдбаре
    const searchInput = page.getByTestId('library-search-input');
    await searchInput.fill('Chunking');
    await expect(
      page.getByTestId('sidebar-library').getByText('Архитектура RAG'),
    ).toBeVisible();

    await searchInput.fill('несуществующийтермин123');
    await expect(
      page.getByTestId('sidebar-library').getByText('По запросу ничего не найдено'),
    ).toBeVisible();
    await searchInput.fill('');

    // 5. Экспорт и скачивание .md файла
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-markdown-button').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.md$/);
  });

  test('Загрузка .md файла, выбор настроек, живой лоадер и генерация через /api/generate', async ({
    page,
  }) => {
    let capturedBody: Record<string, unknown> | null = null;

    await page.route('**/api/generate', async (route) => {
      capturedBody = route.request().postDataJSON() as Record<string, unknown>;
      await new Promise((resolve) => setTimeout(resolve, 400));
      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify({
          model: 'gemini-3.5-flash-lite',
          pack: {
            title: 'Конспект по TypeScript Generics',
            tldr: 'Дженерики позволяют писать переиспользуемые функции и типы с сохранением строгой проверки на этапе компиляции.',
            keyPoints: [
              'Параметры типа объявляются в угловых скобках <T>.',
              'Ограничения (constraints) задаются через ключевое слово extends.',
              'Утилитарные типы Partial<T> и Pick<T, K> построены поверх дженериков.',
            ],
            glossary: [
              {
                term: 'Generic Constraint',
                definition: 'Ограничение допустимого множества типов через T extends Base.',
              },
              {
                term: 'Type Inference',
                definition: 'Автоматический вывод аргумента типа компилятором по переданному значению.',
              },
            ],
            flashcards: [
              {
                id: 'card-1',
                front: 'Зачем использовать <T> вместо any?',
                back: 'Дженерик сохраняет связь между входным и выходным типом без потери типобезопасности.',
              },
              {
                id: 'card-2',
                front: 'Как ограничить параметр типа объектом с полем id?',
                back: 'Использовать запись <T extends { id: string }>.',
              },
              {
                id: 'card-3',
                front: 'Что делает встроенный тип Readonly<T>?',
                back: 'Делает все свойства типа T доступными только для чтения.',
              },
            ],
            quiz: [
              {
                id: 'quiz-1',
                question: 'Какое ключевое слово задаёт ограничение для дженерика в TypeScript?',
                options: ['implements', 'extends', 'typeof', 'infer'],
                correctIndex: 1,
                explanation: 'Ключевое слово extends ограничивает допустимую форму типа T.',
              },
              {
                id: 'quiz-2',
                question: 'В чём главное преимущество дженериков перед типом any?',
                options: [
                  'Ускоряют сетевые запросы',
                  'Сохраняют строгую проверку типов для разных входных данных',
                  'Удаляют CSS из сборки',
                  'Заменяют среду выполнения Node.js',
                ],
                correctIndex: 1,
                explanation: 'Дженерики обеспечивают переиспользуемость кода без отключения проверки типов.',
              },
              {
                id: 'quiz-3',
                question: 'Что возвращает Partial<User>?',
                options: [
                  'Тип со всеми необязательными полями User',
                  'Массив пользователей',
                  'Строковое представление типа',
                  'Пустой интерфейс',
                ],
                correctIndex: 0,
                explanation: 'Partial добавляет модификатор ? ко всем свойствам переданного типа.',
              },
            ],
          },
        }),
      });
    });

    const markdownSample = Buffer.from(
      '# Лекция: TypeScript Generics\nДженерики (обобщения) в TypeScript позволяют создавать компоненты и функции, работающие с различными типами данных без потери строгой типизации.',
      'utf-8',
    );

    await page.getByTestId('file-upload-input').setInputFiles({
      name: 'ts-generics.md',
      mimeType: 'text/markdown',
      buffer: markdownSample,
    });

    await expect(page.getByTestId('uploaded-file-badge')).toContainText(
      'ts-generics.md',
    );
    await page.getByTestId('goal-option-interview').click();
    await page.getByTestId('quiz-count-10').click();

    await page.getByTestId('generate-submit-button').click();

    // Проверка отображения пошагового индикатора этапов во время работы ИИ
    await expect(page.getByTestId('generation-stepper')).toBeVisible();

    // Проверка сгенерированного конспекта
    await expect(page.getByTestId('active-pack-title')).toHaveText(
      'Конспект по TypeScript Generics',
    );
    expect(capturedBody).toMatchObject({
      goal: 'interview',
      quizCount: 10,
    });

    // Проверка подсветки НЕВЕРНОГО ответа в квизе
    await page.getByTestId('tab-quiz').click();
    await page.getByTestId('quiz-option-0').click();
    await expect(page.getByTestId('quiz-option-0')).toHaveAttribute(
      'data-answer-state',
      'wrong',
    );
    await expect(page.getByTestId('quiz-option-1')).toHaveAttribute(
      'data-answer-state',
      'correct',
    );
  });

  test('Серверный маршрут POST /api/generate отклоняет слишком короткий текст (HTTP 400)', async ({
    request,
  }) => {
    const response = await request.post('/api/generate', {
      data: {
        content: 'Слишком коротко',
        goal: 'quick',
        quizCount: 5,
      },
    });
    expect(response.status()).toBe(400);
    const json = (await response.json()) as { error?: string };
    expect(json.error).toContain('40 символов');
  });

  test('Реальная живая генерация через модель gemini-3.5-flash-lite без моков', async ({
    page,
  }) => {
    test.setTimeout(60000);

    await page
      .getByTestId('material-textarea')
      .fill(
        'HTTP caching в веб-разработке позволяет браузерам и CDN повторно использовать ранее загруженные ответы сервера. Заголовок Cache-Control с директивой max-age задаёт время свежести ресурса в секундах, а заголовок ETag содержит контрольный идентификатор версии файла для условного запроса If-None-Match и получения лёгкого ответа 304 Not Modified.',
      );

    await page.getByTestId('goal-option-quick').click();
    await page.getByTestId('quiz-count-5').click();
    await page.getByTestId('generate-submit-button').click();

    await expect(page.getByTestId('study-pack-workspace')).toBeVisible({
      timeout: 45000,
    });
    await expect(page.getByTestId('summary-tldr')).not.toBeEmpty();

    await page.getByTestId('tab-quiz').click();
    await expect(page.getByTestId('quiz-progress-label')).toContainText(
      'Вопрос 1 из 5',
    );
  });
});
