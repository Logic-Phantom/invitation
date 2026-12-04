'use client';

import { useEffect, useRef, useState } from 'react';
import { COUPLE, MEDIA, VENUE, WEDDING } from '../config';
import { kstParts } from '../lib/date';
import { pad2 } from '../lib/client';

export default function Cover() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const { y, m, d } = kstParts(new Date(WEDDING.dateTime).getTime());

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const tryPlay = () => v.play().catch(() => undefined);
    // 저전력 모드 등으로 자동재생이 막히면 첫 터치 때 다시 시도
    const onTouch = () => tryPlay();
    tryPlay();
    document.addEventListener('touchstart', onTouch, { once: true, passive: true });
    document.addEventListener('click', onTouch, { once: true });
    return () => {
      document.removeEventListener('touchstart', onTouch);
      document.removeEventListener('click', onTouch);
    };
  }, []);

  return (
    <section className="cover">
      {/* 영상이 준비되기 전에도 바로 보이는 첫 프레임 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={MEDIA.coverPoster} alt="" fetchPriority="high" />
      <video
        ref={ref}
        className={playing ? 'on' : undefined}
        src={MEDIA.coverVideo}
        poster={MEDIA.coverPoster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onPlaying={() => setPlaying(true)}
        aria-hidden
      />
      <div className="shade" />
      <div className="top">
        {y} · {pad2(m)} · {pad2(d)}
      </div>
      <div className="bottom">
        <div className="label" style={{ color: '#fff', opacity: 0.9 }}>
          The wedding of
        </div>
        <h1 className="names">
          {COUPLE.groom.name}
          <em>&amp;</em>
          {COUPLE.bride.name}
        </h1>
        <p className="meta">
          {WEDDING.dateText}
          <br />
          {VENUE.name} {VENUE.hall}
        </p>
      </div>
      <div className="scroll" aria-hidden>
        scroll
      </div>
    </section>
  );
}
