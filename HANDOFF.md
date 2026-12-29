# 인수인계 (HANDOFF)

다음 세션(Claude Code 또는 Codex)은 이 문서와 `TASKS.md`를 먼저 읽는다. 설계는 `SPEC.md`, 역할 규칙은 `AGENTS.md`와 `CLAUDE.md`, 작업 지시문은 `PROMPTS.md`가 기준이다.

## 1. 현재 상태 (2026-12-29 종료 시점)
- `main` = `d956346`. PR #1(DB·세션), #2(작업 상태), #3(조회 API)이 병합되어 있다.
- 동작하는 것: `GET /api/session`(서명 쿠키, 24시간 workspace), 조회 API 6개(`batches/latest`, `findings`, `findings/{id}`, `assets`, `audit`, `errors`).
- 아직 없는 것: 업로드(`POST /api/batches`), 처리(`POST /api/findings/{id}/resolve`), 다운로드(`GET /api/export`), 초기화(`POST /api/session/reset`), 역할 전환(`POST /api/session/role`), 대조 규칙 구현(`src/domain` stub), 화면 5개(Codex B 결과 없음).

## 2. 위치와 주소
- 로컬 메인 경로: `C:\Users\S260126437\asset-check`
- 워크트리: `C:\Users\S260126437\asset-check-worktrees\{domain,server,ui}`
- GitHub 저장소: https://github.com/seungyeonk/asset-check (공개)
- Production URL: https://asset-check-9w7te5raz-seungyeonk.vercel.app (배포 보호로 현재 302 리디렉션, 아래 4장 참고)
- Vercel 프로젝트 `asset-check`는 GitHub 저장소와 연결되어 있고, `main` 병합 시 Production 자동 배포된다.

## 3. 브랜치와 워크트리
| 경로 | 브랜치 | 상태 |
| --- | --- | --- |
| 메인 | `main` | `d956346`, origin과 동일 |
| `worktrees/server` | `feat/server-api` | `b765ff6`, PR #3 병합됨. 다음 작업 기준 브랜치로 새로 땀 |
| `worktrees/server` (이전) | `feat/server` | 로컬 `a980529`, 원격 `b933665`. PR #1 병합 후 정리 대상(삭제 가능) |
| `worktrees/domain` | `feat/domain` | `c80e67c`, Codex A 작업 없음 |
| `worktrees/ui` | `feat/ui` | `c80e67c`, Codex B 작업 없음 |

