# 공통 개발 규칙 (Codex, Claude Code)

먼저 `SPEC.md`, `TASKS.md`, `src/contracts/`를 읽는다. 설계를 다시 쓰지 말고 바로 구현한다.

## 파일 소유 범위
| 담당 | 수정 가능 |
| --- | --- |
| Codex A (규칙) | `src/domain/**`, `tests/domain/**` |
| Codex B (화면) | `src/app/layout.tsx`, `src/app/globals.css`, `src/app/(ui)/**`, `src/components/**` |
| Claude Code (서버, 통합) | `src/app/api/**`, `src/server/**`, `src/db/**`, `drizzle/**`, `tests/api/**`, 루트 설정, `package.json`, `.github/**`, `README.md` |

- 범위 밖 파일이 꼭 필요하면 고치지 말고 PR 설명에 적는다.
- `src/contracts/**` 변경은 Claude Code만, `SPEC.md`와 함께.
- 새 패키지는 Codex가 추가하지 않는다. 화면은 React와 CSS Modules만 쓴다.
- `TASKS.md`는 자기 담당 줄의 체크만 바꾼다.

## 작업 방식
- 브랜치: `feat/domain`, `feat/ui`, `feat/server`. main 직접 커밋 금지. 작게 PR.
- 완료 전 `npm run typecheck && npm test && npm run build` 통과.
- 설치: `npx -y npm@11 ci`, Node 24.
- 비밀값을 코드, 로그, 커밋에 넣지 않는다. 가상 데이터만 쓴다.
- 실행하지 않은 테스트를 통과했다고 적지 않는다.
- UI 문구는 한국어.
