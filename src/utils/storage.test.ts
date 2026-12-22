import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  STORAGE_KEYS,
  readJson,
  writeJson,
  readProvider,
  addPromptToHistory,
  PROMPT_HISTORY_LIMIT,
  restoreComponents,
} from './storage';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('저장된 값이 없으면 fallback을 반환한다', () => {
    expect(readJson('missing', 'fallback')).toBe('fallback');
  });

  it('JSON이 깨져 있으면 fallback을 반환한다', () => {
    localStorage.setItem('broken', '{not json');
    expect(readJson('broken', 'fallback')).toBe('fallback');
  });

  it('writeJson으로 저장한 값을 readJson으로 그대로 읽는다', () => {
    expect(writeJson('k', { a: 1, b: ['x'] })).toBe(true);
    expect(readJson('k', null)).toEqual({ a: 1, b: ['x'] });
  });

  it('저장소 용량 초과 시 writeJson은 false를 반환하고 던지지 않는다', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota', 'QuotaExceededError');
    });
    expect(writeJson('k', 'big')).toBe(false);
  });

  it('provider가 허용되지 않은 값이면 google을 반환한다', () => {
    localStorage.setItem(STORAGE_KEYS.provider, JSON.stringify('openai'));
    expect(readProvider()).toBe('google');
  });

  it('provider가 anthropic이면 그대로 반환한다', () => {
    writeJson(STORAGE_KEYS.provider, 'anthropic');
    expect(readProvider()).toBe('anthropic');
  });
});

describe('addPromptToHistory', () => {
  it('새 프롬프트를 맨 앞에 추가한다', () => {
    expect(addPromptToHistory(['a'], 'b')).toEqual(['b', 'a']);
  });

  it('이미 있는 프롬프트는 중복 없이 맨 앞으로 옮긴다', () => {
    expect(addPromptToHistory(['a', 'b', 'c'], 'c')).toEqual(['c', 'a', 'b']);
  });

  it('앞뒤 공백을 제거한 값을 저장한다', () => {
    expect(addPromptToHistory([], '  hello  ')).toEqual(['hello']);
  });

  it('빈 문자열이나 공백만 있는 입력은 무시한다', () => {
    expect(addPromptToHistory(['a'], '   ')).toEqual(['a']);
  });

  it('최대 개수를 넘으면 오래된 항목부터 버린다', () => {
    const full = Array.from({ length: PROMPT_HISTORY_LIMIT }, (_, i) => `p${i}`);
    const next = addPromptToHistory(full, 'new');
    expect(next).toHaveLength(PROMPT_HISTORY_LIMIT);
    expect(next[0]).toBe('new');
    expect(next).not.toContain(`p${PROMPT_HISTORY_LIMIT - 1}`);
  });
});

describe('restoreComponents', () => {
  it('저장된 createdAt 문자열을 Date 객체로 복원한다', () => {
    const iso = '2026-01-02T03:04:05.000Z';
    const [restored] = restoreComponents([{ id: '1', prompt: 'p', code: 'c', createdAt: iso }]);
    expect(restored.createdAt).toBeInstanceOf(Date);
    expect(restored.createdAt.toISOString()).toBe(iso);
  });

  it('형식이 맞지 않는 항목은 제외한다', () => {
    const restored = restoreComponents([
      { id: '1', prompt: 'p', code: 'c', createdAt: '2026-01-01T00:00:00.000Z' },
      { id: 2, prompt: 'bad' },
      null,
    ]);
    expect(restored).toHaveLength(1);
    expect(restored[0].id).toBe('1');
  });

  it('배열이 아니면 빈 배열을 반환한다', () => {
    expect(restoreComponents({ not: 'array' })).toEqual([]);
  });
});
