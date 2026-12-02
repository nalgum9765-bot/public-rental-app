import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/notice-card';
import { Divider, EmptyState, ListRow } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useMy } from '@/context/my';
import { useProfile } from '@/context/profile';
import { usePermission } from '@/context/permission';
import { useToast } from '@/context/toast';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, getStatus, parseDate } from '@/lib/date';

/** MY: 내 자격진단 · 내 도구(알림·신청 기록·출퇴근·계산기·용어) · 관심공고 목록 */
export default function FavoritesScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { saved: savedRaw, hasReminder, rescheduleMissing } = useFavorites();
  const { applications, place } = useMy();
  const { profile, eligibleTypes } = useProfile();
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
            <Text style={[Type.display, { color: t.text }]}>MY</Text>
          </View>

          {/* 내 자격진단 */}
          <Pressable
            onPress={() => router.push('/check')}
            style={({ pressed }) => [styles.checkCard, { backgroundColor: t.primarySoft }, pressed && { opacity: 0.85 }]}
            accessibilityRole="button">
            <Ionicons name="shield-checkmark" size={22} color={t.primary} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[Type.bodyStrong, { color: t.text }]}>
                {profile ? `신청 가능한 유형 ${eligibleTypes.length}개` : '자격진단을 해보세요'}
              </Text>
              <Text style={[Type.caption, { color: t.textSecondary }]} numberOfLines={1}>
                {profile
                  ? eligibleTypes.join(' · ') || '조건에 맞는 유형이 없어요'
                  : '나이·소득·자산으로 신청할 수 있는 유형을 알려드려요'}
              </Text>
            </View>
            <Text style={[Type.captionStrong, { color: t.primary }]}>{profile ? '다시 진단' : '진단하기'}</Text>
          </Pressable>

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
          <ListRow
            icon="train"
            iconColor={t.upcoming}
            iconBg={t.upcomingSoft}
            title="출퇴근 기준 장소"
            description={place ? `${place.name} · ${place.area}` : '정하면 매물마다 걸리는 시간을 보여드려요'}
            onPress={() => router.push('/place')}
          />
          <ListRow icon="calculator" title="보증금↔월세 계산기" onPress={() => router.push('/calc')} />
          <ListRow icon="book" title="용어 풀이" onPress={() => router.push('/glossary')} />

          <View style={{ height: Spacing.md }} />
          <Divider />
          <View style={styles.favHead}>
            <Text style={[Type.heading, { color: t.text }]}>관심공고</Text>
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
        <EmptyState
          mascot="love"
          title="아직 저장한 공고가 없어요"
          description={'마음에 드는 공고의 ♡를 누르면\n여기 모이고 마감 전날 알려드려요'}
        />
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
  favHead: { gap: 4, paddingHorizontal: Spacing.page, paddingTop: Spacing.xl },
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
