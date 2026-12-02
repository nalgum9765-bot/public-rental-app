import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ListingMap } from '@/components/listing-map';
import { EmptyState } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useNotices } from '@/context/notices';
import { useTheme } from '@/hooks/use-theme';

/** 공고 매물 지도 크게 보기: 위는 지도, 아래는 번호별 단지 목록 */
export default function ListingMapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { getById } = useNotices();
  const notice = getById(id);
  const complexes = notice?.complexes ?? [];
  if (!notice || !complexes.length) return <EmptyState mascot="binoculars" title="지도에 표시할 매물이 없어요" />;

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <View style={{ flex: 1.3 }}>
        <ListingMap noticeId={notice.id} complexes={complexes} interactive />
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.lg }}>
        <Text style={[Type.captionStrong, styles.head, { color: t.textSecondary }]}>매물 {complexes.length}곳</Text>
        {complexes.map((c, i) => (
          <Pressable
            key={c.id}
            onPress={() =>
              router.push({
                pathname: '/complex/[noticeId]/[complexId]',
                params: { noticeId: notice.id, complexId: c.id },
              })
            }
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: t.pressed }]}>
            <View style={[styles.pin, { borderColor: t.primary }]}>
              <Text style={[Type.captionStrong, { color: t.primary }]}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[Type.bodyStrong, { color: t.text }]}>{c.name}</Text>
              <Text style={[Type.caption, { color: t.textSecondary }]}>
                {c.kind} · {c.units.map((u) => u.type).join(', ')} · {c.units.reduce((a, u) => a + u.supplyUnits, 0)}호
                공급
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={t.textTertiary} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: Spacing.page, paddingTop: Spacing.md, paddingBottom: Spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.page,
    paddingVertical: 10,
  },
  pin: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
