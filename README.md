# Asset Check

IT 자산 장부와 실사 결과를 대조해 누락, 중복, 불일치와 퇴사자 미반납 장비를 찾고 처리 이력을 남기는 웹 서비스입니다. 개인 프로젝트이며 모든 데이터는 가상입니다.

> 상태: 개발 중. 체험 URL, 화면, 테스트 결과는 확인한 뒤에 채웁니다.

## 실행
Node 24가 필요합니다.

```
npx -y npm@11 ci
cp .env.example .env      # DATABASE_URL, SESSION_SECRET 입력
npm run db:migrate
npm run dev
```

## 문서
- [SPEC.md](SPEC.md): 요구사항, 규칙, API, 구조, ERD
- [TASKS.md](TASKS.md): 진행 상태

## 내가 한 일과 AI가 한 일
(완성 후 실제 내용으로 작성)
