# AGENTS.md

## Project Context

프롬프트로 React 컴포넌트를 생성하고 react-live로 즉시 미리보기하는 로컬 개발 도구.

Tech Stack: React 19, TypeScript, Vite 8, Bun, react-live, Vitest, Anthropic Claude API, Google Gemini API.

## Operational Commands

- 의존성 설치: `bun install`
- 개발 서버(API 3002 + Vite 5173 동시 실행): `bun run dev`
- API 서버만 실행: `bun run server`
- 전체 테스트: `bun run test`
- 단일 테스트 파일: `bun run test -- server/generator.test.ts`
- 빌드(타입체크 포함): `bun run build`
- 린트: `bun run lint`
- 패키지 매니저는 bun만 사용한다. npm, yarn, pnpm 명령과 lockfile 생성을 금지한다. (`bun.lock` 사용)

## Golden Rules

### Immutable

- API 키는 서버에서만 `process.env`로 읽는다. `VITE_` 접두사 변수나 `import.meta.env`에 키를 두지 않는다. 근거: [server/index.ts:60-61](server/index.ts#L60-L61)
- `/api/config`와 에러 응답에는 키 값을 넣지 않고 존재 여부(boolean)만 반환한다. 근거: [server/index.ts:147-157](server/index.ts#L147-L157)
- 생성 코드는 `render(...)` 호출이 있어야 react-live(`noInline`)가 그린다. 응답 정규화 단계에서 이 호출을 보장한다. 근거: [server/generator.ts:16-22](server/generator.ts#L16-L22), [server/index.ts:188](server/index.ts#L188)

### Do's & Don'ts

- Do: 모델 ID와 폴백 순서는 [server/index.ts:5](server/index.ts#L5), [server/index.ts:77](server/index.ts#L77) 두 곳에서만 관리한다.
- Do: 클라이언트 키 검사([src/App.tsx:34-37](src/App.tsx#L34-L37))와 서버 키 검사([server/index.ts:169-174](server/index.ts#L169-L174))를 함께 유지한다. 한쪽만 남기지 않는다.
- Don't: Gemini 호출 URL에 키를 쿼리로 붙이는 방식([server/index.ts:99](server/index.ts#L99))을 새 코드에 복제하지 않는다. URL 전체를 로그에 남기지 않는다.
- Don't: 에러 분류를 메시지 부분 문자열 매칭([server/index.ts:194](server/index.ts#L194), [server/index.ts:201](server/index.ts#L201))에 더 의존하지 않는다. 에러 메시지에 상태 코드를 포함하는 기존 형식([server/index.ts:85](server/index.ts#L85), [server/index.ts:112](server/index.ts#L112))을 유지한다.
- Don't: API 서버를 Node로 실행하지 않는다. `Bun.serve`를 쓰므로 Bun 런타임 전용이다. 근거: [server/index.ts:138-139](server/index.ts#L138-L139)

## Team Rules (코드 분석 기반)

- Asymmetry: Google 경로에만 모델 폴백과 `MAX_TOKENS` 처리가 있다. 근거: [server/index.ts:123-125](server/index.ts#L123-L125), [server/index.ts:134-136](server/index.ts#L134-L136). Anthropic 경로는 응답 잘림을 확인하지 않는다. [server/index.ts:92-95](server/index.ts#L92-L95). Anthropic 경로를 고칠 때 같은 처리가 필요한지 먼저 검토한다.
- Test Boundary: 테스트는 순수 함수([server/generator.ts](server/generator.ts), [server/fallback.ts](server/fallback.ts))와 [src/components/PromptInput.tsx](src/components/PromptInput.tsx)에만 있다. 라우트([server/index.ts](server/index.ts))와 [src/hooks/useComponentGenerator.ts](src/hooks/useComponentGenerator.ts)는 테스트가 없다. 이 영역을 바꾸면 테스트를 추가하거나 수동 검증 결과를 보고한다.
- Hard Constraint: Vite 프록시 대상 포트([vite.config.ts:11](vite.config.ts#L11))와 서버 포트([server/index.ts:139](server/index.ts#L139))는 3002로 함께 맞춰져 있다. 하나만 바꾸지 않는다.
- Double Defense: 클라이언트와 서버 양쪽에서 키 누락을 막는다. 근거는 Do's 항목 참조.
- Security Boundary: CORS가 `*`로 열려 있다([server/index.ts:52](server/index.ts#L52)). 이 서버는 로컬 개발 전용이며, 외부 배포 전에는 출처 제한과 키 입력 경로를 다시 검토해야 한다.

## Standards & References

- 코드 스타일: `bun run lint`를 통과해야 한다.
- 커밋: `타입: 요약` 형식, 요약은 한국어. 타입은 feat, fix, refactor, chore. 상세 절차는 `.claude/skills/commit/SKILL.md`를 따른다.
- Maintenance Policy: 이 문서와 코드가 어긋나면 임의로 고치지 말고 업데이트를 제안한다.

## Context Map

- **[서버 API 프록시 (Bun)](server/AGENTS.md)** — AI API 호출, 응답 정규화, provider 추가 작업 시.
- **[프론트엔드 UI (React/react-live)](src/AGENTS.md)** — 컴포넌트, 상태 훅, 미리보기 작업 시.
