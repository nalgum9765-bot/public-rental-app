import { Tabs } from 'expo-router/js-tabs';
import { type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LineIcon, type LineIconName } from '@/components/line-icon';
import { Font, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

function icon(name: LineIconName) {
  function TabIcon({ focused, color }: { color: ColorValue; focused: boolean; size: number }) {
    return <LineIcon name={name} size={25} filled={focused} color={color as string} />;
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
        options={{ title: '홈', tabBarIcon: icon('home'), headerShown: false }}
      />
      <Tabs.Screen
        name="notices"
        options={{ title: '공고', tabBarIcon: icon('notices') }}
        // 하단 탭으로 들어오면 이전 필터 없이 '전체'부터 (홈의 '전체보기'는 상태를 넘겨서 들어옴)
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('notices', { status: '' });
          },
        })}
      />
      <Tabs.Screen name="saved" options={{ title: '관심', tabBarIcon: icon('saved') }} />
      <Tabs.Screen name="my" options={{ title: 'MY', tabBarIcon: icon('my') }} />
    </Tabs>
  );
}
