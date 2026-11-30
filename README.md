# 임대주택 알리미 (공공임대주택 정보 앱)

LH·SH·GH 등 공공임대주택 모집공고를 모아 보고, 자격을 자가진단하고, 관심공고 마감 알림을 받는 Expo(React Native) 앱입니다.

> ⚠️ 현재는 **샘플 데이터**로 동작합니다. 공고·금액·자격 기준값은 모두 예시이며 실제 공고가 아닙니다.

## 주요 기능

| 탭 | 기능 |
| --- | --- |
| 모집공고 | 검색(단지명·지역·대상), 상태(접수중/예정/마감)·지역·주택유형 필터, 마감 임박순 정렬, D-day 표시 |
| 지도 | 단지 위치를 지도에 핀으로 표시 (상태별 색상), 말풍선 탭 → 상세 |
| 자격진단 | 나이·가구원수·소득·자산·자동차·혼인·무주택 여부로 영구/국민/행복/통합공공/매입임대 자격 판정 + 맞는 공고 추천 |
| 관심공고 | ♡ 저장(기기에 보관), 저장 시 **마감 전날 오전 9시 로컬 알림** 자동 예약 |

## 실행

```bash
npm install
npx expo start      # QR 코드를 휴대폰의 Expo Go 앱으로 스캔
```

- 지도(`react-native-maps`)와 알림(`expo-notifications`)은 휴대폰에서 확인하세요. 웹(`npm run web`)에서는 지도 대신 목록이 보이고 알림은 꺼집니다.
- Android 스토어 빌드 시 Google Maps API 키가 필요합니다 (`app.json` → `android.config.googleMaps.apiKey`).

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
  data/api.ts             # 데이터 소스 (← 실제 API 연동 시 여기만 교체)
  lib/eligibility.ts      # 자격 판정 규칙·기준값
  lib/notifications.ts    # 마감 알림 예약
  context/favorites.tsx   # 관심공고 저장 (AsyncStorage)
```

## 다음 단계

1. **실제 데이터 연동** — [공공데이터포털](https://www.data.go.kr)에서 LH 분양임대공고 API 등 활용신청 → `src/data/api.ts`의 `fetchNotices()` 교체. 인증키는 앱에 넣지 말고 서버(프록시)를 거쳐 호출 권장. 지도용 좌표는 주소 → 좌표 변환(지오코딩)이 필요합니다.
2. **자격 기준 갱신** — `src/lib/eligibility.ts`의 `BASE_INCOME_100`, `LIMITS`를 최신 고시 기준으로 업데이트.
3. 새 공고 푸시 알림(관심 지역·유형 구독), 공고 PDF 요약 등.
