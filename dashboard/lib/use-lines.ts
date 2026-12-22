"use client";

import { useEffect, useState } from "react";
import type { Line } from "./line";

export const REFRESH_SECONDS = 5;

export function useLines() {
  const [lines, setLines] = useState<Line[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let stopped = false;
    let timeout: ReturnType<typeof setTimeout>;
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/api/lines", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("DB request failed");
        const data: { source: string; lines: Line[] } = await response.json();
        if (!stopped) {
          setLines(data.lines);
          setError(null);
        }
      } catch {
        if (!stopped) setError("DB 조회에 실패했습니다. 연결 상태를 확인하세요.");
      } finally {
        if (!stopped) timeout = setTimeout(refresh, REFRESH_SECONDS * 1000);
      }
    }
    void refresh();
    return () => {
      stopped = true;
      controller.abort();
      clearTimeout(timeout);
    };
  }, []);
  return { lines, error };
}
