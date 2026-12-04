/**
 * 청첩장에 들어가는 모든 정보는 이 파일 하나에서 관리합니다.
 * 템플릿으로 쓰실 때는 이 파일과 public/ 아래 사진·영상·음악만 바꾸면 됩니다.
 */

export type Person = {
  name: string;
  /** 이름만 (성 제외) — 인사말, 혼주 표기에 사용 */
  firstName: string;
};

export type AccountItem = {
  /** 예: 신랑, 아버지, 어머니 */
  role: string;
  name: string;
  bank: string;
  number: string;
};

export const SITE = {
  title: '채명 & 서현',
  description: '2026년 6월 27일 토요일 오후 2시 40분, 더베뉴지서울',
  /** 카카오톡/링크 미리보기 이미지 (public/ 기준 경로) */
  ogImage: '/images/og.jpg',
};

export const COUPLE = {
  groom: {
    name: '임채명',
    firstName: '채명',
    father: '임영택',
    mother: '김정혜',
    /** 예: 장남, 차남, 아들 */
    relation: '차남',
  },
  bride: {
    name: '김서현',
    firstName: '서현',
    father: '김경복',
    mother: '박향미',
    relation: '차녀',
  },
};

export const WEDDING = {
  /** 한국 시간(+09:00) 기준 예식 시각 */
  dateTime: '2026-06-27T14:40:00+09:00',
  dateText: '2026년 6월 27일 토요일 오후 2시 40분',
  /** 처음 만난 날 — '함께한 시간'에 사용. 비우면 섹션이 숨겨집니다. */
  metOn: '2015-06-27',
};

export const VENUE = {
  name: '더베뉴지서울',
  hall: '2층 베뉴지홀',
  address: '서울특별시 강서구 강서로 388',
  lat: 37.5601257,
  lng: 126.8393084,
  /** 기상청 단기예보 격자 좌표 (서울 강서구) */
  kmaGrid: { nx: 58, ny: 126 },
  /** 비워 둔 항목은 화면에 표시되지 않습니다. */
  transit: {
    subway: '',
    bus: '',
    parking:
      '건물 지하 주차장 이용 가능 (3시간 무료)\n주차 공간이 제한적이니 가급적 대중교통을 이용해 주세요.\n주차장 입구는 건물 정면에서 우측으로 50m 지점에 있습니다.',
  },
};

export const ACCOUNTS: { groom: AccountItem[]; bride: AccountItem[] } = {
  groom: [
    { role: '신랑', name: '임채명', bank: '신한은행', number: '110-123-456789' },
    { role: '아버지', name: '임영택', bank: '신한은행', number: '110-123-456789' },
    { role: '어머니', name: '김정혜', bank: '신한은행', number: '110-123-456789' },
  ],
  bride: [
    { role: '신부', name: '김서현', bank: '국민은행', number: '123-456-789012' },
    { role: '아버지', name: '김경복', bank: '국민은행', number: '123-456-789012' },
    { role: '어머니', name: '박향미', bank: '국민은행', number: '123-456-789012' },
  ],
};

export const MEDIA = {
  /** 커버: 짧게 반복되는 무음 영상 + 첫 프레임 이미지 */
  coverVideo: '/videos/cover.mp4',
  coverPoster: '/images/cover-poster.jpg',
  /** 전체 영상 (없으면 빈 문자열) */
  film: '/videos/wedding.mp4',
  filmLength: '3:45',
  /** 손글씨 인사말 이미지. 비우면 greeting 텍스트가 대신 표시됩니다. */
  greetingImage: '/images/wedding-text.png',
  greeting:
    '서로 마주 보며 다져온 사랑을\n이제 함께 한 곳을 바라보며 걸어갈 수 있는\n큰 사랑으로 키우고자 합니다.\n\n채명, 서현 두 사람이 사랑의 이름으로\n지켜나갈 수 있게 앞날을 축복해 주시면\n감사하겠습니다.',
  gallery: [1, 2, 3, 4, 5, 6].map((n) => ({
    src: `/images/gallery/${n}.jpg`,
    thumb: `/images/gallery/thumb-${n}.jpg`,
    alt: `사진 ${n}`,
  })),
  bgm: '/music/wedding.mp3',
  bgmTitle: '물론 (허각) — Vocal by 서현',
};
