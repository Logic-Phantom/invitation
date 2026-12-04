const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 한국 시간 기준 YYYY-MM-DD 의 자정(UTC ms) */
function kstDayIndex(ms: number) {
  return Math.floor((ms + KST_OFFSET_MS) / DAY_MS);
}

/** 한국 날짜 기준으로 from → to 사이 일수 */
export function daysBetweenKst(fromMs: number, toMs: number) {
  return kstDayIndex(toMs) - kstDayIndex(fromMs);
}

/** 'YYYY-MM-DD' 를 한국 자정 시각으로 */
export function kstDate(ymd: string) {
  return new Date(`${ymd}T00:00:00+09:00`).getTime();
}

/** 한국 시간 기준 연/월/일/요일 */
export function kstParts(ms: number) {
  const d = new Date(ms + KST_OFFSET_MS);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), dow: d.getUTCDay(), h: d.getUTCHours() };
}
