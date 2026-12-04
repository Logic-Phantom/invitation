'use client';

import { useEffect, useRef, useState } from 'react';
import { VENUE } from '../config';
import { copyText } from '../lib/client';

declare global {
  interface Window {
    kakao?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  }
}

const MAP_SDK = 'https://dapi.kakao.com/v2/maps/sdk.js';

function loadKakaoMaps(appKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.kakao?.maps) return window.kakao.maps.load(() => resolve());
    let script = document.querySelector<HTMLScriptElement>(`script[src^="${MAP_SDK}"]`);
    if (!script) {
      script = document.createElement('script');
      script.src = `${MAP_SDK}?appkey=${appKey}&autoload=false`;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', () => window.kakao.maps.load(() => resolve()), { once: true });
    script.addEventListener('error', () => reject(new Error('kakao maps load failed')), { once: true });
  });
}

export default function Location() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapState, setMapState] = useState<'loading' | 'ready' | 'error'>('loading');
  const { lat, lng, name } = VENUE;

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_KAKAO_MAP_API_KEY;
    if (!key) {
      setMapState('error');
      return;
    }
    let cancelled = false;
    const el = mapRef.current;
    // 화면 가까이 왔을 때만 지도 SDK 로드
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        loadKakaoMaps(key)
          .then(() => {
            if (cancelled || !el) return;
            const { maps } = window.kakao;
            const pos = new maps.LatLng(lat, lng);
            const map = new maps.Map(el, { center: pos, level: 4 });
            new maps.Marker({ position: pos }).setMap(map);
            map.setZoomable(false); // 페이지 스크롤 중 실수로 확대되는 것 방지
            setMapState('ready');
          })
          .catch(() => !cancelled && setMapState('error'));
      },
      { rootMargin: '400px' },
    );
    if (el) io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [lat, lng]);

  const q = encodeURIComponent(name);
  const openTmap = (e: React.MouseEvent) => {
    e.preventDefault();
    const start = Date.now();
    window.location.href = `tmap://route?goalname=${q}&goalx=${lng}&goaly=${lat}`;
    // 앱이 없으면 페이지가 그대로 남아 있으므로 스토어로 안내
    setTimeout(() => {
      if (document.hidden || Date.now() - start > 2500) return;
      const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      window.location.href = ios
        ? 'https://apps.apple.com/kr/app/id431589174'
        : 'https://play.google.com/store/apps/details?id=com.skt.tmap.ku';
    }, 1500);
  };

  const rows = [
    ['지하철', VENUE.transit.subway],
    ['버스', VENUE.transit.bus],
    ['주차', VENUE.transit.parking],
  ].filter(([, v]) => v);

  return (
    <section className="center">
      <div className="rv">
        <div className="label">Location</div>
        <h2 className="h">오시는 길</h2>
        <div className="venue">
          {VENUE.name} · {VENUE.hall}
        </div>
        <div className="addr">
          {VENUE.address.replace('서울특별시', '서울')}
          <button type="button" className="chip-btn" onClick={() => copyText(VENUE.address, '주소가 복사되었습니다')}>
            복사
          </button>
        </div>
      </div>
      <div className="map rv">
        <div ref={mapRef} aria-label={`${name} 지도`}>
          {mapState === 'error' && (
            <div style={{ height: '100%', display: 'grid', placeItems: 'center' }}>지도를 불러오지 못했어요</div>
          )}
        </div>
      </div>
      <div className="navs rv">
        <a href={`https://map.naver.com/p/search/${q}`} target="_blank" rel="noopener noreferrer">
          네이버 지도
        </a>
        <a href={`https://map.kakao.com/link/to/${q},${lat},${lng}`} target="_blank" rel="noopener noreferrer">
          카카오맵
        </a>
        <a href="#tmap" onClick={openTmap}>
          티맵
        </a>
      </div>
      {rows.length > 0 && (
        <div className="info rv">
          {rows.map(([k, v]) => (
            <dl key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </dl>
          ))}
        </div>
      )}
    </section>
  );
}
