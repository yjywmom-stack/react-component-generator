import type { GeneratedComponent, Provider } from '../types';

export const STORAGE_KEYS = {
  apiKey: 'rcg.apiKey',
  provider: 'rcg.provider',
  promptHistory: 'rcg.promptHistory',
  components: 'rcg.components',
} as const;

export const PROMPT_HISTORY_LIMIT = 20;

// 저장된 값이 없거나 JSON이 깨졌으면 fallback을 반환한다.
export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// 용량 초과 등으로 실패해도 던지지 않고 false를 반환한다.
export function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readProvider(): Provider {
  const value = readJson<unknown>(STORAGE_KEYS.provider, 'google');
  return value === 'anthropic' || value === 'google' ? value : 'google';
}

// 공백을 제거하고, 중복은 맨 앞으로 옮기며, 최대 개수를 넘으면 오래된 항목을 버린다.
export function addPromptToHistory(history: string[], prompt: string): string[] {
  const trimmed = prompt.trim();
  if (!trimmed) return history;
  const rest = history.filter((item) => item !== trimmed);
  return [trimmed, ...rest].slice(0, PROMPT_HISTORY_LIMIT);
}

// 저장된 원본 데이터를 검증하고, createdAt을 Date로 복원한다. 형식이 맞지 않는 항목은 제외한다.
export function restoreComponents(raw: unknown): GeneratedComponent[] {
  if (!Array.isArray(raw)) return [];
  const result: GeneratedComponent[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const { id, prompt, code, createdAt } = item as Record<string, unknown>;
    if (typeof id !== 'string' || typeof prompt !== 'string' || typeof code !== 'string') continue;
    if (typeof createdAt !== 'string') continue;
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) continue;
    result.push({ id, prompt, code, createdAt: date });
  }
  return result;
}
