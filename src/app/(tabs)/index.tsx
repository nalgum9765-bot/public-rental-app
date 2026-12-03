import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet } from '@/components/filter-sheet';
import { LineIcon } from '@/components/line-icon';
import { Mascot } from '@/components/mascot';
import { daysSinceAnnounce, NoticeRow } from '@/components/notice-row';
import { pressScale, Skeleton } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useRegion } from '@/context/region';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, noticeStatus } from '@/lib/date';
import { sortNotices } from '@/lib/notice-sort';

const LIMIT = 5; // 홈은 요약만 (전체 목록·검색은 공고 탭)

type Filter = 'new' | 'upcoming' | 'mine' | 'saved';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'new', label: '새 공고' },
  { key: 'upcoming', label: '접수 예정' },
  { key: 'mine', label: '나에게 맞는' },
  { key: 'saved', label: '관심' },
];

/** 공고일 최근 순 */
const byNewest = (list: Notice[]) => [...list].sort((a, b) => b.announceDate.localeCompare(a.announceDate));

/** 홈: 상황에 맞는 한 줄 · 검색 · 필터 칩 · 새 공고 순 목록 */
export default function HomeScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { notices, source, loading } = useNotices();
  const initialLoading = loading && notices.length === 0;
  const { region, setRegion } = useRegion();
  const { profile, eligibleTypes } = useProfile();
  const { saved } = useFavorites();
  // 자격진단 결과에서 '나에게 맞는 공고 보러 가기'로 들어오면 filter=mine
  const params = useLocalSearchParams<{ filter?: Filter }>();
  const [picked, setFilter] = useState<Filter | null>(null);
  const filter: Filter = picked ?? (params.filter && FILTERS.some((f) => f.key === params.filter) ? params.filter : 'new');
  const [sheetOpen, setSheetOpen] = useState(false);
  const regionName = region ?? '전국';

  const live = useMemo(
    () => notices.filter((n) => (!region || n.region === region) && noticeStatus(n) !== 'closed'),
    [notices, region],
  );
  const lists: Record<Filter, Notice[]> = {
    new: byNewest(live),
    upcoming: sortNotices(live.filter((n) => noticeStatus(n) === 'upcoming')),
    mine: profile ? byNewest(live.filter((n) => eligibleTypes.includes(n.type))) : [],
    saved: sortNotices(saved.filter((n) => noticeStatus(n) !== 'closed')),
  };
  const items = lists[filter];

  // ── 상황별 첫 줄 ──
  const newThisWeek = live.filter((n) => daysSinceAnnounce(n) <= 7).length;
  const savedSoon = lists.saved.filter((n) => noticeStatus(n) === 'open' && daysUntil(n.applyEnd) <= 1);
  const headline: { a: string; em?: string; b: string } = initialLoading
    ? { a: '공고를', b: '불러오고 있어요' }
    : savedSoon.length
      ? {
          a: `관심공고 ${savedSoon.length}건이`,
          em: savedSoon.some((n) => daysUntil(n.applyEnd) === 0) ? '오늘 마감' : '내일 마감',
          b: '돼요',
        }
      : profile && lists.mine.length
        ? { a: '내가 신청할 수 있는 공고', em: `${lists.mine.length}건`, b: '이 열려 있어요' }
        : newThisWeek
          ? { a: '이번 주 새 공고가', em: `${newThisWeek}건`, b: ' 올라왔어요' }
          : { a: '오늘도 내 집 찾기,', b: '새 공고부터 같이 볼까요?' };

  const toList = (status: string, focus = false): Href => ({
    pathname: '/notices',
    params: { status, ...(focus ? { focus: '1' } : {}) },
  });

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 28 }}>
        <View style={styles.topBar}>
          <View style={styles.brand}>
            <Mascot pose="wave" width={40} />
            <Text style={[Type.subheading, { color: t.text, fontFamily: Font.bold }]}>임대주택 알리미</Text>
          </View>
          <Pressable
            onPress={() => router.push('/alerts')}
            hitSlop={10}
            style={({ pressed }) => [styles.iconBtn, pressScale(pressed)]}
            accessibilityLabel="새 공고 알림 설정">
            <LineIcon name="bell" size={26} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Pressable
            onPress={() => setSheetOpen(true)}
            style={[styles.region, { backgroundColor: t.fill }]}
            accessibilityRole="button"
            accessibilityLabel={`지역 선택, 현재 ${regionName}`}>
            <LineIcon name="map" size={16} />
            <Text style={[Type.bodyStrong, { color: t.text }]}>{regionName}</Text>
            <Text style={[Type.caption, { color: t.textTertiary }]}>지역 바꾸기</Text>
            <Ionicons name="chevron-down" size={13} color={t.textTertiary} />
          </Pressable>
          <Text style={[styles.headline, { color: t.text }]}>
            {headline.a}
            {'\n'}
            {headline.em ? <Text style={{ color: t.danger }}>{headline.em}</Text> : null}
            {headline.b}
          </Text>
        </View>

        <Pressable
          onPress={() => router.navigate(toList('', true))}
          accessibilityRole="search"
          style={[styles.search, { backgroundColor: t.fill }]}>
          <LineIcon name="search" size={18} color={t.textSecondary} />
          <Text style={[Type.body, { color: t.textTertiary }]}>단지명, 지역으로 검색</Text>
        </Pressable>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {FILTERS.map((f) => {
            const on = f.key === filter;
            const count = f.key === 'new' ? 0 : lists[f.key].length;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={[styles.chip, { backgroundColor: on ? t.text : t.fill }]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}>
                <Text style={[Type.captionStrong, { color: on ? t.background : t.textSecondary }]}>
                  {f.label}
                  {count ? ` ${count}` : ''}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {initialLoading ? (
          <RowsSkeleton />
        ) : filter === 'mine' && !profile ? (
          <CheckPromo />
        ) : items.length === 0 ? (
          <Text style={[Type.body, styles.empty, { color: t.textTertiary }]}>
            {filter === 'saved'
              ? '저장한 공고가 없어요. 공고의 ♡를 누르면 여기 모여요'
              : filter === 'upcoming'
                ? '접수 예정인 공고가 없어요'
                : `${regionName}에 진행 중인 공고가 없어요`}
          </Text>
        ) : (
          <>
            {items.slice(0, LIMIT).map((n) => (
              <NoticeRow key={n.id} notice={n} />
            ))}
            {items.length > LIMIT ? (
              <Pressable
                onPress={() =>
                  filter === 'saved'
                    ? router.navigate('/saved')
                    : router.navigate(toList(filter === 'upcoming' ? 'upcoming' : filter === 'mine' ? 'mine' : ''))
                }
                style={[styles.more, { backgroundColor: t.fill }]}
                accessibilityRole="button">
                <Text style={[Type.bodyStrong, { color: t.textSecondary }]}>전체 {items.length}건 보기</Text>
              </Pressable>
            ) : null}
            {filter === 'new' && !profile ? <CheckPromo /> : null}
          </>
        )}

        {source && source !== 'api' ? (
          <Text style={[Type.caption, styles.source, { color: t.textTertiary }]}>
            {source === 'sample' ? '지금은 샘플 데이터로 보여드려요' : '실시간 공고를 불러오지 못해 샘플을 보여드려요'}
          </Text>
        ) : null}
      </ScrollView>

      <FilterSheet
        regionOnly
        visible={sheetOpen}
        value={{ region, type: null }}
        onClose={() => setSheetOpen(false)}
        onApply={(v) => {
          setRegion(v.region);
          setSheetOpen(false);
        }}
      />
    </View>
  );
}

function CheckPromo() {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => router.push('/check')}
      style={({ pressed }) => [
        styles.promo,
        { backgroundColor: t.subtle, borderColor: t.border, borderWidth: 1 },
        pressScale(pressed),
      ]}>
      <Mascot pose="shield" width={64} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[Type.bodyStrong, { color: t.text }]}>내가 신청할 수 있는 공고만 보고 싶다면</Text>
        <Text style={[Type.caption, { color: t.textSecondary }]}>
          1분 자격진단 후 &apos;나에게 맞는&apos; 공고가 생겨요
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={t.textSecondary} />
    </Pressable>
  );
}

