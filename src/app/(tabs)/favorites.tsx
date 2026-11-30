import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { NoticeCard } from '@/components/notice-card';
import { EmptyState } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, getStatus, parseDate } from '@/lib/date';
import { notificationsSupported } from '@/lib/notifications';

export default function FavoritesScreen() {
  const t = useTheme();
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
      contentContainerStyle={styles.list}
      data={saved}
      keyExtractor={(n) => n.id}
      renderItem={({ item }) => <NoticeCard notice={item} />}
      ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
      ListHeaderComponent={
        <View>
          <Pressable
            onPress={() => router.push('/alerts')}
            style={({ pressed }) => [
              styles.alertLink,
              { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.8 : 1 },
            ]}>
            <Ionicons name="notifications-outline" size={20} color={t.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.alertTitle, { color: t.text }]}>새 공고 알림</Text>
              <Text style={[styles.summarySub, { color: t.textSecondary }]}>
                관심 지역·유형에 새 공고가 올라오면 알려드려요
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={t.textSecondary} />
          </Pressable>
          {saved.length > 0 ? (
            <View style={[styles.summary, { backgroundColor: closingSoon ? t.upcomingSoft : t.primarySoft }]}>
              <Text style={[styles.summaryText, { color: closingSoon ? t.upcoming : t.primary }]}>
                {closingSoon
                  ? `⏰ 3일 안에 마감되는 공고가 ${closingSoon}건 있어요`
                  : `저장한 공고 ${saved.length}건 · 마감 임박 순으로 정렬했어요`}
              </Text>
              {notificationsSupported ? (
                <Text style={[styles.summarySub, { color: t.textSecondary }]}>
                  저장할 때 마감 전날 오전 9시 알림이 자동으로 예약돼요.
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          title="아직 저장한 공고가 없어요"
          description="공고 카드의 ♡ 를 누르면 여기에 모이고, 마감 전날 알림을 받을 수 있어요."
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: Spacing.lg, paddingBottom: 40 },
  summary: { padding: Spacing.md, borderRadius: 12, marginBottom: Spacing.md, gap: 4 },
  summaryText: { fontSize: 14, fontWeight: '700' },
  summarySub: { fontSize: 12 },
  alertLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.md,
  },
  alertTitle: { fontSize: 15, fontWeight: '700' },
});
