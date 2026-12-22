---
name: create_pr
description: 현재 브랜치의 변경사항으로 GitHub Pull Request를 생성한다. 프로젝트 언어에 맞는 템플릿(한국어/영어)을 골라 제목과 본문을 작성한다. "PR 만들어줘", "PR 생성", "create PR" 요청 시 사용한다.
context: fork
---

# create_pr

현재 브랜치의 변경사항을 분석해 GitHub PR을 만든다. 이 스킬은 subagent에서 실행되므로, 결과는 PR URL과 요약으로 반환한다.

## 절차

### 1. 사전 확인
- `git rev-parse --is-inside-work-tree`로 git 저장소인지 확인한다.
- `gh auth status`로 GitHub 인증을 확인한다. 실패하면 PR을 만들지 말고 인증 필요를 알린다.
- 현재 브랜치가 `main`/`master`이면 PR을 만들지 않는다. 작업 브랜치를 먼저 만들자고 알린다.
- 커밋되지 않은 변경이 있으면 PR에 포함되지 않음을 알리고, 계속 진행할지 확인한다.

### 2. 프로젝트 언어 판단
아래 순서로 한 가지를 고른다.
1. 사용자가 언어를 직접 지정했으면 그것을 따른다.
2. 기본 브랜치의 `README.md` 주 언어가 한국어이면 한국어 템플릿을 쓴다. 영어이면 영어 템플릿을 쓴다.
3. 1, 2로 정해지지 않으면 최근 커밋 메시지 언어를 본다.
4. 그래도 모호하면 사용자에게 어느 템플릿을 쓸지 묻는다.

| 프로젝트 | 템플릿 |
| --- | --- |
| 한국 프로젝트 | [references/pr-template-ko.md](references/pr-template-ko.md) |
| 해외 프로젝트 | [references/pr-template-en.md](references/pr-template-en.md) |

### 3. 변경사항 분석
- 기본 브랜치와의 차이를 본다: `git log <기본 브랜치>..HEAD --oneline`, `git diff <기본 브랜치>...HEAD --stat`.
- 파일명이 아니라 diff의 내용으로 변경 의도를 파악한다.
- 비밀 정보(`.env`, `credentials*`, `*.pem`, `settings.local.json`)가 포함되어 있으면 PR을 만들지 않고 알린다.

### 4. 브랜치 푸시
- 로컬 변경이 모두 커밋되어 있는지 확인한다.
- `git push -u origin HEAD`로 브랜치를 올린다. 강제 푸시(`--force`)는 쓰지 않는다.

### 5. PR 작성과 생성
- 제목: 변경의 핵심을 한 줄로 쓴다. 한국어 템플릿은 한국어, 영어 템플릿은 영어로 쓴다. 70자 이내.
- 본문: 선택한 템플릿의 섹션을 채운다. 해당 없는 섹션은 "없음" 또는 "N/A"로 적고 지우지 않는다.
- 본문 끝에는 항상 아래 줄을 붙인다.

```
🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

- 본문은 파일로 저장한 뒤 `gh pr create --title "<제목>" --body-file <파일>`로 만든다.
- 기본 브랜치 대상은 `gh`가 기본값으로 쓰는 값을 따른다.

### 6. 결과 보고
- 생성된 PR의 URL, 제목, 대상 브랜치, 사용한 템플릿 언어를 보고한다.
- 생성 과정에서 발견한 문제(테스트 실패 흔적, 누락된 커밋 등)가 있으면 함께 적는다.

## 하지 않는 것
- PR을 병합(merge)하지 않는다.
- 기본 브랜치에 직접 푸시하지 않는다.
- 강제 푸시를 하지 않는다.
- 사용자 요청 없이 기존 PR의 내용을 바꾸지 않는다.
