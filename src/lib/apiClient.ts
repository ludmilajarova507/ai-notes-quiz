import type {
  GeneratedStudyPack,
  QuizCount,
  StudyGoal,
} from '../types/study';

interface GenerateApiResponse {
  pack?: GeneratedStudyPack;
  model?: string;
  error?: string;
}

export async function requestStudyPackGeneration(params: {
  content: string;
  goal: StudyGoal;
  quizCount: QuizCount;
}): Promise<{ pack: GeneratedStudyPack; model: string }> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  let payload: GenerateApiResponse | null = null;
  try {
    payload = (await response.json()) as GenerateApiResponse;
  } catch {
    throw new Error('Сервер вернул некорректный формат ответа.');
  }

  if (!response.ok || !payload?.pack) {
    throw new Error(
      payload?.error ||
        `Ошибка генерации конспекта (HTTP ${response.status})`,
    );
  }

  return {
    pack: payload.pack,
    model: payload.model ?? 'gemini-3.5-flash-lite',
  };
}
