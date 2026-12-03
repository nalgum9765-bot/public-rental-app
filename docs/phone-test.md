# 폰에서 직접 써 보기 (처음 해보는 분용)

PC 한 대와 휴대폰만 있으면 돼요. 앱 스토어에 올리지 않고도 내 폰에서 바로 열어볼 수 있어요.

## 1. 준비 (한 번만)

1. **PC에 Node.js 설치** — https://nodejs.org 에서 'LTS' 버전을 받아 설치해요.
2. **휴대폰에 Expo Go 설치** — 앱스토어/플레이스토어에서 `Expo Go`를 검색해 설치해요.
3. **PC와 휴대폰을 같은 와이파이에 연결**해요.

## 2. 코드 받기

GitHub에 올라간 뒤라면:

```bash
git clone https://github.com/<내 GitHub 아이디>/public-rental-app.git
cd public-rental-app
```

GitHub 대신 백업 파일(`public-rental-app.bundle`)을 받았다면:

```bash
git clone public-rental-app.bundle public-rental-app
cd public-rental-app
```

## 3. 실행

```bash
npm install          # 처음 한 번 (몇 분 걸려요)
npx expo start
```

화면에 QR 코드가 나오면:

- **아이폰**: 기본 카메라 앱으로 QR을 비추고, 뜨는 알림을 눌러요.
- **안드로이드**: Expo Go 앱을 열고 `Scan QR code`를 눌러요.

잠시 뒤 앱이 열려요. PC에서 코드를 고치면 폰 화면도 바로 바뀌어요.

앱은 배포된 서버(https://public-rental-app.expo.app)에서 **실제 LH 공고**를 받아와요. 인증키 같은 설정은 따로 필요 없어요.

> 폰 없이 먼저 보고 싶다면 PC나 폰 브라우저에서 https://public-rental-app.expo.app 를 열어 보세요. 웹 버전이라 지도·알림은 빠져 있어요.

> 같은 와이파이인데도 안 열리면 `npx expo start --tunnel` 로 실행해 보세요.

## 4. 이것만 확인해 주세요

| 확인할 것 | 어떻게 |
| --- | --- |
| 지도 | 지도 탭, 공고 상세 > 매물 > 지도에서 번호 핀이 보이는지 |
| 마감 알림 | 관심공고 ♡ 저장 → 알림 허용 팝업이 뜨는지 |
| 일정 알림·캘린더 | 공고 상세 > 일정 > [알림] [캘린더] 버튼 |
| 출퇴근 장소 | MY > 출퇴근 기준 장소 > 지도를 눌러 위치 찍기 |
| 첫 실행 소개 | 앱을 처음 열 때 3장 소개가 나오는지 |
| 글자·여백 | 화면이 잘리거나 겹치는 곳이 없는지 (특히 작은 폰) |

## 5. 알아두기

- **Expo Go에서는 '새 공고 백그라운드 확인'이 동작하지 않아요.** 앱을 열었을 때 확인하는 것만 돼요. 진짜 앱(설치 파일)으로 만들면 동작해요.
- **앱 아이콘과 시작 화면**은 Expo Go에서는 Expo 기본 모양으로 보여요. 설치 파일로 만들어야 우리 캐릭터 아이콘이 나와요.
- **설치 파일(APK) 만들기**: Expo 계정을 만든 뒤 `npx eas-cli@latest build -p android --profile preview` 를 실행하면 안드로이드에 바로 설치할 수 있는 파일 링크가 나와요. 설정은 `eas.json`에 넣어 뒀어요.
