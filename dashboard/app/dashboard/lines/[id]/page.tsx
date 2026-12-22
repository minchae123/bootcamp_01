import { Suspense } from "react";
import { notFound } from "next/navigation";
import Clock from "@/components/Clock";
import LineDetail from "@/components/LineDetail";
import { LINE_IDS } from "@/lib/line";

// 라인 1~4 페이지를 빌드할 때 미리 만들어 둔다
export function generateStaticParams() {
  return LINE_IDS.map((id) => ({ id: String(id) }));
}

type LineProps = PageProps<"/dashboard/lines/[id]">;

// Suspense: 주소 값(id)을 읽는 동안 fallback을 먼저 보여 줘서 페이지가 바로 바뀐다
export default function LinePage({ params }: LineProps) {
  return (
    <Suspense fallback={<p className="text-muted">라인 정보를 불러오는 중...</p>}>
      <LineContent params={params} />
    </Suspense>
  );
}

// [id]: 주소의 일부를 값으로 받는 칸. Next.js 16에서 params는 Promise라 await 한다
async function LineContent({ params }: Pick<LineProps, "params">) {
  const { id } = await params;
  const lineId = Number(id);
  if (!LINE_IDS.includes(lineId)) notFound();

  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">라인 {lineId} 상세</h1>
        <Clock />
      </header>
      <LineDetail lineId={lineId} />
    </>
  );
}
