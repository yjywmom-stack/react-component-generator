export const PROMPT_MAX_LENGTH = 500;

export interface PromptLengthResult {
  valid: boolean;
  length: number;
  max: number;
}

// 앞뒤 공백을 제외하고, 코드 포인트 단위로 센다(한글·이모지 모두 한 글자).
export function validatePromptLength(text: string): PromptLengthResult {
  const length = [...text.trim()].length;
  return {
    valid: length <= PROMPT_MAX_LENGTH,
    length,
    max: PROMPT_MAX_LENGTH,
  };
}
