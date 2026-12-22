"use client";

import { useEffect } from "react";
import KpiCard from "@/components/KpiCard";
import { TEMP_LIMIT } from "@/lib/line";
import { useLines } from "@/lib/use-lines";
import { useDashboardStore } from "@/lib/store";

// 선택한 라인의 실제 DB 데이터를 표시한다
export default function LineDetail({ lineId }: { lineId: number }) {
  const { lines, error } = useLines();
  const selectLine = useDashboardStore((s) => s.selectLine);

  // 주소로 바로 들어와도 선택된 라인이 맞게 저장되도록
  useEffect(() => {
    selectLine(lineId);
  }, [lineId, selectLine]);

  if (!lines) {
    return <p role="status" className={error ? "text-warn" : "text-muted"}>{error ?? "DB 데이터를 불러오는 중..."}</p>;
  }

  const line = lines.find((l) => l.id === lineId);
  if (!line) return <p className="text-muted">등록된 라인 정보가 없습니다.</p>;
  const isAlarm = line.temp > TEMP_LIMIT;

  return (
    <>
      {error && <p role="alert" className="text-warn">{error} 마지막 조회 결과를 표시합니다.</p>}
      <section className="grid grid-cols-3 gap-4">
      <KpiCard title="수율" value={`${line.yield.toFixed(1)}%`} />
      <KpiCard title="온도" value={`${line.temp.toFixed(1)}℃`} warn={isAlarm} />
      <KpiCard title="상태" value={isAlarm ? "온도 초과" : "정상"} warn={isAlarm} />
      </section>
    </>
  );
}
