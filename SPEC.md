# Asset Check 명세

가상 기업의 IT 자산 장부와 실사 결과를 대조하고, 담당자가 차이를 확인해 처리하는 웹 서비스.
타입과 상수는 `src/contracts/`, DB는 `src/db/schema.ts`가 기준이다. 이 문서는 규칙과 동작을 정한다.

## 1. 범위
- 포함: Excel 업로드와 검증, 대조, 퇴사자 장비 점검, 처리(반영, 반납, 보류, 제외), 이력, 오류 기록, 결과 다운로드, 방문자별 데이터 분리와 초기화
- 2차: 별도 승인자 흐름, 실제 계정 연동, 되돌리기, 알림, AI 기능

## 2. 입력
xlsx 1개, 시트 `직원`, `자산장부`, `실사결과`. 머리글은 `HEADERS`와 같아야 한다.
- 파일 1MB, 시트당 1,000행 이하
- 모든 값은 문자열로 읽고 앞뒤 공백만 제거한다. `0012`와 `12`는 다른 자산이다.
- 날짜는 `YYYY-MM-DD`(Excel 날짜 셀도 허용). 빈 퇴사일은 재직.
- 필수값: 직원(사번, 이름, 부서), 장부(자산번호, 분류, 모델, 위치, 상태), 실사(자산번호, 위치, 실사일)
- 상태가 `사용중`이면 보유자 필수, `재고`와 `폐기`는 보유자를 비운다(어기면 INVALID_CODE).
- 전체 양식 오류는 `WorkbookFormatError`, 행 오류는 `rowErrors`로 모은다.

## 3. 행 오류와 제외
- 오류 행은 저장하지 않고, 그 자산번호는 `blockedAssetNos`에 넣어 장부와 실사 양쪽에서 대조 제외한다(가짜 "미확인" 방지).
- 같은 시트의 자산번호 중복: 모든 해당 행을 `DUPLICATE_ASSET` 행 오류로 남기고 제외한다. `reconcile`은 `duplicateAssetNos`로 같은 코드의 항목을 1건씩 만든다.
- 사번 중복: 첫 행만 사용하고 나머지는 `DUPLICATE_EMPLOYEE`.

## 4. 대조 규칙
퇴사자: `leaveDate <= baseDate`. 한 자산에 여러 항목이 생길 수 있다.

| 코드 | 조건 |
| --- | --- |
| DUPLICATE_ASSET | 파일 안에서 자산번호 중복 |
| UNREGISTERED | 실사에만 있음 |
| NOT_FOUND | 장부에만 있음(폐기 제외). 분실로 확정하지 않는다 |
| HOLDER_MISMATCH | 보유자 다름(둘 다 빈 값이면 같음) |
| LOCATION_MISMATCH | 위치 다름 |
| UNKNOWN_HOLDER | 장부나 실사의 사번이 직원 시트에 없음(자산당 1건) |
| LEAVER_UNRETURNED | 장부가 사용중이고 보유자가 퇴사자 |
| LEAVER_HOLDING | 실사에서 퇴사자가 보유 |
| DISPOSED_FOUND | 장부는 폐기인데 실사에 있음(이 자산의 다른 규칙은 건너뜀) |

## 5. 처리
사유는 필수(2~200자). `OPEN`, `HELD`만 처리할 수 있다.

| 행동 | 허용 코드 | 효과 |
| --- | --- | --- |
| APPLY | HOLDER_MISMATCH, LOCATION_MISMATCH, UNREGISTERED | 장부를 실사 값으로 수정 또는 등록 |
| RETURN | LEAVER_UNRETURNED | 담당자가 회수를 확인. 보유자 비움, 상태 재고 |
| HOLD | 전체 | HELD |
| DISMISS | 전체 | DISMISSED |

- APPLY 금지: 실사 보유자가 퇴사자이거나 명부에 없는 경우(HOLDER_MISMATCH, UNREGISTERED).
- APPLY HOLDER_MISMATCH: 보유자가 있으면 사용중, 없으면 재고. UNREGISTERED 등록 시 분류와 모델은 `미분류`.
- 처리 후 같은 트랜잭션에서 최신 장부로 다시 대조한다. 새 항목은 OPEN, 사라진 OPEN/HELD는 CLEARED, 다시 생긴 CLEARED는 OPEN, APPLIED/RETURNED/DISMISSED는 유지.
- 처리와 장부 수정, 이력 저장은 한 트랜잭션. 이미 처리된 항목은 409 `ALREADY_RESOLVED`.
- 같은 작업공간에 같은 파일 해시와 기준일을 다시 올리면 기존 batch를 돌려준다.

