import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Font, Type } from '@/constants/theme';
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
        headerShown: false, // 각 탭이 직접 큰 제목을 그림
        tabBarActiveTintColor: t.text,
        tabBarInactiveTintColor: t.textTertiary,
        headerTitleStyle: { ...Type.heading },
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: t.background },
        // 한글은 기본 줄높이(10px 글자 기준)보다 높아서 아래가 잘림 → 줄높이 지정
        tabBarLabelStyle: { fontFamily: Font.semibold, fontSize: 11, lineHeight: 15 },
        // 기본 높이(웹 48px)에서는 아이콘+한글 라벨이 들어가지 않아 높이를 늘림 (아래 안전영역 포함)
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingTop: 6,
          backgroundColor: t.tabBar,
          borderTopColor: t.border,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: '홈', tabBarIcon: icon('home-outline', 'home'), headerShown: false }}
      />
      <Tabs.Screen
        name="notices"
        options={{ title: '공고', tabBarIcon: icon('document-text-outline', 'document-text') }}
        // 하단 탭으로 들어오면 이전 필터 없이 '전체'부터 (홈의 '전체보기'는 상태를 넘겨서 들어옴)
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('notices', { status: '' });
          },
        })}
      />
      <Tabs.Screen name="map" options={{ title: '지도', tabBarIcon: icon('map-outline', 'map'), headerShown: false }} />
      <Tabs.Screen
        name="check"
        options={{ title: '자격진단', tabBarIcon: icon('shield-checkmark-outline', 'shield-checkmark') }}
      />
      <Tabs.Screen name="favorites" options={{ title: '관심', tabBarIcon: icon('heart-outline', 'heart') }} />
    </Tabs>
  );
}
