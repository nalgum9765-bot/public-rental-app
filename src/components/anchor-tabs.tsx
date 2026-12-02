import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export const TAB_HEIGHT = 44;
/** 구역 사이 Divider 두께 (ui.tsx 의 thick: 12) */
const SECTION_GAP = 12;

/**
 * 한 장짜리 화면에서 탭을 누르면 그 구역으로 스크롤하고, 스크롤하면 탭이 따라 바뀜.
 * 구역 View 는 ScrollView 의 바로 아래 자식이어야 위치(y)가 맞음.
 */
export function useAnchors<K extends string>(keys: readonly K[], gap = SECTION_GAP) {
  // ref 대신 state 로 ScrollView 를 보관 (렌더 중 ref 접근 금지 규칙 때문)
  const [scroller, setScroller] = useState<ScrollViewInstance | null>(null);
  // 위치(y)를 직접 재지 않고 '머리 높이 + 앞 구역들 높이'로 계산.
  // (웹은 위쪽 내용이 줄어도 아래 구역의 onLayout 이 다시 오지 않아서)
  const [headerH, setHeaderH] = useState(0);
  const [heights, setHeights] = useState<Partial<Record<K, number>>>({});
  const [jumping, setJumping] = useState(false);
  const [active, setActive] = useState<K>(keys[0]);

  const ys: Partial<Record<K, number>> = {};
  let acc = headerH + TAB_HEIGHT;
  for (const k of keys) {
    ys[k] = acc;
    acc += (heights[k] ?? 0) + gap;
  }

  const headerProps = {
    onLayout: (e: LayoutChangeEvent) => setHeaderH(e.nativeEvent.layout.height),
  };

  const sectionProps = (k: K) => ({
    testID: `section-${k}`,
    onLayout: (e: LayoutChangeEvent) => {
      const h = e.nativeEvent.layout.height;
      setHeights((prev) => (prev[k] === h ? prev : { ...prev, [k]: h }));
    },
  });

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (jumping) return;
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    // 맨 아래까지 내렸으면 마지막 탭 (마지막 구역이 짧아 위까지 못 올라오는 경우)
    const atBottom = contentOffset.y + layoutMeasurement.height >= contentSize.height - 4;
    const y = contentOffset.y + TAB_HEIGHT + 8;
    let cur = keys[0];
    for (const k of keys) if ((ys[k] ?? Infinity) <= y) cur = k;
    if (atBottom) cur = keys[keys.length - 1];
    if (cur !== active) setActive(cur);
  };

  const jump = (k: K) => {
    const y = ys[k];
    if (y === undefined) return;
    setActive(k);
    setJumping(true);
    scroller?.scrollTo({ y: Math.max(0, y - TAB_HEIGHT), animated: true });
    setTimeout(() => setJumping(false), 700);
  };

  return { setScrollView: setScroller, headerProps, sectionProps, onScroll, active, jump };
}

/** 위에 붙어 따라오는 구역 탭 */
export function AnchorTabBar<K extends string>({
  tabs,
  active,
  onPress,
}: {
  tabs: readonly { key: K; label: string }[];
  active: K;
  onPress: (k: K) => void;
}) {
  const t = useTheme();
  return (
    <View style={[styles.bar, { backgroundColor: t.background, borderBottomColor: t.border }]}>
      {tabs.map(({ key, label }) => {
        const on = key === active;
        return (
          <Pressable
            key={key}
            onPress={() => onPress(key)}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}>
            <Text style={[Type.bodyStrong, { color: on ? t.text : t.textTertiary }]}>{label}</Text>
            {on ? <View style={[styles.underline, { backgroundColor: t.text }]} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    height: TAB_HEIGHT,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.sm,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  underline: { position: 'absolute', bottom: 0, left: 12, right: 12, height: 2, borderRadius: 1 },
});