## 6. 접근 제어
- 첫 방문 때 workspace 생성(24시간). 쿠키 `ac_ws`는 id에 `SESSION_SECRET` HMAC 서명, HttpOnly, Secure, SameSite=Lax.
- 모든 조회와 변경은 workspace로 제한한다. 다른 작업공간의 id는 404.
- 역할 MANAGER, VIEWER(체험용 전환, DB에 저장). VIEWER의 업로드, 처리, 초기화는 서버에서 403.
- 변경 요청은 Origin을 확인한다. 만료된 workspace는 새 세션 생성 때 삭제한다.
- 작업공간당 batch 10개 제한.

## 7. API (타입: `src/contracts/api.ts`)
| 메서드와 경로 | 내용 |
| --- | --- |
| GET /api/session | 없으면 생성, `Session` |
| POST /api/session/role | `{role}` |
| POST /api/session/reset | 내 데이터 삭제 |
| POST /api/batches | multipart `file`, `baseDate` 또는 `{sample:true}`(public/sample.xlsx, 기준일 2026-12-29) |
| GET /api/batches/latest | `BatchSummary` 또는 204 |
| GET /api/findings?code&status&q&page | `Page<FindingItem>`, pageSize 20 |
| GET /api/findings/{id} | `FindingItem` |
| POST /api/findings/{id}/resolve | `ResolveRequest` |
| GET /api/assets?q&page | `Page<Asset>` |
| GET /api/audit?page | `Page<AuditItem>` |
| GET /api/errors?page | `Page<ErrorItem>` |
| GET /api/export | 최신 결과 xlsx(발견 항목, 행 오류). 셀이 = + - @ 로 시작하면 앞에 ' 추가 |

오류는 `ApiError`. 400 형식, 403 권한, 404 없음, 409 충돌(`ALREADY_RESOLVED`, `APPLY_BLOCKED`), 413 크기. 4xx 업로드 오류와 5xx는 error_log에 남기되 파일 내용과 쿠키는 남기지 않는다.

## 8. 화면
좌측 메뉴, 상단에 역할 전환과 초기화, "가상 데이터만 올리세요" 안내.
1. `/` 대시보드: 코드별 건수, 처리율, 샘플 시작 버튼
2. `/upload` 파일과 기준일, 양식 내려받기(sample.xlsx), 행 오류 표
3. `/findings` 필터, 검색, 페이지, 상세 패널(장부와 실사 값 나란히, 허용 행동, 사유)
4. `/assets` 현재 장부
5. `/history` 처리 이력과 오류 기록

빈 상태, 로딩, 실패, 권한 없음 상태를 모두 표시한다. 1280px 기준, 모바일에서는 표 가로 스크롤.

## 9. 완료 기준
- `fixtures/expected.json`과 규칙 결과가 일치(단위 테스트)
- API 테스트: 다른 작업공간 접근 404, VIEWER 처리 403, 같은 항목 두 번 처리 409, APPLY 금지 409, 같은 파일 재업로드 시 batch 1개
- 공개 URL에서: 샘플 시작 → 보유자 불일치 반영 → 퇴사자 장비 반납 → 이력 확인 → 다운로드 → 초기화

## 10. 구조
```mermaid
flowchart LR
  B[브라우저] --> P[Next.js 화면]
  P --> A[Route Handlers: 세션, 권한]
  A --> D[domain: 파싱, 대조 규칙]
  A --> DB[(Neon PostgreSQL)]
  GH[GitHub main] --> CI[Actions 테스트]
  GH --> V[Vercel 자동 배포]
```
```mermaid
erDiagram
  workspace ||--o{ batch : has
  workspace ||--o{ audit_log : records
  workspace ||--o{ error_log : records
  batch ||--o{ employee : contains
  batch ||--o{ asset : ledger
  batch ||--o{ survey_row : surveyed
  batch ||--o{ row_error : rejects
  batch ||--o{ finding : detects
```

## 11. 결정과 이유
| 결정 | 이유 |
| --- | --- |
| Next.js 하나로 화면과 API | 저장소와 배포가 하나라 가장 빠름 |
| Neon, Vercel | 월 0달러 목표, GitHub 연동 배포 |
| 대조 규칙은 순수 함수 | DB 없이 테스트, 병렬 개발 가능 |
| 방문자별 workspace | 다른 방문자의 조작이 섞이지 않음 |
| AI 기능 없음 | 결과가 재현되어야 하고 비용이 없음 |
