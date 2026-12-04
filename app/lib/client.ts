'use client';

/** 화면 하단 토스트 메시지 (Toast 컴포넌트가 수신) */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent('app:toast', { detail: message }));
}

/** BGM 일시정지 요청 (전체 영상 재생 등) */
export function pauseBgm() {
  window.dispatchEvent(new Event('app:bgm-pause'));
}

/**
 * 클립보드 복사. 카카오톡 인앱 브라우저처럼 Clipboard API가 막힌 환경을 위해
 * textarea + execCommand 방식으로 한 번 더 시도합니다.
 */
export async function copyText(text: string, done = '복사되었습니다') {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
    return;
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    toast(ok ? done : `복사에 실패했어요: ${text}`);
  } catch {
    toast(`복사에 실패했어요: ${text}`);
  }
}

export const pad2 = (n: number) => String(n).padStart(2, '0');
