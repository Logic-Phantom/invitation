'use client';

import { useEffect, useState } from 'react';
import { COUPLE, WEDDING } from '../config';
import { daysBetweenKst, kstParts } from '../lib/date';
import { pad2 } from '../lib/client';

type Forecast =
  | { available: true; temp: string; sky: string; pop: string | null }
  | { available: false; reason: string };

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function WeddingDate() {
  const target = new Date(WEDDING.dateTime).getTime();
  const { y, m, d: day } = kstParts(target);
  const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const lastDate = new Date(Date.UTC(y, m, 0)).getUTCDate();

  const [now, setNow] = useState<number | null>(null);
  const [forecast, setForecast] = useState<Forecast | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    fetch('/api/weather')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Forecast | null) => data && setForecast(data))
      .catch(() => undefined);
    return () => clearInterval(id);
  }, []);

  const left = now === null ? null : Math.max(0, Math.floor((target - now) / 1000));
  const dday = now === null ? null : daysBetweenKst(now, target);
  const passed = left === 0;

  const cells: (number | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: lastDate }, (_, i) => i + 1)];

  return (
    <section className="center when">
      <div className="rv">
        <div className="label">Save the date</div>
        <h2 className="h">예식 일시</h2>
        <div className="dt">{WEDDING.dateText}</div>
      </div>

      <div className="cal rv">
        <div className="mon">
          <b>{pad2(m)}</b>
          <span>
            {MONTHS[m - 1]} {y}
          </span>
        </div>
        <div className="grid7">
          {WEEK.map((w, i) => (
            <div key={w} className={`wd${i === 0 ? ' sun' : ''}`}>
              {w}
            </div>
          ))}
          {cells.map((date, i) => (
            <div
              key={i}
              className={[i % 7 === 0 ? 'sun' : '', date === day ? 'the-day' : ''].join(' ').trim() || undefined}
              aria-current={date === day ? 'date' : undefined}
            >
              {date && <span>{date}</span>}
            </div>
          ))}
        </div>
      </div>

      {!passed && (
        <div className="countdown rv" aria-label="예식까지 남은 시간">
          {[
            ['DAYS', left === null ? '-' : String(Math.floor(left / 86400))],
            ['HOUR', left === null ? '--' : pad2(Math.floor((left % 86400) / 3600))],
            ['MIN', left === null ? '--' : pad2(Math.floor((left % 3600) / 60))],
            ['SEC', left === null ? '--' : pad2(left % 60)],
          ].map(([k, v]) => (
            <div key={k}>
              <b>{v}</b>
              <small>{k}</small>
            </div>
          ))}
        </div>
      )}
      <p className="dday rv">
        {passed ? (
          <>저희 결혼했습니다. 함께해 주셔서 감사합니다.</>
        ) : dday === null ? (
          ' '
        ) : dday === 0 ? (
          <>
            {COUPLE.groom.firstName} ♥ {COUPLE.bride.firstName}의 결혼식이 <b>오늘</b>입니다
          </>
        ) : (
          <>
            {COUPLE.groom.firstName} ♥ {COUPLE.bride.firstName}의 결혼식이 <b>{dday}</b>일 남았습니다
          </>
        )}
      </p>

      {!passed && (
        <div className="weather rv">
          {forecast?.available ? (
            <>
              <div>
                <div className="label" style={{ fontSize: 13 }}>
                  Forecast
                </div>
                <p>
                  예식 당일 예보 · {forecast.sky}
                  {forecast.pop ? ` · 강수확률 ${forecast.pop}%` : ''}
                </p>
              </div>
              <div className="t">{forecast.temp}°</div>
            </>
          ) : (
            <>
              <div>
                <div className="label" style={{ fontSize: 13 }}>
                  Forecast
                </div>
                <p>
                  예식일 날씨 예보는
                  <br />
                  3일 전부터 이곳에 표시돼요
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="t">20–28°</div>
                <p>{m}월 말 서울 평년</p>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
