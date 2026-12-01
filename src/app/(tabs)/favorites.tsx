import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/notice-card';
import { Divider, EmptyState, ListRow } from '@/components/ui';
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
      contentContainerStyle={{ paddingTop: insets.top + Spacing.lg, paddingBottom: 32 }}
      data={saved}
      keyExtractor={(n) => n.id}
      renderItem={({ item }) => <NoticeCard notice={item} />}
      ListHeaderComponent={
        <View>
          <View style={styles.head}>
            <Text style={[Type.display, { color: t.text }]}>관심공고</Text>
            {closingSoon > 0 ? (
              <Text style={[Type.bodyStrong, { color: t.danger }]}>
                ⏰ 3일 안에 마감되는 공고가 {closingSoon}건 있어요
              </Text>
            ) : saved.length > 0 ? (
              <Text style={[Type.body, { color: t.textTertiary }]}>마감이 가까운 순서로 보여드려요</Text>
            ) : null}
          </View>

          <ListRow
            icon="notifications"
            iconColor={t.primary}
            iconBg={t.primarySoft}
            title="새 공고 알림"
            description="관심 지역·유형에 새 공고가 뜨면 알려드려요"
            onPress={() => router.push('/alerts')}
          />

          <View style={{ height: Spacing.md }} />
          <Divider />

          {saved.length > 0 ? (
            <View style={styles.listHead}>
              <Text style={[Type.captionStrong, { color: t.textSecondary }]}>저장한 공고 {saved.length}건</Text>
              {notificationsSupported ? (
                <View style={[styles.pill, { backgroundColor: t.fill }]}>
                  <Text style={[Type.tiny, { color: t.textTertiary }]}>마감 전날 알림 켜짐</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          emoji="💙"
          title="아직 저장한 공고가 없어요"
          description={'마음에 드는 공고의 ♡를 누르면\n여기 모이고 마감 전날 알려드려요'}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  head: { gap: 8, paddingHorizontal: Spacing.page, paddingBottom: Spacing.xl },
  listHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xs,
  },
  pill: { paddingHorizontal: 8, height: 22, borderRadius: Radius.pill, justifyContent: 'center' },
});
