import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { Pressable, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function icon(name: IconName, activeName: IconName) {
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? activeName : name} color={color as string} size={size} />;
  }
  return TabIcon;
}

export default function TabLayout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.textSecondary,
        headerTitleStyle: { fontWeight: '800' },
        // 한글은 기본 줄높이(10px 글자 기준)보다 높아서 아래가 잘림 → 줄높이 지정
        tabBarLabelStyle: { fontSize: 11, lineHeight: 15 },
        // 기본 높이(웹 48px)에서는 아이콘+한글 라벨이 들어가지 않아 높이를 늘림 (아래 안전영역 포함)
        tabBarStyle: { height: 58 + insets.bottom },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: '모집공고',
          tabBarIcon: icon('document-text-outline', 'document-text'),
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/alerts')}
              hitSlop={10}
              style={{ marginRight: 16 }}
              accessibilityLabel="새 공고 알림 설정">
              <Ionicons name="notifications-outline" size={22} color={t.text} />
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen name="map" options={{ title: '지도', tabBarIcon: icon('map-outline', 'map'), headerShown: false }} />
      <Tabs.Screen
        name="check"
        options={{ title: '자격진단', tabBarIcon: icon('checkmark-circle-outline', 'checkmark-circle') }}
      />
      <Tabs.Screen name="favorites" options={{ title: '관심공고', tabBarIcon: icon('heart-outline', 'heart') }} />
    </Tabs>
  );
}
