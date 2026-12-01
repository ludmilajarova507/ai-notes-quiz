import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import type {
  GeneratedStudyPack,
  QuizCount,
  StudyGoal,
} from '../types/study';

export const GEMINI_MODEL_ID = 'gemini-3.5-flash-lite';

export const GenerateRequestSchema = z.object({
  content: z
    .string()
    .trim()
    .min(40, 'Текст материала должен содержать не менее 40 символов')
    .max(40000, 'Текст материала слишком длинный (максимум 40 000 символов)'),
  goal: z.enum(['quick', 'interview', 'technical']),
  quizCount: z.union([z.literal(5), z.literal(10)]),
});

const RawStudyPackSchema = z.object({
  title: z.string().min(3),
  tldr: z.string().min(15),
  keyPoints: z.array(z.string().min(5)).min(3).max(10),
  glossary: z
    .array(
      z.object({
        term: z.string().min(1),
        definition: z.string().min(5),
      }),
    )
    .min(2)
    .max(12),
  flashcards: z
    .array(
      z.object({
        front: z.string().min(3),
        back: z.string().min(3),
        hint: z.string().optional(),
      }),
    )
    .min(3)
    .max(12),
  quiz: z
    .array(
      z.object({
        question: z.string().min(5),
        options: z.array(z.string().min(1)).length(4),
        correctIndex: z.number().int().min(0).max(3),
        explanation: z.string().min(5),
      }),
    )
    .min(3)
    .max(12),
});

function buildStudyPackJsonSchema(quizCount: QuizCount) {
  return {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        description: 'Краткий и ёмкий заголовок конспекта на русском языке.',
      },
      tldr: {
        type: 'string',
        description:
          'Краткая выжимка (TL;DR) из 2–4 предложений, передающая главную суть материала.',
      },
      keyPoints: {
        type: 'array',
        description: 'Список из 4–7 главных тезисов материала по пунктам.',
        minItems: 4,
        maxItems: 7,
        items: { type: 'string' },
      },
      glossary: {
        type: 'array',
        description: 'Словарь из 3–6 ключевых терминов с точными определениями.',
        minItems: 3,
        maxItems: 6,
        items: {
          type: 'object',
          properties: {
            term: {
              type: 'string',
              description: 'Название термина или концепции.',
            },
            definition: {
              type: 'string',
              description: 'Понятное и точное определение термина.',
            },
          },
          required: ['term', 'definition'],
        },
      },
      flashcards: {
        type: 'array',
        description: 'Набор из 4–6 двусторонних флеш-карточек для запоминания.',
        minItems: 4,
        maxItems: 6,
        items: {
          type: 'object',
          properties: {
            front: {
              type: 'string',
              description: 'Вопрос или термин на лицевой стороне карточки.',
            },
            back: {
              type: 'string',
              description: 'Развёрнутый, но лаконичный ответ на обороте.',
            },
            hint: {
              type: 'string',
              description: 'Короткая подсказка без прямого раскрытия ответа.',
            },
          },
          required: ['front', 'back'],
        },
      },
      quiz: {
        type: 'array',
        description: `Проверочный тест ровно из ${quizCount} вопросов, в каждом строго 4 варианта ответа.`,
        minItems: quizCount,
        maxItems: quizCount,
        items: {
          type: 'object',
          properties: {
            question: { type: 'string', description: 'Формулировка вопроса.' },
            options: {
              type: 'array',
              description:
                'Строго 4 разных варианта ответа (A, B, C, D), только один верный.',
              minItems: 4,
              maxItems: 4,
              items: { type: 'string' },
            },
            correctIndex: {
              type: 'integer',
              description: 'Индекс правильного ответа от 0 до 3.',
            },
            explanation: {
              type: 'string',
              description:
                'Краткое объяснение, почему правильный ответ верен, а остальные ошибочны.',
            },
          },
          required: ['question', 'options', 'correctIndex', 'explanation'],
        },
      },
    },
    required: ['title', 'tldr', 'keyPoints', 'glossary', 'flashcards', 'quiz'],
  };
}

function buildSystemInstruction(goal: StudyGoal, quizCount: QuizCount): string {
  const goalGuidance: Record<StudyGoal, string> = {
    quick:
      'Фокус «Быстро понять суть»: объясняй ясно, структурно и без воды, выделяя практический смысл.',
    interview:
      'Фокус «Подготовка к собеседованию»: акцентируй внимание на тонкостях, подводных камнях и проверочных вопросах уровня IT/AI-интервью.',
    technical:
      'Фокус «Технический разбор»: детально раскрой архитектуру, алгоритмы, ограничения и точную инженерную терминологию.',
  };

  return [
    'Ты — старший методист и практикующий AI/IT-инженер.',
    'Проанализируй учебный материал пользователя и сформируй обучающий набор строго на русском языке (технические термины в скобках или коде можно оставлять на английском).',
    goalGuidance[goal],
    `Сгенерируй РОВНО ${quizCount} тестовых вопросов в массиве quiz. В каждом вопросе должно быть ровно 4 варианта ответа (options) и точный индекс правильного варианта (correctIndex от 0 до 3).`,
    'Опирайся строго на факты из исходного текста и общепринятые инженерные знания по теме текста, не выдумывай несуществующие API.',
  ].join('\n');
}

export async function generateStudyPackFromGemini(params: {
  content: string;
  goal: StudyGoal;
  quizCount: QuizCount;
  apiKey?: string;
}): Promise<GeneratedStudyPack> {
  const resolvedKey =
    params.apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  if (!resolvedKey) {
    throw new Error(
      'На сервере не задан ключ GEMINI_API_KEY. Добавьте его в .env или переменные окружения Netlify.',
    );
  }

  const ai = new GoogleGenAI({ apiKey: resolvedKey });

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL_ID,
    system_instruction: buildSystemInstruction(params.goal, params.quizCount),
    input: params.content,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: buildStudyPackJsonSchema(params.quizCount),
    },
  });

  const rawText = interaction.output_text;
  if (!rawText) {
    throw new Error('Модель gemini-3.5-flash-lite вернула пустой ответ.');
  }

  const parsedJson: unknown = JSON.parse(rawText);
  const validated = RawStudyPackSchema.parse(parsedJson);

  return {
    title: validated.title,
    tldr: validated.tldr,
    keyPoints: validated.keyPoints,
    glossary: validated.glossary,
    flashcards: validated.flashcards.map((card, idx) => ({
      id: `card-${idx + 1}`,
      front: card.front,
      back: card.back,
      hint: card.hint,
    })),
    quiz: validated.quiz.slice(0, params.quizCount).map((q, idx) => ({
      id: `quiz-${idx + 1}`,
      question: q.question,
      options: [
        q.options[0],
        q.options[1],
        q.options[2],
        q.options[3],
      ],
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    })),
  };
}

export async function handleGeneratePost(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Метод не поддерживается. Используйте POST.' }),
      {
        status: 405,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      },
    );
  }

  try {
    const body: unknown = await req.json();
    const parsedInput = GenerateRequestSchema.safeParse(body);

    if (!parsedInput.success) {
      const firstIssue =
        parsedInput.error.issues[0]?.message || 'Некорректные входные данные';
      return new Response(JSON.stringify({ error: firstIssue }), {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    const pack = await generateStudyPackFromGemini(parsedInput.data);

    return new Response(
      JSON.stringify({
        pack,
        model: GEMINI_MODEL_ID,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      },
    );
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Не удалось сгенерировать конспект через Gemini API';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
}
