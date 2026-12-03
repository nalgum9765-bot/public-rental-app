# 임대주택 알리미 (공공임대주택 정보 앱)

LH·SH·GH 등 공공임대주택 모집공고를 모아 보고, 자격을 자가진단하고, 관심공고 마감 알림을 받는 Expo(React Native) 앱입니다.

> ⚠️ API 설정 전에는 **샘플 데이터**로 동작합니다. 샘플 공고·금액과 자격 기준값은 예시이며 실제가 아닙니다.

## 주요 기능

| 화면 | 기능 |
| --- | --- |
| 모집공고 | 검색(단지명·지역·대상), 상태·지역·주택유형 필터, **나에게 맞는 공고만 보기**(자격진단 결과 기준), 마감 임박순 정렬, D-day 표시 |
| 온보딩 | 처음 실행 때 3장 소개 (건너뛰기 가능, 한 번만) |
| 지도 | 단지 위치를 지도에 핀으로 표시 (상태별 색상), 말풍선 탭 → 상세 |
| 자격진단 | 나이·가구원수·소득·자산·자동차·혼인·무주택 여부로 영구/국민/행복/통합공공/매입임대 자격 판정 + 맞는 공고 추천. 입력값은 기기에만 저장 (전세임대·장기전세는 아직 판정 안 함) |
| MY (탭) | 내 자격진단 요약, 새 공고 알림·신청 기록·출퇴근 장소·계산기·용어 풀이 바로가기, 관심공고(♡ 저장 시 **마감 전날 오전 9시 로컬 알림**) |
| 새 공고 알림 | 관심 지역·유형을 고르면 새 공고가 올라올 때 알림 (앱 실행·새로고침·백그라운드 주기 확인). 알림을 누르면 해당 공고로 이동 |
| 매물 비교 | 공고 안의 매물을 최대 3개 골라 비용·면적·모집인원·단지 조건을 나란히 비교 (항목별 가장 유리한 값 강조) |
| 신청 서류 체크리스트 | 공고 유형·대상별 자주 요구되는 서류 목록 + 발급처(정부24 등) 바로가기, 체크 상태는 기기에 저장 |
| 일정 알림·캘린더 | 접수·서류 제출·당첨 발표·계약 일정마다 당일 오전 9시 알림, 휴대폰 캘린더에 추가 (웹은 .ics 내려받기) |
| 전환 계산기 | 보증금↔월세 상호전환 계산 (전환이율은 공고에 맞게 바꿔 입력) |
| 용어 풀이 | 공고 용어(전용면적, 도시근로자 월평균소득 등) ⓘ 설명 + 검색 가능한 전체 목록 |
| 내 신청 기록 | 신청한 공고의 진행 단계(신청·서류·예비·당첨·계약·미당첨)와 메모 |
| 출퇴근 시간 | 기준 장소(주요 역)를 고르면 매물마다 대중교통 예상 시간(직선거리 기반 어림값), 가까운 순 정렬 |

## 실행

```bash
npm install
npx expo start      # QR 코드를 휴대폰의 Expo Go 앱으로 스캔
```

자세한 단계(처음 해보는 분용)는 [docs/phone-test.md](docs/phone-test.md)를 보세요.

- 지도(`react-native-maps`)와 알림(`expo-notifications`)은 휴대폰에서 확인하세요. 웹(`npm run web`)에서는 지도 대신 목록이 보이고 알림은 꺼집니다.
- Android 스토어 빌드 시 Google Maps API 키가 필요합니다 (`app.json` → `android.config.googleMaps.apiKey`).

## 실제 데이터 연동 (LH 공고 API)

```
앱 ──▶ https://public-rental-app.expo.app/api/notices (EAS Hosting, 인증키 보관) ──▶ 공공데이터포털 LH API
```

**지금 상태 (2026-12-03): 배포 완료, 실제 공고가 나와요.** 앱은 기본으로 위 서버를 써요.

