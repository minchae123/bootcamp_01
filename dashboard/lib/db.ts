import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

// 런타임 요청에서만 DB 클라이언트를 만든다.
export function getPrisma(connectionString = process.env.DATABASE_URL) {
  if (!globalForPrisma.prisma) {
    if (!connectionString) throw new Error("DATABASE_URL is not configured");
    // URL의 SSL 파라미터가 pg의 CA 설정을 덮어쓰지 않도록 분리한다.
    const url = new URL(connectionString);
    for (const key of ["sslmode", "ssl", "sslcert", "sslkey", "sslrootcert", "uselibpqcompat"]) {
      url.searchParams.delete(key);
    }
    const ca = readFileSync(join(process.cwd(), "certs", "supabase-ca.crt"), "utf8");
    const adapter = new PrismaPg({
      connectionString: url.toString(),
      ssl: { ca, rejectUnauthorized: true },
      max: 2,
      connectionTimeoutMillis: 10000,
    });
    globalForPrisma.prisma = new PrismaClient({ adapter });
  }
  return globalForPrisma.prisma;
}
