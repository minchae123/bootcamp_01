import "dotenv/config";
import { getPrisma } from "../lib/db";
import { initialLines } from "../lib/mock";

async function main() {
  // Seed는 마이그레이션과 동일한 세션 풀러를 사용한다.
  const prisma = getPrisma(process.env.DIRECT_URL || process.env.DATABASE_URL);
  try {
    await prisma.$transaction(
      initialLines.map((line) =>
        prisma.line.upsert({
          where: { id: line.id },
          update: {},
          create: line,
        }),
      ),
    );
    console.log("DB 초기 라인 4개 확인 완료");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  // 연결 문자열을 숨기고 오류 원인만 출력한다.
  let message = error instanceof Error ? error.message : String(error);
  for (const url of [process.env.DATABASE_URL, process.env.DIRECT_URL]) {
    if (!url) continue;
    message = message.split(url).join("[DB URL hidden]");
    try {
      const password = new URL(url).password;
      if (password) {
        message = message.split(password).join("[password hidden]");
        message = message.split(decodeURIComponent(password)).join("[password hidden]");
      }
    } catch { /* invalid URL: generic redaction below */ }
  }
  message = message.replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[DB URL hidden]");
  console.error("초기 데이터 저장 실패:", message);
  process.exitCode = 1;
});
