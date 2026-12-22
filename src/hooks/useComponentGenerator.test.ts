import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useComponentGenerator } from './useComponentGenerator';
import { STORAGE_KEYS, readJson, writeJson } from '../utils/storage';

const SAVED = [
  { id: 'c1', prompt: '카드', code: 'render(<A />);', createdAt: '2026-01-01T00:00:00.000Z' },
];

describe('useComponentGenerator 영구 저장', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('마운트 시 저장된 생성 목록을 복원한다', () => {
    writeJson(STORAGE_KEYS.components, SAVED);
    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.components).toHaveLength(1);
    expect(result.current.components[0].createdAt).toBeInstanceOf(Date);
  });

  it('삭제하면 저장소에도 반영된다', () => {
    writeJson(STORAGE_KEYS.components, SAVED);
    const { result } = renderHook(() => useComponentGenerator());
    act(() => result.current.removeComponent('c1'));
    expect(readJson(STORAGE_KEYS.components, [])).toEqual([]);
  });

  it('전체 삭제하면 저장소도 비워진다', () => {
    writeJson(STORAGE_KEYS.components, SAVED);
    const { result } = renderHook(() => useComponentGenerator());
    act(() => result.current.clearAll());
    expect(readJson(STORAGE_KEYS.components, null)).toEqual([]);
  });

  it('생성에 성공하면 프롬프트 히스토리에 추가되고 저장된다', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ code: 'render(<B />);' }),
      }),
    );
    const { result } = renderHook(() => useComponentGenerator());

    await act(async () => {
      await result.current.generate('버튼 만들어줘', undefined, 'google');
    });

    await waitFor(() => expect(result.current.promptHistory).toEqual(['버튼 만들어줘']));
    expect(readJson(STORAGE_KEYS.promptHistory, [])).toEqual(['버튼 만들어줘']);
    expect(readJson<unknown[]>(STORAGE_KEYS.components, []).length).toBe(1);
  });

  it('저장된 프롬프트 히스토리를 마운트 시 복원한다', () => {
    writeJson(STORAGE_KEYS.promptHistory, ['이전 프롬프트']);
    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.promptHistory).toEqual(['이전 프롬프트']);
  });
});
