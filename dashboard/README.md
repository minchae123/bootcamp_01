# 반도체 공정 대시보드

Next.js 16 · Tailwind CSS · TypeScript · Supabase PostgreSQL · Prisma 7

## 로컬 실행

```bash
npm install
```

Supabase의 Connect에서 연결 문자열을 복사한 뒤 .env에 입력합니다.

- DATABASE_URL: Transaction pooler (포트 6543, 서버리스 배포용)
- DIRECT_URL: Session pooler (포트 5432, 마이그레이션용)
- 비밀번호에 특수문자가 있으면 URL 인코딩합니다.
- 실제 연결 문자열은 .env에만 입력하며 GitHub에 절대 올리지 않습니다.

```bash
mkdir -p certs
curl -fSL https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt -o certs/supabase-ca.crt
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

대시보드: http://localhost:3000/dashboard

DB 조회 API: http://localhost:3000/api/lines

기존 4개 라인 데이터는 Supabase에 저장되며, 화면은 5초마다 DB를 조회합니다.
seed를 재실행해도 기존 값은 덮어쓰지 않습니다.

## 배포 확인

```bash
npm run lint
npm run build
```

GitHub에 소스, package-lock.json, prisma/migrations 및 certs/supabase-ca.crt(공개 CA 인증서)를 commit/push합니다.
Vercel 프로젝트의 Root Directory는 dashboard로 설정하고
Environment Variables의 DATABASE_URL에 Supabase Transaction pooler 연결 문자열을 입력합니다.
이후 Redeploy하여 실제 사이트와 /api/lines를 확인합니다.

.env는 Git에서 제외됩니다. 배포 환경에 마이그레이션용 DIRECT_URL은 필요하지 않습니다.
