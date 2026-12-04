'use client';

import { useEffect, useRef, useState } from 'react';
import { MEDIA } from '../config';

/**
 * 배경음악. 모바일 브라우저는 소리 있는 자동재생을 막기 때문에
 * 첫 터치/클릭 때 재생을 시작합니다. 사용자가 직접 끄면 다시 켜지 않습니다.
 */
export default function Bgm() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const userStopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [chip, setChip] = useState(false);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.6;
    const start = () => {
      if (!userStopped.current && a.paused) a.play().catch(() => undefined);
    };
    const events = ['touchstart', 'pointerdown', 'keydown'] as const;
    const onFirst = () => {
      start();
      events.forEach((ev) => document.removeEventListener(ev, onFirst));
    };
    a.play().catch(() => events.forEach((ev) => document.addEventListener(ev, onFirst, { passive: true })));
    const onPauseReq = () => a.pause();
    const onVisibility = () => {
      if (document.hidden) a.pause();
      else start();
    };
    window.addEventListener('app:bgm-pause', onPauseReq);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      events.forEach((ev) => document.removeEventListener(ev, onFirst));
      window.removeEventListener('app:bgm-pause', onPauseReq);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      userStopped.current = false;
      a.play().catch(() => undefined);
    } else {
      userStopped.current = true;
      a.pause();
    }
    setChip(true);
    setTimeout(() => setChip(false), 2200);
  };

  if (!MEDIA.bgm) return null;
  return (
    <>
      <audio
        ref={audioRef}
        src={MEDIA.bgm}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className={`bgm${playing ? '' : ' off'}`}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={toggle}
        aria-label={playing ? '배경음악 끄기' : '배경음악 켜기'}
        aria-pressed={playing}
      >
        <span className="eq" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>
      <div className={`bgm-chip${chip ? ' show' : ''}`} aria-hidden>
        {playing ? '♪ ' : ''}
        {MEDIA.bgmTitle}
      </div>
    </>
  );
}
