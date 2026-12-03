import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router/stack';
import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { Colors, Font, FontFiles, Type } from '@/constants/theme';
import { FavoritesProvider } from '@/context/favorites';
import { MyProvider } from '@/context/my';
import { NotificationRouter } from '@/components/notification-router';
import { Onboarding } from '@/components/onboarding';
import { NoticesProvider } from '@/context/notices';
import { PermissionProvider } from '@/context/permission';
import { ProfileProvider } from '@/context/profile';
import { RegionProvider } from '@/context/region';
import { useHydrated } from '@/hooks/use-hydrated';
import { ToastProvider } from '@/context/toast';
import '@/lib/background'; // 백그라운드 작업 정의 (전역 범위에서 실행돼야 함)
import { configureNotifications } from '@/lib/notifications';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const c = Colors[scheme];

  const hydrated = useHydrated();
  const [fontsLoaded, fontError] = useFonts(FontFiles);
  const ready = fontsLoaded || Boolean(fontError); // 글꼴을 못 불러와도 기본 글꼴로 진행

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  useEffect(() => {
    configureNotifications();
  }, []);

  // 웹: 화면 이동 때 브라우저 탭 제목이 비워지지 않게 '집줘'로 유지
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const APP = '집줘 – 공공임대 공고 알리미';
    const fix = () => {
      if (!document.title.trim()) document.title = APP;
    };
    fix();
    const head = document.querySelector('head');
    if (!head) return;
    const obs = new MutationObserver(fix);
    obs.observe(head, { subtree: true, childList: true, characterData: true });
    return () => obs.disconnect();
  }, []);

  // 웹 서버 렌더링 시 서버(UTC)와 브라우저(KST)의 날짜·테마가 달라 하이드레이션 오류가 나므로
  // 웹에서는 브라우저에서만 화면을 그림 (API 라우트를 쓰기 위해 output: server 를 사용 중)
  if ((Platform.OS === 'web' && !hydrated) || !ready) return null;

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: c.primary,
          background: c.background,
          card: c.card,
          border: c.border,
          text: c.text,
        },
        fonts: {
          regular: { fontFamily: Font.regular, fontWeight: 'normal' },
          medium: { fontFamily: Font.medium, fontWeight: 'normal' },
          bold: { fontFamily: Font.semibold, fontWeight: 'normal' },
          heavy: { fontFamily: Font.bold, fontWeight: 'normal' },
        },
      }}>
      <ToastProvider>
        <NoticesProvider>
          <PermissionProvider>
            <FavoritesProvider>
              <ProfileProvider>
                <RegionProvider>
                  <MyProvider>
                  <NotificationRouter />
                  <Onboarding />
                  <Stack
                    screenOptions={{
                      headerShadowVisible: false,
                      headerStyle: { backgroundColor: c.background },
                      headerTitleStyle: { ...Type.heading },
                      headerBackButtonDisplayMode: 'minimal',
                      headerTintColor: c.text,
                    }}>
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                    <Stack.Screen name="notice/[id]" options={{ title: '' }} />
                    <Stack.Screen name="map" options={{ title: '지도로 보기' }} />
                    <Stack.Screen name="check" options={{ title: '자격진단' }} />
                    <Stack.Screen name="alerts" options={{ title: '새 공고 알림' }} />
                    <Stack.Screen name="complex/[noticeId]/[complexId]" options={{ title: '단지 정보' }} />
                    <Stack.Screen name="listing-map/[id]" options={{ title: '매물 지도' }} />
                    <Stack.Screen name="compare/[noticeId]" options={{ title: '매물 비교' }} />
                    <Stack.Screen name="docs/[noticeId]" options={{ title: '신청 서류 체크' }} />
                    <Stack.Screen name="calc" options={{ title: '보증금↔월세 계산기' }} />
                    <Stack.Screen name="glossary" options={{ title: '용어 풀이' }} />
                    <Stack.Screen name="faq" options={{ title: '자주 묻는 질문' }} />
                    <Stack.Screen name="place" options={{ title: '출퇴근 위치 등록' }} />
                    <Stack.Screen name="applications" options={{ title: '내 신청 기록' }} />
                  </Stack>
                  </MyProvider>
                </RegionProvider>
              </ProfileProvider>
            </FavoritesProvider>
          </PermissionProvider>
        </NoticesProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
