import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/notice-card';
import { EmptyState } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { usePermission } from '@/context/permission';
import { useToast } from '@/context/toast';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, parseDate, noticeStatus } from '@/lib/date';

/** 관심 탭: 저장한 공고를 마감이 가까운 순으로, 마감 알림 상태와 함께 */
export default function SavedScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { saved: savedRaw, hasReminder, rescheduleMissing } = useFavorites();
  const { state: perm, enable } = usePermission();
  const toast = useToast();
  const alertsOn = perm === 'granted';

  const saved = useMemo(
    () => [...savedRaw].sort((a, b) => parseDate(a.applyEnd).getTime() - parseDate(b.applyEnd).getTime()),
    [savedRaw],
  );

  const closingSoon = saved.filter((n) => noticeStatus(n) === 'open' && daysUntil(n.applyEnd) <= 3).length;

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      contentContainerStyle={{ paddingTop: insets.top + Spacing.lg, paddingBottom: 32 }}
      data={saved}
      keyExtractor={(n) => n.id}
      renderItem={({ item }) => {
        const closed = noticeStatus(item) === 'closed';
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
          </View>

          <View style={styles.favHead}>
            {closingSoon > 0 ? (
              <Text style={[Type.captionStrong, { color: t.danger }]}>
                ⏰ 3일 안에 마감되는 공고가 {closingSoon}건 있어요
              </Text>
            ) : saved.length > 0 ? (
              <Text style={[Type.caption, { color: t.textTertiary }]}>마감이 가까운 순서로 보여드려요</Text>
            ) : null}
          </View>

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
        <View style={{ paddingTop: 80 }}>
          <EmptyState
            mascot="love"
            title="아직 저장한 공고가 없어요"
            description={'마음에 드는 공고의 ♡를 누르면\n여기 모이고 마감 전날 알려드려요'}
          />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: Spacing.page, paddingBottom: Spacing.md },
  checkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.page,
    marginBottom: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
  },
  favHead: { gap: 4, paddingHorizontal: Spacing.page },
  listHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.md,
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
