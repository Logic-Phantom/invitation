'use client';

import { useEffect, useState } from 'react';
import { WEDDING } from '../config';
import { daysBetweenKst, kstDate, kstParts } from '../lib/date';

export default function Together() {
  const [days, setDays] = useState<number | null>(null);
  const [married, setMarried] = useState(false);
  useEffect(() => {
    if (WEDDING.metOn) setDays(daysBetweenKst(kstDate(WEDDING.metOn), Date.now()) + 1);
    setMarried(Date.now() >= new Date(WEDDING.dateTime).getTime());
  }, []);
  if (!WEDDING.metOn) return null;

  const met = kstParts(kstDate(WEDDING.metOn));
  const wed = kstParts(new Date(WEDDING.dateTime).getTime());
  const sameDay = met.m === wed.m && met.d === wed.d;
  const years = wed.y - met.y;
  const fmt = (p: { y: number; m: number; d: number }) =>
    `${p.y}.${String(p.m).padStart(2, '0')}.${String(p.d).padStart(2, '0')}`;

  return (
    <section className="together tint">
      <div className="rv">
        <div className="label">Since {met.y}</div>
        <div className="big">
          {days === null ? ' ' : days.toLocaleString('ko-KR')}
          <small>일째</small>
        </div>
        <p className="note">
          {met.y}년 {met.m}월 {met.d}일부터 함께 걸어왔습니다.
          <br />
          {sameDay
            ? `${years + 1}번째 ${wed.m}월 ${wed.d}일, 저희 ${married ? '결혼했습니다' : '결혼합니다'}.`
            : married
              ? '이제 같은 길을 함께 걸어갑니다.'
              : '이제 같은 길을 함께 걸어가려 합니다.'}
        </p>
        <div className="span">
          <span>{fmt(met)}</span>
          <span>{fmt(wed)}</span>
        </div>
        <div className="bar" />
      </div>
    </section>
  );
}
