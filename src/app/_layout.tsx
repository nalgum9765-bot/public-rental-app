import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { FavoritesProvider } from '@/context/favorites';
import { NotificationRouter } from '@/components/notification-router';
import { NoticesProvider } from '@/context/notices';
import { ProfileProvider } from '@/context/profile';
import { useHydrated } from '@/hooks/use-hydrated';
import { ToastProvider } from '@/context/toast';
import '@/lib/background'; // 백그라운드 작업 정의 (전역 범위에서 실행돼야 함)
import { configureNotifications } from '@/lib/notifications';

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const c = Colors[scheme];

  const hydrated = useHydrated();

  useEffect(() => {
    configureNotifications();
  }, []);

  // 웹 서버 렌더링 시 서버(UTC)와 브라우저(KST)의 날짜·테마가 달라 하이드레이션 오류가 나므로
  // 웹에서는 브라우저에서만 화면을 그림 (API 라우트를 쓰기 위해 output: server 를 사용 중)
  if (Platform.OS === 'web' && !hydrated) return null;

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
      }}>
      <ToastProvider>
        <NoticesProvider>
          <FavoritesProvider>
            <ProfileProvider>
              <NotificationRouter />
              <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="notice/[id]" options={{ title: '공고 상세', headerBackTitle: '뒤로' }} />
                <Stack.Screen name="alerts" options={{ title: '새 공고 알림', headerBackTitle: '뒤로' }} />
              </Stack>
            </ProfileProvider>
          </FavoritesProvider>
        </NoticesProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
