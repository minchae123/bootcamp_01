// 기존 시안 데이터: 최초 DB seed에만 사용한다.
import type { Line } from "./line";

export const initialLines: Line[] = [
  { id: 1, name: "라인 1", yield: 97.4, temp: 74.0 },
  { id: 2, name: "라인 2", yield: 96.8, temp: 76.5 },
  { id: 3, name: "라인 3", yield: 95.9, temp: 79.0 },
  { id: 4, name: "라인 4", yield: 98.1, temp: 72.5 },
];