function RowsSkeleton() {
  return (
    <View style={{ paddingHorizontal: Spacing.page, gap: 18, paddingTop: Spacing.md }}>
      {[0, 1, 2, 3].map((k) => (
        <View key={k} style={{ flexDirection: 'row', gap: 14 }}>
          <Skeleton width={88} height={88} radius={14} />
          <View style={{ flex: 1, gap: 8, paddingTop: 4 }}>
            <Skeleton width="45%" height={12} />
            <Skeleton width="90%" height={16} />
            <Skeleton width="60%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
    paddingHorizontal: Spacing.page,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBtn: { width: 40, height: 40, alignItems: 'flex-end', justifyContent: 'center' },
  hero: { paddingHorizontal: Spacing.page, paddingTop: Spacing.md, gap: 2 },
  region: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    height: 34,
    borderRadius: Radius.pill,
    marginBottom: Spacing.sm,
  },
  headline: { fontFamily: Font.bold, fontSize: 26, lineHeight: 35, letterSpacing: -0.8 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.page,
    marginTop: Spacing.lg,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    height: 46,
  },
  chips: { gap: 6, paddingHorizontal: Spacing.page, paddingTop: Spacing.md, paddingBottom: Spacing.xs },
  chip: { paddingHorizontal: 13, height: 34, borderRadius: Radius.pill, justifyContent: 'center' },
  empty: { paddingHorizontal: Spacing.page, paddingVertical: Spacing.xxl, textAlign: 'center' },
  more: {
    marginHorizontal: Spacing.page,
    marginTop: Spacing.md,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: Spacing.page,
    marginTop: Spacing.xl,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  source: { textAlign: 'center', marginTop: Spacing.xxl },
});
