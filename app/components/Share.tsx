'use client';

import { useEffect } from 'react';
import { COUPLE, SITE, VENUE, WEDDING } from '../config';
import { copyText, toast } from '../lib/client';

declare global {
  interface Window {
    Kakao?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  }
}

const KAKAO_SDK = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';

function ensureKakao(): Promise<boolean> {
  const key = process.env.NEXT_PUBLIC_KAKAO_APP_KEY;
  if (!key) return Promise.resolve(false);
  return new Promise((resolve) => {
    const init = () => {
      if (!window.Kakao) return resolve(false);
      if (!window.Kakao.isInitialized()) window.Kakao.init(key);
      resolve(true);
    };
    if (window.Kakao) return init();
    let s = document.querySelector<HTMLScriptElement>(`script[src="${KAKAO_SDK}"]`);
    if (!s) {
      s = document.createElement('script');
      s.src = KAKAO_SDK;
      s.async = true;
      document.head.appendChild(s);
    }
    s.addEventListener('load', init, { once: true });
    s.addEventListener('error', () => resolve(false), { once: true });
  });
}

export default function Share() {
  useEffect(() => {
    void ensureKakao();
  }, []);

  const shareKakao = async () => {
    const ok = await ensureKakao();
    if (!ok) {
      toast('카카오톡 공유를 불러오지 못했어요');
      return;
    }
    const url = window.location.origin + window.location.pathname;
    window.Kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title: `${COUPLE.groom.name} ♥ ${COUPLE.bride.name} 결혼합니다`,
        description: `${WEDDING.dateText}\n${VENUE.name}`,
        imageUrl: window.location.origin + SITE.ogImage,
        imageWidth: 1200,
        imageHeight: 630,
        link: { mobileWebUrl: url, webUrl: url },
      },
      buttons: [{ title: '청첩장 보기', link: { mobileWebUrl: url, webUrl: url } }],
    });
  };

  return (
    <section className="center" style={{ paddingBottom: 72 }}>
      <div className="rv">
        <div className="label">Share</div>
        <h2 className="h">함께 나눠 주세요</h2>
      </div>
      <div className="share rv">
        <button type="button" className="primary" onClick={shareKakao}>
          카카오톡 공유
        </button>
        <button
          type="button"
          onClick={() => copyText(window.location.origin + window.location.pathname, '링크가 복사되었습니다')}
        >
          링크 복사
        </button>
      </div>
    </section>
  );
}
