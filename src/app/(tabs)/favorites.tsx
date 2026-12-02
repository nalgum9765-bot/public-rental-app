import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/notice-card';
import { Divider, EmptyState, ListRow } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useMy } from '@/context/my';
import { usePermission } from '@/context/permission';
import { useToast } from '@/context/toast';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, getStatus, parseDate } from '@/lib/date';

export default function FavoritesScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { saved: savedRaw, hasReminder, rescheduleMissing } = useFavorites();
  const { applications } = useMy();
  const { state: perm, enable } = usePermission();
  const toast = useToast();
  const alertsOn = perm === 'granted';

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
      renderItem={({ item }) => {
        const closed = getStatus(item.applyStart, item.applyEnd) === 'closed';
        const note =
          perm === 'unsupported' || closed
            ? undefined
            : hasReminder(item.id)
              ? { text: '🔔 마감 전날 오전 9시 알림', color: t.open }
              : { text: '🔕 마감 알림 없음', color: t.textTertiary };
        return <NoticeCard notice={item} note={note} />;
      }}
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
          <ListRow
            icon="document-text"
            iconColor={t.open}
            iconBg={t.openSoft}
            title="내 신청 기록"
            description={applications.length ? `${applications.length}건 · 진행 상황과 메모` : '신청한 공고의 진행 상황과 메모'}
            onPress={() => router.push('/applications')}
          />

          {saved.length > 0 && (perm === 'undetermined' || perm === 'denied') ? (
            <View style={[styles.warn, { backgroundColor: t.upcomingSoft }]}>
              <Text style={[Type.caption, { color: t.text, flex: 1 }]}>
                알림이 꺼져 있어 저장한 공고의 마감 알림을 받을 수 없어요
                {perm === 'denied' ? ' (휴대폰 설정에서 켜주세요)' : ''}
              </Text>
              <Pressable
                onPress={async () => {
                  if (await enable()) {
                    const n = await rescheduleMissing();
                    toast.show(n ? `알림을 켜고 ${n}개 공고에 마감 알림을 예약했어요` : '알림을 켰어요');
                  }
                }}
                style={[styles.warnBtn, { backgroundColor: t.card }]}
                accessibilityRole="button">
                <Text style={[Type.captionStrong, { color: t.text }]}>
                  {perm === 'denied' ? '설정 열기' : '알림 켜기'}
                </Text>
              </Pressable>
            </View>
          ) : null}
          <View style={{ height: Spacing.md }} />
          <Divider />

          {saved.length > 0 ? (
            <View style={styles.listHead}>
              <Text style={[Type.captionStrong, { color: t.textSecondary }]}>저장한 공고 {saved.length}건</Text>
              {alertsOn ? (
                <View style={[styles.pill, { backgroundColor: t.openSoft }]}>
                  <Text style={[Type.tiny, { color: t.open }]}>마감 알림 켜짐</Text>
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
  warn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  warnBtn: { paddingHorizontal: 12, height: 32, borderRadius: Radius.sm, justifyContent: 'center' },
});
