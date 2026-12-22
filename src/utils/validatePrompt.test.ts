import { describe, it, expect } from 'vitest';
import { validatePromptLength, PROMPT_MAX_LENGTH } from './validatePrompt';

describe('validatePromptLength', () => {
  it('최대 길이는 500자다', () => {
    expect(PROMPT_MAX_LENGTH).toBe(500);
  });

  it('500자 이하이면 유효하다', () => {
    expect(validatePromptLength('a'.repeat(500)).valid).toBe(true);
  });

  it('501자이면 유효하지 않다', () => {
    expect(validatePromptLength('a'.repeat(501)).valid).toBe(false);
  });

  it('한글도 한 글자로 센다', () => {
    expect(validatePromptLength('가'.repeat(500)).valid).toBe(true);
    expect(validatePromptLength('가'.repeat(501)).valid).toBe(false);
  });

  it('이모지(서로게이트 쌍)도 한 글자로 센다', () => {
    expect(validatePromptLength('😀'.repeat(500)).valid).toBe(true);
    expect(validatePromptLength('😀'.repeat(501)).valid).toBe(false);
  });

  it('앞뒤 공백은 길이에서 제외한다', () => {
    expect(validatePromptLength(`  ${'a'.repeat(500)}  `).valid).toBe(true);
  });

  it('결과에 현재 글자 수와 최대 길이를 담는다', () => {
    expect(validatePromptLength('abc')).toEqual({ valid: true, length: 3, max: 500 });
  });
});
