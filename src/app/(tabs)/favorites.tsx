import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/notice-card';
import { EmptyState, pressScale } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, getStatus, parseDate } from '@/lib/date';
import { notificationsSupported } from '@/lib/notifications';

export default function FavoritesScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { saved: savedRaw } = useFavorites();

  const saved = useMemo(
    () => [...savedRaw].sort((a, b) => parseDate(a.applyEnd).getTime() - parseDate(b.applyEnd).getTime()),
    [savedRaw],
  );

  const closingSoon = saved.filter(
    (n) => getStatus(n.applyStart, n.applyEnd) === 'open' && daysUntil(n.applyEnd) <= 3,
  ).length;

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      contentContainerStyle={[styles.list, { paddingTop: insets.top + Spacing.lg }]}
      data={saved}
      keyExtractor={(n) => n.id}
      renderItem={({ item }) => <NoticeCard notice={item} />}
      ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={[Type.display, styles.title, { color: t.text }]}>관심공고</Text>

          {closingSoon > 0 ? (
            <View style={[styles.alertBox, { backgroundColor: t.dangerSoft }]}>
              <Ionicons name="alarm" size={20} color={t.danger} />
              <Text style={[Type.bodyStrong, { color: t.danger, flex: 1 }]}>
                3일 안에 마감되는 공고가 {closingSoon}건 있어요
              </Text>
            </View>
          ) : null}

          <Pressable
            onPress={() => router.push('/alerts')}
            style={({ pressed }) => [styles.row, { backgroundColor: t.card }, pressScale(pressed)]}>
            <View style={[styles.rowIcon, { backgroundColor: t.primarySoft }]}>
              <Ionicons name="notifications" size={18} color={t.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[Type.bodyStrong, { color: t.text }]}>새 공고 알림</Text>
              <Text style={[Type.caption, { color: t.textTertiary }]}>관심 지역·유형에 새 공고가 뜨면 알려드려요</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={t.textTertiary} />
          </Pressable>

          {saved.length > 0 ? (
            <View style={styles.listHead}>
              <Text style={[Type.captionStrong, { color: t.textSecondary }]}>
                저장한 공고 {saved.length}건 · 마감 임박순
              </Text>
              {notificationsSupported ? (
                <Text style={[Type.caption, { color: t.textTertiary }]}>마감 전날 알림</Text>
              ) : null}
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          icon="heart-outline"
          title="아직 저장한 공고가 없어요"
          description={'공고의 ♡ 를 누르면 여기에 모이고\n마감 전날 알림을 받을 수 있어요'}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: Spacing.lg, paddingBottom: 32 },
  header: { gap: Spacing.sm, marginBottom: Spacing.sm },
  title: { paddingHorizontal: Spacing.xs, marginBottom: Spacing.md },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg, borderRadius: Radius.lg },
  rowIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  listHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xs,
    marginTop: Spacing.lg,
  },
});
