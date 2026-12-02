import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useMy } from '@/context/my';
import { useToast } from '@/context/toast';
import { PLACES } from '@/data/places';
import { useTheme } from '@/hooks/use-theme';

/** 출퇴근·통학 기준 장소 고르기 → 매물마다 예상 시간 표시 */
export default function PlaceScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { place, setPlace } = useMy();
  const [q, setQ] = useState('');
  const list = PLACES.filter((p) => !q.trim() || `${p.name} ${p.area}`.includes(q.trim()));

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}
      keyboardShouldPersistTaps="handled"
      data={list}
      keyExtractor={(p) => p.name}
      ListHeaderComponent={
        <View style={styles.head}>
          <Text style={[Type.body, { color: t.textSecondary }]}>
            직장이나 학교에서 가까운 곳을 고르면, 매물마다 대중교통 예상 시간을 보여드려요.
          </Text>
          {place ? (
            <View style={[styles.current, { backgroundColor: t.primarySoft }]}>
              <Text style={[Type.bodyStrong, { color: t.primary, flex: 1 }]}>지금 기준: {place.name}</Text>
              <Pressable
                onPress={() => {
                  setPlace(null);
                  toast.show('출퇴근 기준 장소를 지웠어요');
                }}
                hitSlop={8}>
                <Text style={[Type.captionStrong, { color: t.textSecondary }]}>지우기</Text>
              </Pressable>
            </View>
          ) : null}
          <View style={[styles.search, { backgroundColor: t.fill }]}>
            <Ionicons name="search" size={16} color={t.textTertiary} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="역·지역 검색 (예: 강남, 판교)"
              placeholderTextColor={t.textTertiary}
              style={[styles.input, { color: t.text }]}
              accessibilityLabel="장소 검색"
            />
          </View>
        </View>
      }
      renderItem={({ item }) => {
        const on = place?.name === item.name;
        return (
          <Pressable
            onPress={() => {
              setPlace(item);
              toast.show(`${item.name} 기준으로 출퇴근 시간을 보여드릴게요`);
              router.back();
            }}
            style={({ pressed }) => [styles.row, { borderBottomColor: t.border }, pressed && { backgroundColor: t.pressed }]}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}>
            <Ionicons name="train-outline" size={18} color={on ? t.primary : t.textTertiary} />
            <Text style={[on ? Type.bodyStrong : Type.body, { color: on ? t.primary : t.text, flex: 1 }]}>{item.name}</Text>
            <Text style={[Type.caption, { color: t.textTertiary }]}>{item.area}</Text>
          </Pressable>
        );
      }}
      ListEmptyComponent={<EmptyState emoji="🚉" title="목록에 없는 장소예요" description="가까운 큰 역을 골라주세요" />}
      ListFooterComponent={
        <Text style={[Type.caption, styles.foot, { color: t.textTertiary }]}>
          예상 시간은 직선거리로 어림한 값이에요(걷기·환승 포함 대략치). 실제 경로는 지도 앱에서 확인하세요.
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  head: { padding: Spacing.page, gap: Spacing.md },
  current: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderRadius: Radius.md },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, borderRadius: Radius.md, paddingHorizontal: 12 },
  input: { flex: 1, fontFamily: Font.medium, fontSize: 14, padding: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.page,
    height: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  foot: { padding: Spacing.page },
});
