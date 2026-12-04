import { NextResponse } from 'next/server';
import { VENUE, WEDDING } from '../../config';

/**
 * 기상청 단기예보(공공데이터포털 VilageFcstInfoService_2.0)로 예식 당일 날씨를 돌려줍니다.
 * 단기예보는 발표 시점부터 약 3일 뒤까지만 제공되므로, 그 전에는 { available: false } 를 반환합니다.
 *
 * 공공데이터포털은 해외 IP 요청을 거부하는 경우가 많아 서울 리전(icn1)에서 실행합니다 (vercel.json 의 regions).
 */
export const dynamic = 'force-dynamic';

const KST = 9 * 60 * 60 * 1000;
const BASE_HOURS = [2, 5, 8, 11, 14, 17, 20, 23];
const SKY: Record<string, string> = { '1': '맑음', '3': '구름 많음', '4': '흐림' };
const PTY: Record<string, string> = { '1': '비', '2': '비/눈', '3': '눈', '4': '소나기' };

type Item = { category: string; fcstDate: string; fcstTime: string; fcstValue: string };

const ymd = (d: Date) => `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;

/** 가장 최근 발표 시각 (발표 후 API 반영까지 약 10분 여유) */
function latestBase(nowMs: number) {
  const k = new Date(nowMs + KST - 15 * 60 * 1000);
  const hour = k.getUTCHours();
  const base = [...BASE_HOURS].reverse().find((h) => h <= hour);
  if (base === undefined) {
    const prev = new Date(k.getTime() - 24 * 60 * 60 * 1000);
    return { date: ymd(prev), time: '2300' };
  }
  return { date: ymd(k), time: `${String(base).padStart(2, '0')}00` };
}

export async function GET() {
  const key = process.env.KMA_API_KEY;
  const wedding = new Date(WEDDING.dateTime);
  const now = Date.now();
  const daysLeft = (wedding.getTime() - now) / 86_400_000;

  if (!key) return NextResponse.json({ available: false, reason: 'no-key' });
  if (daysLeft > 3 || daysLeft < -1) return NextResponse.json({ available: false, reason: 'out-of-range' });

  const { date, time } = latestBase(now);
  // 인코딩된 키(% 포함)는 그대로, 디코딩된 키는 인코딩해서 사용
  const serviceKey = key.includes('%') ? key : encodeURIComponent(key);
  const { nx, ny } = VENUE.kmaGrid;
  const url =
    `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst?serviceKey=${serviceKey}` +
    `&pageNo=1&numOfRows=1000&dataType=JSON&base_date=${date}&base_time=${time}&nx=${nx}&ny=${ny}`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000), next: { revalidate: 1800 } });
    const data = await res.json();
    const items: Item[] = data?.response?.body?.items?.item ?? [];
    const wk = new Date(wedding.getTime() + KST);
    const targetDate = ymd(wk);
    const targetTime = `${String(wk.getUTCHours()).padStart(2, '0')}00`;
    const pick = (cat: string) => items.find((i) => i.category === cat && i.fcstDate === targetDate && i.fcstTime === targetTime)?.fcstValue;

    const tmp = pick('TMP');
    if (!tmp) return NextResponse.json({ available: false, reason: data?.response?.header?.resultMsg ?? 'no-data' });
    const pty = pick('PTY') ?? '0';
    const sky = PTY[pty] ?? SKY[pick('SKY') ?? '1'] ?? '맑음';
    return NextResponse.json({ available: true, temp: tmp, sky, pop: pick('POP') ?? null });
  } catch {
    return NextResponse.json({ available: false, reason: 'fetch-failed' });
  }
}
