# AGENTS.md (src)

## Module Context

React 19 기반 UI. 사용자 프롬프트를 받아 `/api/generate`를 호출하고, 응답 코드를 react-live로 브라우저에서 실행해 미리보기와 코드 탭을 보여 준다. 백엔드 주소를 직접 쓰지 않고 상대 경로 `/api/*`만 사용한다. 개발 시 Vite 프록시가 전달한다([vite.config.ts:9-14](../vite.config.ts#L9-L14)).

## Tech Stack & Constraints

- 미리보기: react-live. `LiveProvider`는 `noInline`으로 쓴다([components/LivePreview.tsx:14](components/LivePreview.tsx#L14)).
- 스타일: 전역 CSS 두 개를 쓴다. [index.css](index.css)는 기본 리셋과 바탕, [App.css](App.css)는 컴포넌트 스타일. CSS Modules와 CSS-in-JS를 추가하지 않는다.
- 테스트 환경은 jsdom이고 CSS는 로드하지 않는다([vite.config.ts:16-20](../vite.config.ts#L16-L20)).

## Implementation Patterns

- 상태와 API 호출은 [hooks/useComponentGenerator.ts](hooks/useComponentGenerator.ts)에 모은다. 컴포넌트에서 `fetch`를 직접 호출하지 않는다.
- 컴포넌트 파일 하나에 컴포넌트 하나를 둔다([components/](components/)).
- 미리보기 새로고침은 `key` 변경으로 리마운트한다([components/ComponentCard.tsx:17](components/ComponentCard.tsx#L17), [components/ComponentCard.tsx:70](components/ComponentCard.tsx#L70)). `useEffect` 기반 리셋으로 바꾸지 않는다.
- 생성된 코드는 `import`나 TypeScript 문법을 포함하지 않고, React는 전역으로 주어진다([server/index.ts:11](../server/index.ts#L11), [server/index.ts:20](../server/index.ts#L20)). 예시 프롬프트([components/PromptInput.tsx:8-14](components/PromptInput.tsx#L8-L14))도 이 전제를 따른다.

## Testing Strategy

- 실행: `bun run test -- src`
- 기존 패턴: [components/PromptInput.test.tsx](components/PromptInput.test.tsx). 테스트 설정은 [test/setup.ts](test/setup.ts)에 있다.
- 훅([hooks/useComponentGenerator.ts](hooks/useComponentGenerator.ts))과 미리보기 컴포넌트는 테스트가 없다. 변경 시 테스트를 추가하거나 수동 확인 결과를 보고한다.

## Local Golden Rules

- Don't: 클라이언트에서 API 키를 저장하거나 환경변수로 읽지 않는다. 키는 요청 본문으로만 전달한다([hooks/useComponentGenerator.ts:26](hooks/useComponentGenerator.ts#L26)). 근거: [App.tsx:9-10](App.tsx#L9-L10)의 placeholder 외에는 키 관련 상수가 없다.
- Don't: 미리보기 에러 표시(`LiveError`, [components/LivePreview.tsx:18](components/LivePreview.tsx#L18))를 제거하지 않는다. 생성 코드 문법 오류를 사용자가 확인하는 유일한 경로다.
- Don't: `ComponentCard`의 `key={previewKey}`([components/ComponentCard.tsx:70](components/ComponentCard.tsx#L70))를 상태 변경 방식으로 대체하지 않는다. 생성 코드 내 애니메이션 재시작이 이 방식에 의존한다.
- Do: 로딩 중에는 `isLoading`으로 생성과 재생성 버튼을 함께 막는다([components/PromptInput.tsx:53](components/PromptInput.tsx#L53), [components/ComponentCard.tsx:42](components/ComponentCard.tsx#L42)).
