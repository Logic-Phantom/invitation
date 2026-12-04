# 모바일 청첩장 (Mobile Wedding Invitation)

채명 & 서현의 모바일 청첩장입니다. Next.js로 만든 한 페이지짜리 청첩장이며, **틀(코드)은 누구나 가져다 쓰실 수 있습니다.**
단, 저희 사진·영상·음악 등 개인 자료는 사용할 수 없어요. 아래 [사용 안내](#사용-안내-license)를 꼭 읽어 주세요.

**데모:** https://invitation-dusky-psi.vercel.app

---

## 사용 안내 (License)

이 저장소는 자유롭게 포크·수정·배포해서 **여러분의 청첩장으로 사용하셔도 됩니다.** 출처 표기는 감사하지만 필수는 아닙니다.

| 구분 | 사용 가능 여부 |
|---|---|
| 코드 (`app/`, `scripts/`, 설정 파일), 레이아웃·디자인 | ✅ 자유롭게 사용 가능 (MIT) |
| `public/images/` 의 모든 사진 (갤러리, 커버, 손글씨 인사말, 파비콘, 공유 이미지) | ❌ 사용 불가 |
| `public/videos/` 의 모든 영상 | ❌ 사용 불가 |
| `public/music/` 의 음악 (커버곡, 원곡 저작권은 원저작자에게 있음) | ❌ 사용 불가 |
| `app/config.ts` 안의 이름·날짜·계좌 등 개인 정보 | ❌ 본인 정보로 교체해서 사용 |

정리하면 **이미지·영상·음악은 빼고 틀만** 쓰실 수 있습니다. 자세한 내용은 [LICENSE](LICENSE) 파일을 확인해 주세요.

---

## 화면 구성

위에서부터 아래 순서로 보여집니다.

1. **커버**: 짧은 무음 영상이 바로 반복 재생되고, 위에 이름·일시·장소가 표시됩니다.
2. **초대 인사말**: 손글씨 이미지(또는 텍스트)와 혼주 표기
3. **함께한 시간**: 처음 만난 날부터 오늘까지 며칠째인지 표시
4. **예식 일시**: 달력, 카운트다운, D-day, 예식 3일 전부터는 기상청 예보 표시
5. **갤러리**: 끊김 없는 무한 루프 슬라이드, 사진을 누르면 전체 화면 뷰어, 전체 영상 보기
6. **오시는 길**: 카카오맵, 네이버 지도/카카오맵/티맵 길찾기 버튼, 교통·주차 안내, 주소 복사
7. **마음 전하실 곳**: 신랑측·신부측 계좌를 펼쳐 보고 복사
8. **공유하기**: 카카오톡 공유, 링크 복사
9. **배경음악**: 오른쪽 위 버튼으로 켜고 끄기 (첫 터치 때 자동 재생)

예식 시각이 지나면 카운트다운과 날씨가 사라지고 감사 문구로 바뀝니다.

## 기술 스택

- Next.js 16 (App Router), React 19, TypeScript
- 스타일: 순수 CSS (`app/globals.css`) + CSS 변수 테마
- 폰트: 고운바탕, Cormorant Garamond (`next/font`), Pretendard (CDN)
- 외부 연동: 카카오맵 JS SDK, 카카오톡 공유 SDK v2, 기상청 단기예보 API
- 그 외 UI 라이브러리 의존성 없음 (슬라이더도 브라우저 기본 scroll-snap으로 구현)

## 프로젝트 구조

```
app/
├── config.ts              # ★ 청첩장 내용은 전부 여기서 수정
├── layout.tsx             # 폰트, 메타데이터(카카오톡/링크 미리보기)
├── page.tsx               # 섹션 순서
├── globals.css            # 디자인 전체 (색상은 :root 변수)
├── api/weather/route.ts   # 기상청 예보 프록시 (서울 리전에서 실행)
├── lib/
│   ├── client.ts          # 복사, 토스트, BGM 이벤트 헬퍼
│   └── date.ts            # 한국 시간 기준 날짜 계산
└── components/            # 섹션별 컴포넌트
    ├── Cover.tsx  Greeting.tsx  Together.tsx  WeddingDate.tsx
    ├── Gallery.tsx  Location.tsx  Account.tsx  Share.tsx
    └── Bgm.tsx  Toast.tsx  RevealObserver.tsx
public/
├── images/                # cover-poster.jpg, og.jpg, gallery/N.jpg, gallery/thumb-N.jpg …
├── videos/                # cover.mp4(커버 루프), wedding.mp4(전체 영상)
└── music/                 # wedding.mp3
scripts/faststart.py       # mp4 스트리밍 최적화 (재인코딩 없음)
vercel.json                # 서버 함수 리전: 서울(icn1)
```

## 동작 원리

- **무한 루프 갤러리**: 사진 묶음을 3벌 이어 붙이고, 스크롤이 멈추면 같은 사진의 가운데 벌로 순간 이동합니다. 사용자는 끝이 없는 것처럼 보이고, 브라우저 기본 스크롤을 쓰기 때문에 모바일에서도 부드럽습니다. 자동 넘김은 손을 대는 순간 멈춥니다.
- **커버 영상**: 첫 프레임 이미지를 먼저 그린 뒤, 영상이 재생되기 시작하면 서서히 바꿔 보여 줍니다. 커버용 영상은 짧고 가볍게(약 4MB) 만들고 `faststart`로 인코딩해서 다운로드가 끝나기 전에 재생됩니다.
- **날씨**: 기상청 단기예보는 약 3일 뒤까지만 나오므로, 그 전에는 평년 기온을 보여 주고 3일 전부터 실제 예보로 바뀝니다. 공공데이터포털이 해외 IP를 막는 경우가 있어 API는 서울 리전에서 실행합니다.
- **복사**: 카카오톡 인앱 브라우저처럼 Clipboard API가 막힌 환경에서도 동작하도록 대체 방식을 함께 사용합니다.

## 내 청첩장으로 만들기

### 1. 설치

```bash
git clone https://github.com/Logic-Phantom/invitation.git
cd invitation
npm install
```

Node.js 20.9 이상이 필요합니다.

### 2. 정보 바꾸기: `app/config.ts`

이름, 혼주, 예식 일시, 장소 좌표, 교통 안내, 계좌, 배경음악 제목까지 이 파일 하나에서 바꿉니다.
비워 둔 항목(예: `transit.subway`)은 화면에 나타나지 않습니다.

- 장소 좌표(`lat`, `lng`)는 카카오맵에서 장소를 우클릭하면 확인할 수 있습니다.
- 기상청 격자(`kmaGrid`)는 기상청 단기예보 API 문서의 격자 좌표 엑셀에서 찾을 수 있습니다.
- 색상은 `app/globals.css` 맨 위 `:root` 의 `--accent`, `--ink` 등을 바꾸면 됩니다.

### 3. 사진·영상·음악 교체

**저희 파일은 모두 지우고** 본인 파일로 바꿔 주세요.

| 파일 | 설명 |
|---|---|
| `public/images/gallery/1.jpg …` | 갤러리 사진 (긴 변 1600px 정도면 충분) |
| `public/images/gallery/thumb-1.jpg …` | 썸네일 (짧은 변 240px) |
| `public/images/cover-poster.jpg` | 커버 영상 첫 프레임 |
| `public/images/og.jpg` | 카카오톡·링크 미리보기 (1200×630) |
| `public/images/wedding-text.png` | 손글씨 인사말 (없으면 `config.ts` 의 `greetingImage` 를 비우세요) |
| `public/videos/cover.mp4` | 커버용 짧은 무음 루프 |
| `public/videos/wedding.mp4` | 전체 영상 (없으면 `film` 을 비우세요) |
| `public/music/wedding.mp3` | 배경음악 (저작권에 문제가 없는 음원을 사용하세요) |

[ffmpeg](https://ffmpeg.org/)가 있으면 아래처럼 만들 수 있습니다.

```bash
# 커버 루프: 원본에서 9초, 720p, 무음, 스트리밍 최적화
ffmpeg -i 원본.mp4 -t 9 -an -vf "scale=1280:-2" -c:v libx264 -crf 26 -preset slow -movflags +faststart public/videos/cover.mp4
# 커버 첫 프레임
ffmpeg -ss 0.5 -i public/videos/cover.mp4 -frames:v 1 -q:v 4 public/images/cover-poster.jpg
# 전체 영상을 재인코딩 없이 스트리밍 최적화만 (ffmpeg 없이도 가능)
python scripts/faststart.py 원본.mp4 public/videos/wedding.mp4
```

### 4. 환경 변수

로컬에서는 `.env.local` 파일을, 배포 시에는 Vercel 프로젝트 설정의 Environment Variables 를 사용합니다.

| 이름 | 필수 | 설명 |
|---|---|---|
| `NEXT_PUBLIC_KAKAO_MAP_API_KEY` | 지도 | 카카오 디벨로퍼스 앱의 **JavaScript 키** |
| `NEXT_PUBLIC_KAKAO_APP_KEY` | 카톡 공유 | 같은 JavaScript 키 |
| `KMA_API_KEY` | 선택 | 공공데이터포털 "기상청_단기예보 조회서비스" 인증키 (없으면 평년 기온만 표시) |
| `NEXT_PUBLIC_SITE_URL` | 선택 | 커스텀 도메인을 쓸 때만 (예: `https://our-wedding.com`) |

카카오 디벨로퍼스 → 앱 → 플랫폼 키 → JavaScript 키 → **JavaScript SDK 도메인**에 배포 주소와 `http://localhost:3000` 을 등록해야 지도와 공유가 동작합니다.

### 5. 실행 · 배포

```bash
npm run dev      # http://localhost:3000
npm run build    # 프로덕션 빌드 확인
```

GitHub 저장소를 Vercel에 연결하면 push 할 때마다 자동으로 배포됩니다.

---

Made with love by 채명 & 서현.
