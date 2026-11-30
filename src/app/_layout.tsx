import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { FavoritesProvider } from '@/context/favorites';
import { ToastProvider } from '@/context/toast';
import { configureNotifications } from '@/lib/notifications';

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const c = Colors[scheme];

  useEffect(() => {
    configureNotifications();
  }, []);

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, primary: c.primary, background: c.background, card: c.card, border: c.border, text: c.text },
      }}>
      <ToastProvider>
        <FavoritesProvider>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="notice/[id]" options={{ title: '공고 상세', headerBackTitle: '뒤로' }} />
          </Stack>
        </FavoritesProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
