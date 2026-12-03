import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet } from '@/components/filter-sheet';
import { Mascot } from '@/components/mascot';
import { NoticeTile } from '@/components/notice-tile';
import { pressScale, Skeleton } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useMy } from '@/context/my';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useRegion } from '@/context/region';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, noticeStatus } from '@/lib/date';
import { sortNotices } from '@/lib/notice-sort';

const GRID = 4; // 묶음마다 보여줄 카드 수 (2열 × 2줄)

/** 홈: 위는 지역·검색·숫자 요약이 든 색 띠, 아래는 2열 카드 묶음 (전체 목록은 '공고' 탭) */
export default function HomeScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { notices, source, loading } = useNotices();
  const initialLoading = loading && notices.length === 0; // 첫 로딩: 0건 대신 자리 표시
  const { region, setRegion } = useRegion();
  const { profile, eligibleTypes } = useProfile();
  const { saved } = useFavorites();
  const [sheetOpen, setSheetOpen] = useState(false);

  const inRegion = useMemo(() => notices.filter((n) => !region || n.region === region), [notices, region]);
  const byStatus = (s: string) => sortNotices(inRegion.filter((n) => noticeStatus(n) === s));
  const open = byStatus('open');
  const upcoming = byStatus('upcoming');
  const mine = profile
    ? sortNotices(inRegion.filter((n) => eligibleTypes.includes(n.type) && noticeStatus(n) !== 'closed'))
    : [];
  // 이번 주 마감: 접수중이면서 7일 안에 마감 (마감 빠른 순)
  const closingWeek = open.filter((n) => daysUntil(n.applyEnd) <= 7);
  const thisWeek = closingWeek.length;
  // 그 밖의 접수중 공고 (마감까지 일주일 넘게 남은 것), 공고일 최근 순 — 섹션끼리 겹치지 않게
  const weekIds = new Set(closingWeek.map((n) => n.id));
  const recent = open.filter((n) => !weekIds.has(n.id)).sort((a, b) => b.announceDate.localeCompare(a.announceDate));
  const regionName = region ?? '전국';

  const toList = (status: string, focus = false): Href => ({
    pathname: '/notices',
    params: { status, ...(focus ? { focus: '1' } : {}) },
  });

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
        {/* 색 띠: 지역 · 한 줄 요약 · 검색 · 숫자 */}
        <View style={[styles.band, { backgroundColor: t.band, paddingTop: insets.top }]}>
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
              <Ionicons name="notifications-outline" size={22} color={t.text} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => setSheetOpen(true)}
            style={styles.region}
            accessibilityRole="button"
            accessibilityLabel={`지역 선택, 현재 ${regionName}`}>
            <Text style={[Type.display, { color: t.text }]}>{regionName}</Text>
            <View style={[styles.regionBtn, { backgroundColor: t.brand }]}>
              <Ionicons name="chevron-down" size={14} color={t.onBrand} />
            </View>
          </Pressable>
          <Text style={[Type.body, { color: t.textSecondary, marginBottom: Spacing.md }]}>
            {initialLoading
              ? '공고를 불러오고 있어요'
              : thisWeek
                ? `이번 주 마감되는 공공임대가 ${thisWeek}건 있어요`
                : open.length
                  ? `지금 신청할 수 있는 공공임대가 ${open.length}건 있어요`
                  : '새 공고가 올라오면 알려드릴게요'}
          </Text>

          <Pressable
            onPress={() => router.navigate(toList('', true))}
            accessibilityRole="search"
            style={[styles.search, { backgroundColor: t.card }]}>
            <Ionicons name="search" size={17} color={t.textSecondary} />
            <Text style={[Type.body, { color: t.textTertiary }]}>단지명, 지역, 청년·신혼부부로 검색</Text>
          </Pressable>

          <Shortcuts savedCount={saved.length} />
        </View>

        {initialLoading ? (
          <GridSkeleton />
        ) : (
          <>
            <Section
              title="이번 주 마감"
              hint="마감이 가까운 순"
              items={closingWeek}
              empty={`${regionName}에 이번 주 마감되는 공고가 없어요`}
              onMore={() => router.navigate(toList('open'))}
            />
            {mine.length ? (
              <Section
                title="나에게 맞는 공고"
                hint="자격진단 결과 신청 가능한 유형"
                items={mine}
                onMore={() => router.navigate(toList('mine'))}
              />
            ) : null}
            {!profile ? <CheckPromo /> : null}
            {upcoming.length ? (
              <Section
                title="접수 예정"
                hint="곧 접수가 시작돼요"
                items={upcoming}
                onMore={() => router.navigate(toList('upcoming'))}
              />
            ) : null}
            {recent.length ? (
              <Section
                title="접수 중인 다른 공고"
                hint="마감까지 여유 있는 공고"
                items={recent}
                onMore={() => router.navigate(toList('open'))}
              />
            ) : null}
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

/** 색 띠 안의 바로가기 아이콘: 관심공고 · 자격진단 · 신청 기록 · 전환 계산 · 용어 풀이 */
function Shortcuts({ savedCount }: { savedCount: number }) {
  const t = useTheme();
  const { applications } = useMy();
  const items = [
    {
      icon: 'heart-outline',
      color: t.text,
      label: '관심공고',
      badge: savedCount,
      go: () => router.navigate('/favorites'),
    },
    { icon: 'shield-checkmark-outline', color: t.text, label: '자격진단', go: () => router.navigate('/check') },
    {
      icon: 'document-text-outline',
      color: t.text,
      label: '신청 기록',
      badge: applications.length,
      go: () => router.push('/applications'),
    },
    { icon: 'calculator-outline', color: t.text, label: '전환 계산', go: () => router.push('/calc') },
    { icon: 'book-outline', color: t.text, label: '용어 풀이', go: () => router.push('/glossary') },
  ] as const;
  return (
    <View style={styles.shortcuts}>
      {items.map((x) => (
        <Pressable
          key={x.label}
          onPress={x.go}
          style={({ pressed }) => [styles.shortcut, pressScale(pressed)]}
          accessibilityRole="button"
          accessibilityLabel={x.label}>
          <View style={[styles.shortcutIcon, { backgroundColor: t.card }]}>
            <Ionicons name={x.icon} size={21} color={x.color} />
            {'badge' in x && x.badge ? (
              <View style={[styles.badge, { backgroundColor: t.danger }]}>
                <Text style={[Type.tiny, { color: '#fff' }]}>{x.badge}</Text>
              </View>
            ) : null}
          </View>
          <Text style={[Type.captionStrong, { color: t.text }]} numberOfLines={1}>
            {x.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function Section({
  title,
  hint,
  items,
  empty,
  onMore,
}: {
  title: string;
  hint?: string;
  items: Notice[];
  empty?: string;
  onMore: () => void;
}) {
  const t = useTheme();
  if (!items.length && !empty) return null;
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <View style={{ flex: 1 }}>
          <Text style={[Type.heading, { color: t.text }]}>
            {title} <Text style={{ color: t.primary }}>{items.length}</Text>
          </Text>
          {hint ? <Text style={[Type.caption, { color: t.textTertiary }]}>{hint}</Text> : null}
        </View>
        {items.length ? (
          <Pressable hitSlop={8} onPress={onMore} style={styles.more} accessibilityRole="link">
            <Text style={[Type.captionStrong, { color: t.textSecondary }]}>전체보기</Text>
            <Ionicons name="chevron-forward" size={14} color={t.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {items.length ? (
        <View style={styles.grid}>
          {items.slice(0, GRID).map((n) => (
            <NoticeTile key={n.id} notice={n} />
          ))}
          {/* 홀수 개일 때 마지막 카드가 혼자 넓어지지 않게 */}
          {Math.min(items.length, GRID) % 2 === 1 ? <View style={styles.spacer} /> : null}
        </View>
      ) : (
        <Text style={[Type.caption, styles.pad, { color: t.textTertiary }]}>{empty}</Text>
      )}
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
          1분 자격진단 후 홈에 &apos;나에게 맞는 공고&apos;가 생겨요
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={t.textSecondary} />
    </Pressable>
  );
}

function GridSkeleton() {
  return (
    <View style={styles.section}>
      <Skeleton width={150} height={20} style={{ marginLeft: Spacing.page, marginBottom: Spacing.md }} />
      <View style={styles.grid}>
        {[0, 1, 2, 3].map((k) => (
          <View key={k} style={{ flexBasis: '47%', flexGrow: 1, gap: 8 }}>
            <Skeleton width="100%" height={104} radius={12} />
            <Skeleton width="85%" height={14} />
            <Skeleton width="55%" height={12} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shortcuts: { flexDirection: 'row', marginTop: Spacing.md, marginHorizontal: -Spacing.xs },
  shortcut: { flex: 1, alignItems: 'center', gap: 6 },
  shortcutIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pad: { paddingHorizontal: Spacing.page },
  band: {
    paddingHorizontal: Spacing.page,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 48 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBtn: { width: 40, height: 40, alignItems: 'flex-end', justifyContent: 'center' },
  region: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', marginTop: Spacing.xs },
  regionBtn: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    height: 44,
  },
  section: { paddingTop: Spacing.xl },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.page,
    paddingBottom: Spacing.md,
  },
  more: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingBottom: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, rowGap: 18, paddingHorizontal: Spacing.page },
  spacer: { flexBasis: '47%', flexGrow: 1 },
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
