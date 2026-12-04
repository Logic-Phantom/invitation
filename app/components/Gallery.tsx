'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MEDIA } from '../config';
import { pad2, pauseBgm } from '../lib/client';

const IMGS = MEDIA.gallery;
const N = IMGS.length;
/** 3벌을 이어 붙이고 항상 가운데 벌에 머물게 해서 끊김 없는 무한 루프를 만듭니다. */
const COPIES = 3;
const AUTOPLAY_MS = 4000;

const mod = (k: number) => ((k % N) + N) % N;

function useLoopTrack(ref: React.RefObject<HTMLDivElement | null>, onIndex: (i: number) => void) {
  const posOf = useCallback(
    (k: number) => {
      const el = ref.current;
      if (!el) return 0;
      const child = el.children[k] as HTMLElement;
      return child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2;
    },
    [ref],
  );

  const nearest = useCallback(() => {
    const el = ref.current;
    if (!el || !el.children.length) return N;
    const first = el.children[0] as HTMLElement;
    const second = el.children[1] as HTMLElement;
    const step = second.offsetLeft - first.offsetLeft;
    return Math.round((el.scrollLeft - posOf(0)) / step);
  }, [ref, posOf]);

  /** 스냅을 잠시 끄고 같은 사진의 가운데 벌로 순간이동 */
  const jump = useCallback(
    (k: number) => {
      const el = ref.current;
      if (!el) return;
      el.style.scrollSnapType = 'none';
      el.scrollLeft = posOf(k);
      void el.offsetHeight;
      el.style.scrollSnapType = '';
    },
    [ref, posOf],
  );

  const go = useCallback((k: number) => ref.current?.scrollTo({ left: posOf(k), behavior: 'smooth' }), [ref, posOf]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let settle: ReturnType<typeof setTimeout>;
    const recentre = () => {
      const k = nearest();
      if (k < N || k >= 2 * N) jump(mod(k) + N);
    };
    const onScroll = () => {
      onIndex(mod(nearest()));
      clearTimeout(settle);
      settle = setTimeout(recentre, 140);
    };
    const onResize = () => jump(mod(nearest()) + N);
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('scrollend', recentre);
    window.addEventListener('resize', onResize);
    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('scrollend', recentre);
      window.removeEventListener('resize', onResize);
      clearTimeout(settle);
    };
  }, [ref, nearest, jump, onIndex]);

  return { jump, go, nearest };
}

export default function Gallery() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [wide, setWide] = useState<boolean[]>(() => IMGS.map(() => false));
  const [viewer, setViewer] = useState<number | null>(null);
  const [film, setFilm] = useState(false);
  const autoRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const track = useLoopTrack(trackRef, setActive);

  const stopAuto = useCallback(() => {
    if (autoRef.current) clearInterval(autoRef.current);
    autoRef.current = null;
  }, []);

  // 시작 위치 + 자동 넘김 (손대면 멈춤, 화면 밖이면 쉬기)
  useEffect(() => {
    track.jump(N);
    const el = trackRef.current;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.5 });
    if (el) io.observe(el);
    autoRef.current = setInterval(() => {
      if (visible && !document.hidden) track.go(track.nearest() + 1);
    }, AUTOPLAY_MS);
    const stop = () => stopAuto();
    el?.addEventListener('pointerdown', stop, { passive: true });
    el?.addEventListener('touchstart', stop, { passive: true });
    el?.addEventListener('wheel', stop, { passive: true });
    return () => {
      stopAuto();
      io.disconnect();
      el?.removeEventListener('pointerdown', stop);
      el?.removeEventListener('touchstart', stop);
      el?.removeEventListener('wheel', stop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 영상 팝업: 배경 스크롤 잠금 + ESC
  useEffect(() => {
    if (!film) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFilm(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [film]);

  const goTo = (i: number) => {
    stopAuto();
    const k = track.nearest();
    track.go(k - mod(k) + i);
  };

  const all = Array.from({ length: COPIES }, (_, c) => IMGS.map((img, i) => ({ ...img, i, key: `${c}-${i}` }))).flat();

  return (
    <section className="gallery">
      <div className="head rv">
        <div>
          <div className="label">Gallery</div>
          <h2 className="h">우리의 순간들</h2>
        </div>
        <div className="count" aria-live="polite">
          {pad2(active + 1)} / {pad2(N)}
        </div>
      </div>

      <div className="track" ref={trackRef}>
        {all.map((img) => (
          <button
            key={img.key}
            type="button"
            className={`slide${wide[img.i] ? ' wide' : ''}`}
            onClick={() => {
              stopAuto();
              setViewer(img.i);
            }}
            aria-label={`${img.alt} 크게 보기`}
          >
            {wide[img.i] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="bg" src={img.thumb} alt="" aria-hidden />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="fg"
              src={img.src}
              alt=""
              loading="lazy"
              decoding="async"
              onLoad={(e) => {
                const t = e.currentTarget;
                const isWide = t.naturalWidth > t.naturalHeight * 1.05;
                if (isWide !== wide[img.i]) setWide((w) => w.map((v, j) => (j === img.i ? isWide : v)));
              }}
            />
          </button>
        ))}
      </div>

      <div className="progress" aria-hidden>
        <i style={{ width: `${100 / N}%`, left: `${(100 / N) * active}%` }} />
      </div>
      <div className="thumbs">
        {IMGS.map((img, i) => (
          <button key={img.thumb} type="button" className={i === active ? 'on' : undefined} onClick={() => goTo(i)} aria-label={`${i + 1}번째 사진`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.thumb} alt="" loading="lazy" />
          </button>
        ))}
      </div>

      {MEDIA.film && (
        <button
          type="button"
          className="film-link"
          onClick={() => {
            stopAuto();
            pauseBgm();
            setFilm(true);
          }}
        >
          <span>Our film</span>
          <span>전체 영상 보기 · {MEDIA.filmLength} ▸</span>
        </button>
      )}

      {viewer !== null && <Viewer start={viewer} onClose={() => setViewer(null)} />}

      {film && (
        <div className="viewer" role="dialog" aria-modal="true" aria-label="전체 영상">
          <div className="film-wrap">
            <video src={MEDIA.film} poster={MEDIA.coverPoster} controls autoPlay playsInline preload="metadata" />
          </div>
          <button type="button" className="x" onClick={() => setFilm(false)}>
            CLOSE
          </button>
        </div>
      )}
    </section>
  );
}

function Viewer({ start, onClose }: { start: number; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(start);
  const view = useLoopTrack(ref, setIdx);

  useEffect(() => {
    view.jump(N + start);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') view.go(view.nearest() + 1);
      if (e.key === 'ArrowLeft') view.go(view.nearest() - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label="사진 크게 보기">
      <div className="lt" ref={ref}>
        {Array.from({ length: COPIES }, (_, c) =>
          IMGS.map((img, i) => (
            <div key={`${c}-${i}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} />
            </div>
          )),
        )}
      </div>
      <button type="button" className="x" onClick={onClose}>
        CLOSE
      </button>
      <div className="n">
        {pad2(idx + 1)} / {pad2(N)}
      </div>
    </div>
  );
}
