import { connection } from "next/server";
import { getPrisma } from "@/lib/db";

export async function GET() {
  await connection();
  const headers = { "Cache-Control": "no-store" };

  try {
    const lines = await getPrisma().line.findMany({
      orderBy: { id: "asc" },
      select: { id: true, name: true, yield: true, temp: true },
    });
    return Response.json({ source: "supabase", lines }, { headers });
  } catch {
    return Response.json(
      { error: "데이터베이스에서 라인 정보를 읽지 못했습니다." },
      { status: 503, headers },
    );
  }
}