## 4. CI, 배포, 테스트
- GitHub Actions `CI`(typecheck, test, build): PR #1, #2, #3 모두 통과. `main` push에서도 통과.
- 로컬 검증(PR #3 기준): typecheck 통과, 단위 테스트 6개 통과, build 통과.
- 로컬 production 서버 확인: 새 workspace에서 `batches/latest` 204, `assets`·`audit`·`errors` 200, 쿠키 없음 401, 없는 finding 404.
- Vercel: Production `d956346` Ready. 프리뷰 배포 `GET /api/session` 쿠키 발급과 재사용 확인됨.
- **미검증**: DB 통합 테스트(다른 workspace 404, VIEWER 403, 중복 처리 409, 같은 파일 재업로드 시 batch 1개). `TEST_DATABASE_URL`(Neon 별도 브랜치) 준비 후 작성 필요.

## 5. Vercel과 Neon 연동 상태
- Neon 프로젝트 `asset-check`(ap-southeast-1), `main` 브랜치에 Drizzle 마이그레이션 적용 완료.
- Vercel 환경변수: `DATABASE_URL`, `SESSION_SECRET`이 Production과 Preview에 등록되어 있다. 값은 문서와 로그에 적지 않는다.
- 함수 리전은 `vercel.json`에서 `sin1`로 고정.
- 로컬 `.env.local`(worktree와 메인)에 같은 값이 있다. gitignore 대상이다.

## 6. 현재 문제와 해결할 사항
1. **Production 공개 접속 불가(사용자 조치 필요)**: 배포 보호가 Production에도 켜져 있어 공개 URL이 302를 반환한다. 해결: Vercel 대시보드 → 프로젝트 `asset-check` → Settings → Deployment Protection → Production을 끈다. Preview는 Vercel Authentication을 유지한다. 이번 세션 지시에 따라 현재 상태로 유지하고 있다.
2. **`TEST_DATABASE_URL` 없음**: API 통합 테스트를 아직 작성하지 않았다. Neon 브랜치 `br-bold-dew-...`(main 외 새 브랜치)를 만들지 여부는 사용자 결정이 필요하다. 새 리소스 생성은 이번 세션 지시로 보류.
3. **허용 행동 중복**: `src/server/findings.ts`의 `allowedFor`가 SPEC 5장 표를 임시로 복제하고 있다. 도메인 `allowedActions`가 합쳐지면 그쪽을 쓰고 이 함수는 제거한다.
4. **rowErrors 200건 제한**: `batches/latest`의 rowErrors는 200건까지만 반환한다. 명세 확인 후 페이지 처리 또는 정식 제한을 정한다.
5. **Codex A, B 결과 없음**: `feat/domain`, `feat/ui`에 커밋이 없다. 두 도구 중 어느 쪽도 아직 PR을 열지 않았다.

## 7. 의존 관계
- 도메인(`src/domain`, `src/contracts/domain.ts`)은 서버 업로드와 대조의 기반이다. `parseWorkbook`, `reconcile`, `applyAction`이 있어야 업로드 API와 처리 API를 완성할 수 있다.
- 서버(`src/app/api`, `src/server`, `src/db`)는 계약(`src/contracts/api.ts`)을 따른다. `src/contracts/**`는 Claude Code만 바꾼다(SPEC과 함께).
- UI(`src/app/(ui)`, `src/components`)는 API 계약에 맞춰 fetch한다. 서버가 없어도 빌드되어야 하며 가짜 성공 데이터를 넣지 않는다.
- 병합 순서: domain → server → ui (PROMPTS 5, 6번). 서버 API 완성과 리뷰가 끝난 뒤 ui를 합친다.

## 8. 작업 분담
| 담당 | 브랜치 | 수정 가능 범위 |
| --- | --- | --- |
| Codex A (규칙) | `feat/domain` | `src/domain/**`, `tests/domain/**` |
| Codex B (화면) | `feat/ui` | `src/app/layout.tsx`, `src/app/globals.css`, `src/app/(ui)/**`, `src/components/**` |
| Claude Code (서버, 통합) | `feat/server-api`(또는 새 브랜치) | `src/app/api/**`, `src/server/**`, `src/db/**`, `drizzle/**`, `tests/api/**`, 루트 설정, `package.json`, `.github/**`, `README.md`, `TASKS.md` 자기 줄 |

공통: main 직접 커밋 금지, 작은 PR, 완료 전 `npm run typecheck && npm test && npm run build` 통과. 설치는 `npx -y npm@11 ci`(Node 24).

## 9. 다음 작업 시작 순서
1. `git -C C:\Users\S260126437\asset-check fetch origin && git checkout main && git pull` 로 `main` 확인.
2. Production 배포 보호 상태 확인(사용자가 끈 뒤 `curl -s -o /dev/null -w "%{http_code}" https://asset-check-9w7te5raz-seungyeonk.vercel.app/api/session` → 200 기대).
3. `feat/domain` 원격 PR 여부 확인(`gh pr list`). 있으면 리뷰 코멘트부터 달고, 합친 뒤 필요한 수정만 `feat/server`에서 한다.
4. 서버 작업: `POST /api/batches`(parseWorkbook 연결), `POST /api/findings/{id}/resolve`(행 잠금 또는 상태 조건 UPDATE로 409), 다운로드, 초기화, 역할 전환. 각 PR은 작게.
5. `TEST_DATABASE_URL` 준비 후 SPEC 9장 API 테스트 작성.
6. `TASKS.md` 자기 줄 체크 갱신, 종료 전 `git status`와 `gh pr list` 확인.

## 10. 각 AI 도구 재개용 프롬프트
**Claude Code**
```
C:\Users\S260126437\asset-check의 HANDOFF.md와 TASKS.md를 읽고 Claude Code 담당 범위의 다음 작업을 이어서 해줘.
main은 d956346이다. 새 기능은 작은 PR로 만들고, 미완성 기능은 main에 병합하지 마.
Production 배포 보호는 건드리지 말고, 필요한 사용자 조치만 짧게 알려줘.
완료 전 npm run typecheck && npm test && npm run build를 실행하고 결과를 그대로 보고해.
```

**Codex A (feat/domain)**
```
AGENTS.md, SPEC.md 2~5장, src/contracts/domain.ts를 읽고 src/domain/index.ts의 stub 4개를 구현해.
src/domain/**와 tests/domain/**만 수정하고, fixtures/expected.json은 바꾸지 마.
typecheck, test, build를 통과시키고 feat/domain PR을 만들어. 가정은 PR 설명에 적어.
```

**Codex B (feat/ui)**
```
AGENTS.md, SPEC.md 6~8장, src/contracts/api.ts를 읽고 화면 5개를 API 계약대로 fetch로 연결해.
src/app/layout.tsx, src/app/globals.css, src/app/(ui)/**, src/components/**만 수정하고 패키지는 추가하지 마.
서버가 없어도 빌드되게 하고 가짜 성공 데이터는 넣지 마. UI 문구는 한국어.
typecheck, test, build 통과 후 feat/ui PR을 만들어.
```

## 11. 민감정보
이 문서에는 토큰, 환경변수 값, DB 연결 문자열을 적지 않았다. 필요한 값은 `.env.local` 또는 Vercel 환경변수에서 확인한다.