- Expo 프로젝트: `@gaony/public-rental-app` (대시보드: https://expo.dev/accounts/gaony/projects/public-rental-app)
- 인증키는 서버에만 있어요: EAS 환경변수 `DATA_GO_KR_SERVICE_KEY` (production, secret). 앱 번들에는 없어요.
- 받는 공고: 임대주택(06) + 주거복지(13, 매입임대) 분류, 최근 90일 게시분, 분류당 최대 500건

**공고 대표 이미지 (조감도)**: `/api/notice-image` 가 LH 청약플러스 공고 페이지의 이미지 목록에서 '단지조감도'를 골라 전달해요 (배치도·교통망도·평면도는 제외, CDN 1일 캐시). 2026-12-03 기준 접수 중 공고 43건 중 23건에 이미지가 있어요. 매입임대처럼 단지가 하나가 아닌 공고와 LH가 이미지를 안 올린 공고는 건물 그림이 나와요.
- ⚠️ **출시 전 확인**: LH 이미지의 이용 조건(저작권)을 확인하지 못했어요. 화면에 'LH'·'이미지: LH 청약플러스' 출처를 표시하고 있고, 문제가 되면 `src/data/api.ts`의 `SHOW_LH_IMAGES = false` 한 줄로 끌 수 있어요.
- 조감도가 없으면 **카카오 로드뷰**: 공고 제목의 단지 이름(예: '구미황상3')으로 `/api/place`(카카오 장소 검색, 7일 캐시)가 위치를 찾고, `/api/roadview`가 로드뷰 페이지를 만들어 상세 화면 위쪽에 띄워요. 로드뷰가 없는 곳은 지도+핀. 위치는 '추정 위치'로 표시.
- 카카오 키: Expo 환경변수 `KAKAO_REST_API_KEY`(Sensitive, 서버 전용), `EXPO_PUBLIC_KAKAO_JS_KEY`(Plain text, 도메인 public-rental-app.expo.app 등록). ⚠️ Expo Hosting은 **Secret 변수를 서버에 전달하지 않아요** — 서버용 키는 Sensitive로.

**공고 상세 정보** (`/api/notice-detail`, CDN 6시간 캐시): LH 청약플러스 공고 페이지에서 접수기간·서류접수·당첨자 발표·계약 일정과 단지(이름·주소·세대수·난방·입주예정월)·주택형 표(전용면적·공급 세대·보증금/월세)를 읽어요 (`src/lib/lh-detail.ts`, 2026-12-03 실제 페이지 4개로 확인, 테스트 `tests/lh-detail.test.ts`). 단지 주소는 카카오 주소 검색으로 좌표를 찾아 로드뷰·지도에 써요. 매입임대는 단지 대신 주택 목록 구조라 아직 읽지 않아요.

**미리보기 배포** (기존 사이트는 그대로): `EXPO_PUBLIC_API_BASE_URL= npx expo export -p web && npx eas-cli@latest deploy --environment production --alias preview` → https://public-rental-app--preview.expo.app

**다시 배포하기** (코드를 고친 뒤)
```bash
npx expo export -p web
npx eas-cli@latest deploy --prod --environment production
```

**인증키 바꾸기**: `npx eas-cli@latest env:set production --name DATA_GO_KR_SERVICE_KEY --value <새 키> --visibility secret` 후 다시 배포

**로컬에서 서버까지 직접 돌려보기**: `.env`에 `DATA_GO_KR_SERVICE_KEY`를 넣고 `EXPO_PUBLIC_API_BASE_URL=http://<PC 주소>:8081` 로 `npx expo start`

인증키 신청: [분양임대공고문 조회 서비스](https://www.data.go.kr/data/15058530/openapi.do) (매물 정보용 [공급정보 조회 서비스](https://www.data.go.kr/data/15056765/openapi.do)도 신청 권장). 응답 형식은 2026-12-03 실제 키로 확인했어요 (`tests/fixtures/lh-real.json`).

API 호출이 실패하면 앱은 자동으로 샘플 데이터를 보여주고 상단에 안내를 띄웁니다.

**목록 API의 한계**: 접수 시작일, 임대료, 공급대상, 좌표가 없습니다. 그래서 실제 공고는 공고일을 시작일로 쓰고, 지도에는 나오지 않으며, 상세 화면에 '원문 확인' 안내가 표시됩니다. 지도에 띄우려면 공고 상세 API + 주소→좌표 변환(카카오/네이버 지오코딩 등)을 추가해야 합니다.

## 새 공고 알림의 동작 방식

- 공고를 불러올 때마다 이전에 본 공고 ID와 비교 → 관심 조건에 맞는 새 공고가 있으면 로컬 알림
- 알림을 켜는 순간의 공고는 '이미 본 것'으로 처리 (기존 공고로 알림이 쏟아지지 않게)
- 백그라운드 확인(`expo-background-task`)은 **개발 빌드/스토어 앱에서만** 동작하고 Expo Go에서는 안 됩니다. 실행 주기는 OS가 정합니다 (iOS는 하루 몇 번 수준일 수 있음)
- 확실한 실시간 알림이 필요하면 다음 단계로 서버에서 주기적으로 확인 후 푸시 알림(Expo Push) 보내는 구조를 권장합니다

## 개발 명령어

```bash
npm test            # LH 응답 변환·새 공고 판정 테스트
npm run typecheck
npm run lint
npm run check:lh    # 실제 LH API 응답 확인 (키 필요)
python3 scripts/make-icons.py   # 앱 아이콘·스플래시 이미지 다시 만들기 (Pillow 필요)
```

## 디자인

- 글꼴: [Pretendard](https://github.com/orioncactus/pretendard) (SIL Open Font License 1.1) — `assets/fonts/`
- 색·글자 크기·간격은 `src/constants/theme.ts` 한 곳에서 관리합니다 (라이트/다크 모드).
- 색은 블랙·화이트·회색이 기본이고, 캐릭터 색만 살짝: 크림(몸통)은 홈 띠·그림 바탕, 코랄(하트)은 마감 임박·하트·경고.
- **글자 크기 상한**: 지금 크기(본문 14, 설명 12, 제목 15~22)보다 키우지 않아요. 강조는 굵기·색으로.
- 공통 부품(칩, 버튼, 카드 등)은 `src/components/ui.tsx`

## 캐릭터

- 앱 캐릭터 '집'의 원본 시트: `design/mascot-sheet.png` (사용자 제공)
- 포즈별로 잘라 배경을 투명하게 만든 그림: `assets/images/mascot/*.png` → `src/components/mascot.tsx`의 `<Mascot pose="wave" />`
- 쓰는 곳: 앱 아이콘·스플래시·파비콘(wave), 첫 실행 소개(wave·shield·calendar), 홈 로고, 빈 화면(EmptyState `mascot`), 자격진단 결과(starry/question), 서류 체크(checklist)
- 지금 원본 해상도(포즈당 약 300px)를 키워서 아이콘을 만들었어요. 1024px 이상 원본이 있으면 아이콘이 더 선명해져요.

## 폴더 구조

```
src/
  app/                    # 화면 (Expo Router)
    (tabs)/index.tsx      # 모집공고 목록
    (tabs)/map.tsx        # 지도
    (tabs)/check.tsx      # 자격 자가진단
    (tabs)/favorites.tsx  # 관심공고
    notice/[id].tsx       # 공고 상세
  data/notices.ts         # 샘플 공고 데이터
  data/api.ts             # 데이터 소스 (API 서버 → 실패 시 샘플)
  app/api/notices+api.ts  # 서버 API 라우트 (LH API 프록시, 인증키 보관)
  app/alerts.tsx          # 새 공고 알림 설정
  lib/lh.ts               # LH 응답 → 앱 공고 변환
  lib/new-notice-alerts.ts, lib/alert-match.ts  # 새 공고 판정·알림
  lib/background.ts       # 백그라운드 주기 확인
  lib/eligibility.ts      # 자격 판정 규칙·기준값
  lib/notifications.ts    # 마감 알림 예약
  context/favorites.tsx   # 관심공고 저장 (AsyncStorage)
```

## 출시 준비 문서

- 폰에서 써 보기: [docs/phone-test.md](docs/phone-test.md)
- 개인정보 처리방침 초안: [docs/privacy-policy.md](docs/privacy-policy.md)
- 스토어 등록 문구 초안: [docs/store-listing.md](docs/store-listing.md)
- 스토어 스크린샷(1290×2796): `docs/store-screenshots/`
- 설치 파일 빌드 설정: `eas.json`

## 다음 단계

1. **API 키 발급 후 응답 형식 검증** (위 '실제 데이터 연동' 3번)
2. **자격 기준 해마다 갱신** — 지금은 2026년 공고 기준(도시근로자 월평균소득·기준 중위소득·자산). 2027년 공고가 나오면 `src/lib/eligibility.ts`의 `BASE_INCOME_100_WON`, `MEDIAN_INCOME_100_WON`, `LIMITS`, `CRITERIA`를 바꾸고 `npm test`로 확인. 영구임대 자산 기준은 아직 미확인.
3. 출퇴근 시간을 실제 길찾기 API(카카오·네이버 등)로 교체, 서류 목록을 공고문 기준으로 갱신.
4. SH·GH 공고 추가, 지도용 지오코딩, 서버 푸시 알림, 공고 PDF 요약 등.
