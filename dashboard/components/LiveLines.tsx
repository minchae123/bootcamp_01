"use client";

import KpiCard from "@/components/KpiCard";
import { TEMP_LIMIT, LINE_IDS } from "@/lib/line";
import { REFRESH_SECONDS, useLines } from "@/lib/use-lines";
import { useDashboardStore } from "@/lib/store";

// Supabase DB 데이터를 주기적으로 조회한다
export default function LiveLines() {
  const { lines, error } = useLines();
  const selectedLineId = useDashboardStore((s) => s.selectedLineId);

  if (!lines) {
    return <p role="status" className={error ? "text-warn" : "text-muted"}>{error ?? "Supabase DB 데이터를 불러오는 중..."}</p>;
  }

  const avgYield = lines.length ? lines.reduce((sum, l) => sum + l.yield, 0) / lines.length : null;
  const alarms = lines.filter((l) => l.temp > TEMP_LIMIT).length;

  return (
    <>
      {error && <p role="alert" className="text-warn">{error} 마지막 조회 결과를 표시합니다.</p>}
      <section className="grid grid-cols-3 gap-4">
        <KpiCard title="평균 수율" value={avgYield === null ? "—" : `${avgYield.toFixed(1)}%`} />
        <KpiCard title="가동 라인" value={`${lines.length} / ${LINE_IDS.length}`} />
        <KpiCard title="온도 알람" value={`${alarms}건`} warn={alarms > 0} />
      </section>

      <section className="rounded-xl border border-line bg-panel px-6 py-5">
        <h2 className="mb-4 text-lg font-bold">
          라인별 현황
          <span className="ml-2 text-sm font-normal text-muted">
            Supabase DB · {REFRESH_SECONDS}초마다 조회 · 기준 온도 {TEMP_LIMIT}℃
          </span>
        </h2>
        <table className="w-full text-left tabular-nums">
          <thead>
            <tr className="border-b border-line text-sm text-muted">
              <th className="py-3">라인</th>
              <th>수율 (%)</th>
              <th>온도 (℃)</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {lines.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-muted">등록된 라인이 없습니다.</td></tr>}
            {lines.map((l) => {
              const isAlarm = l.temp > TEMP_LIMIT;
              const isSelected = l.id === selectedLineId; // 사이드바에서 고른 라인 강조
              return (
                <tr
                  key={l.id}
                  className={`border-b border-line ${isAlarm ? "bg-warn/10" : ""} ${isSelected ? "outline outline-2 -outline-offset-2 outline-accent" : ""}`}
                >
                  <td className="py-3">{l.name}</td>
                  <td>{l.yield.toFixed(1)}</td>
                  <td>{l.temp.toFixed(1)}</td>
                  <td className={`font-bold ${isAlarm ? "text-warn" : "text-accent"}`}>
                    {isAlarm ? "온도 초과" : "정상"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </>
  );
}
