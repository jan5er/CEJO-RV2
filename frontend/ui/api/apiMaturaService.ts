import { requestJson } from './api';
import type {
  MaturaCategories,
  MaturaCategory,
  MaturaQuestion,
  MaturaQuestionsRequest,
  MaturaQuestionsResponse,
} from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isCategory = (value: unknown): value is MaturaCategory =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  typeof value.count === 'number';

const isQuestion = (value: unknown): value is MaturaQuestion =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.year === 'number' &&
  typeof value.season === 'string' &&
  typeof value.pola === 'number' &&
  typeof value.number === 'number' &&
  typeof value.points === 'number' &&
  typeof value.prompt === 'string' &&
  Array.isArray(value.images) &&
  Array.isArray(value.sources) &&
  Array.isArray(value.answer);

export const getMaturaCategories = async (signal?: AbortSignal): Promise<MaturaCategories> => {
  const data = await requestJson('/matura/categories', { signal });
  if (
    !isRecord(data) ||
    typeof data.total !== 'number' ||
    typeof data.sessions !== 'number' ||
    !Array.isArray(data.topics) ||
    !data.topics.every(isCategory) ||
    !Array.isArray(data.regions) ||
    !data.regions.every(isCategory)
  ) {
    throw new TypeError('API returned invalid matura categories');
  }
  return data as unknown as MaturaCategories;
};

export const getMaturaQuestions = async (
  { count, topics, regions }: MaturaQuestionsRequest,
  signal?: AbortSignal,
): Promise<MaturaQuestionsResponse> => {
  const params = new URLSearchParams({ count: String(count) });
  if (topics.length > 0) params.set('topics', topics.join(','));
  if (regions.length > 0) params.set('regions', regions.join(','));
  const data = await requestJson(`/matura/questions?${params}`, { signal });
  if (
    !isRecord(data) ||
    typeof data.available !== 'number' ||
    !Array.isArray(data.questions) ||
    !data.questions.every(isQuestion)
  ) {
    throw new TypeError('API returned invalid matura questions');
  }
  return data as unknown as MaturaQuestionsResponse;
};
