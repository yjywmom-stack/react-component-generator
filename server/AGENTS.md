# AGENTS.md (server)

## Module Context

Bun 런타임 위에서 도는 AI API 프록시. 클라이언트의 `/api/generate`, `/api/config` 요청을 받아 Claude 또는 Gemini를 호출하고, 응답을 react-live 실행 가능 코드로 정규화한다. 프론트엔드와는 HTTP로만 통신한다.

## Tech Stack & Constraints

- 런타임: Bun. 진입점은 `Bun.serve`([server/index.ts:138](index.ts#L138)).
- HTTP 클라이언트: 내장 `fetch`만 사용한다. axios 등 외부 HTTP 라이브러리를 추가하지 않는다.
- Anthropic: Messages API, `anthropic-version: 2023-06-01` 고정([server/index.ts:74](index.ts#L74)).
- Google: `v1beta` `generateContent` 엔드포인트([server/index.ts:99](index.ts#L99)).
- 순수 함수 모듈([generator.ts](generator.ts), [fallback.ts](fallback.ts))은 부수효과가 없어야 한다. 파일 상단 주석에 명시되어 있다([generator.ts:1-2](generator.ts#L1-L2)). `Bun.serve`나 `process.env`를 여기서 쓰지 않는다.

## Implementation Patterns

- 새 provider 추가 순서: `Provider` 타입([index.ts:57](index.ts#L57)), `ENV_KEYS`([index.ts:59-62](index.ts#L59-L62)), `resolveApiKey` 사용, 요청 분기([index.ts:183-186](index.ts#L183-L186)), 에러 문구 분기([index.ts:170-172](index.ts#L170-L172)) 순으로 수정한다.
- 시스템 프롬프트 규칙([index.ts:7-49](index.ts#L7-L49))을 바꾸면 예시 코드도 같은 규칙을 따르도록 맞춘다.
- 모든 응답에 `CORS_HEADERS`를 붙인다([index.ts:51-55](index.ts#L51-L55)). 새 응답 경로를 만들 때 빠뜨리지 않는다.
- 파일명: 테스트는 `*.test.ts`, 같은 디렉토리에 둔다. 포함 패턴은 [vite.config.ts:20](../vite.config.ts#L20)에 있다.

## Testing Strategy

- 실행: `bun run test -- server`
- 순수 함수는 단위 테스트로 검증한다. 기존 예: [generator.test.ts](generator.test.ts), [fallback.test.ts](fallback.test.ts).
- 라우트([index.ts](index.ts))는 테스트가 없다. 라우트를 바꾸면 `bun run server`로 직접 요청([curl](https://curl.se) 등)해 응답 코드와 본문을 확인하고 결과를 보고한다.

## Local Golden Rules

- Do: 모델 폴백은 `withModelFallback`([fallback.ts:3-20](fallback.ts#L3-L20))을 통해서만 구현한다. 근거: Google 경로가 이 함수를 쓴다([index.ts:134-136](index.ts#L134-L136)).
- Do: 응답 텍스트는 반드시 `ensureRenderCall(stripCodeFences(text))`를 거친 뒤 반환한다([index.ts:188](index.ts#L188)). 이 경로를 우회하지 않는다.
- Don't: Anthropic 응답의 `text` 블록만 합친다([index.ts:92-95](index.ts#L92-L95)). `tool_use` 등 다른 블록을 텍스트로 가정하는 코드를 추가하지 않는다.
- Don't: `stripCodeFences`의 정규식([generator.ts:7-8](generator.ts#L7-L8))을 제거하거나 단순화하지 않는다. 모델이 코드펜스를 붙여 응답하는 경우를 처리하는 유일한 지점이다.
- Don't: 키 값을 응답 본문, 로그, 에러 메시지에 넣지 않는다. 근거: [index.ts:170-172](index.ts#L170-L172)는 환경변수 이름만 노출한다.
