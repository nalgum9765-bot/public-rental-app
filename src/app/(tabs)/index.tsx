import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import { useMemo, useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet } from '@/components/filter-sheet';
import { NoticeTile } from '@/components/notice-tile';
import { Divider, pressScale, Skeleton } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useRegion } from '@/context/region';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, getStatus } from '@/lib/date';
import { isClosingSoon, sortNotices } from '@/lib/notice-sort';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** 홈: 지역별 요약 숫자 + 추천 묶음 (전체 목록은 '공고' 탭) */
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
  const byStatus = (s: string) => sortNotices(inRegion.filter((n) => getStatus(n.applyStart, n.applyEnd) === s));
  const open = byStatus('open');
  const upcoming = byStatus('upcoming');
  const mine = profile
    ? sortNotices(
        inRegion.filter((n) => eligibleTypes.includes(n.type) && getStatus(n.applyStart, n.applyEnd) !== 'closed'),
      )
    : [];
  const soonCount = inRegion.filter(isClosingSoon).length;
  const savedOpen = saved.filter((n) => getStatus(n.applyStart, n.applyEnd) !== 'closed').length;
  const regionName = region ?? '전국';

  const toList = (status: string, focus = false): Href => ({
    pathname: '/notices',
    params: { status, ...(focus ? { focus: '1' } : {}) },
  });

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 24 }}>
        <View style={styles.topBar}>
          <Text style={[Type.subheading, { color: t.text, fontFamily: Font.bold }]}>임대주택 알리미</Text>
          <Pressable
            onPress={() => router.push('/alerts')}
            hitSlop={10}
            style={({ pressed }) => [styles.iconBtn, pressScale(pressed)]}
            accessibilityLabel="새 공고 알림 설정">
            <Ionicons name="notifications-outline" size={22} color={t.textSecondary} />
          </Pressable>
        </View>

        {/* 지역 */}
        <View style={styles.pad}>
          <Pressable
            onPress={() => setSheetOpen(true)}
            style={styles.region}
            accessibilityRole="button"
            accessibilityLabel={`지역 선택, 현재 ${regionName}`}>
            <Text style={[Type.display, { color: t.text }]}>{regionName}</Text>
            <Ionicons name="chevron-down" size={20} color={t.text} />
          </Pressable>
          <Pressable
            onPress={() => router.navigate(toList('', true))}
            accessibilityRole="search"
            style={[styles.search, { backgroundColor: t.fill }]}>
            <Ionicons name="search" size={17} color={t.textTertiary} />
            <Text style={[Type.body, { color: t.textTertiary }]}>단지명, 지역, 청년·신혼부부로 검색</Text>
          </Pressable>
        </View>

        {/* 요약 숫자 */}
        <View style={[styles.stats, styles.pad]}>
          <Stat
            label="접수중"
            value={open.length}
            sub={soonCount ? `3일 내 마감 ${soonCount}` : '마감 임박 없음'}
            subColor={soonCount ? t.danger : t.textTertiary}
            accent={t.primary}
            loading={initialLoading}
            onPress={() => router.navigate(toList('open'))}
          />
          <Stat
            label="접수예정"
            value={upcoming.length}
            sub={upcoming[0] ? `${formatDate(upcoming[0].applyStart)} 시작` : '예정 없음'}
            accent={t.text}
            loading={initialLoading}
            onPress={() => router.navigate(toList('upcoming'))}
          />
          <Stat
            label="관심공고"
            value={saved.length}
            sub={savedOpen ? `진행 중 ${savedOpen}` : '♡로 저장해요'}
            accent={t.danger}
            onPress={() => router.navigate('/favorites')}
          />
        </View>

        {/* 바로가기 */}
        <View style={[styles.quick, styles.pad]}>
          <Quick icon="shield-checkmark" label="자격진단" fg={t.primary} bg={t.primarySoft} to="/check" />
          <Quick icon="map" label="지도보기" fg={t.open} bg={t.openSoft} to="/map" />
          <Quick icon="list" label="전체 공고" fg={t.textSecondary} bg={t.fill} to={toList('')} />
          <Quick icon="notifications" label="새 공고 알림" fg={t.upcoming} bg={t.upcomingSoft} to="/alerts" />
        </View>

        <Divider />

        {initialLoading ? (
          <View style={{ paddingTop: Spacing.xl }}>
            <Skeleton width={160} height={20} style={{ marginLeft: Spacing.page, marginBottom: Spacing.md }} />
            <View style={styles.tiles}>
              {[0, 1, 2].map((k) => (
                <View key={k} style={{ width: 142, gap: 8 }}>
                  <Skeleton width={142} height={92} radius={12} />
                  <Skeleton width={120} height={14} />
                  <Skeleton width={80} height={12} />
                </View>
              ))}
            </View>
          </View>
        ) : null}
        {initialLoading ? null : mine.length ? (
          <Shelf title="나에게 맞는 공고" items={mine} onMore={() => router.navigate(toList('mine'))} />
        ) : null}
        {initialLoading ? null : (
          <>
            <Shelf
              title="지금 신청할 수 있어요"
              items={open}
              empty={`${regionName}에 접수중인 공고가 없어요`}
              onMore={() => router.navigate(toList('open'))}
            />
            <Shelf
              title="곧 접수가 시작돼요"
              items={upcoming}
              empty="예정된 공고가 없어요"
              onMore={() => router.navigate(toList('upcoming'))}
            />
          </>
        )}
        {!profile ? (
          <Pressable
            onPress={() => router.push('/check')}
            style={({ pressed }) => [styles.promo, { backgroundColor: t.primarySoft }, pressScale(pressed)]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[Type.bodyStrong, { color: t.text }]}>내가 신청할 수 있는 공고만 보고 싶다면</Text>
              <Text style={[Type.caption, { color: t.textSecondary }]}>
                1분 자격진단 후 &apos;나에게 맞는 공고&apos;가 생겨요
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={t.primary} />
          </Pressable>
        ) : null}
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

function Stat({
  label,
  value,
  sub,
  subColor,
  accent,
  onPress,
  loading,
}: {
  label: string;
  value: number;
  loading?: boolean;
  sub: string;
  subColor?: string;
  accent: string;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value}건, ${sub}`}
      style={({ pressed }) => [styles.stat, { backgroundColor: t.subtle, borderColor: t.border }, pressScale(pressed)]}>
      <Text style={[Type.caption, { color: t.textSecondary }]}>{label}</Text>
      {loading ? (
        <>
          <Skeleton width={36} height={22} style={{ marginVertical: 2 }} />
          <Skeleton width={60} height={11} />
        </>
      ) : (
        <>
          <Text style={[styles.statNum, { color: accent }]}>
            {value}
            <Text style={[Type.captionStrong, { color: accent }]}>건</Text>
          </Text>
          <Text style={[Type.tiny, { color: subColor ?? t.textTertiary }]} numberOfLines={1}>
            {sub}
          </Text>
        </>
      )}
    </Pressable>
  );
}

function Quick({ icon, label, fg, bg, to }: { icon: IconName; label: string; fg: string; bg: string; to: Href }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => router.navigate(to)}
      style={({ pressed }) => [styles.quickItem, pressScale(pressed)]}
      accessibilityRole="button">
      <View style={[styles.quickIcon, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={22} color={fg} />
      </View>
      <Text style={[Type.caption, { color: t.textSecondary }]}>{label}</Text>
    </Pressable>
  );
}

function Shelf({
  title,
  items,
  empty,
  onMore,
}: {
  title: string;
  items: Notice[];
  empty?: string;
  onMore: () => void;
}) {
  const t = useTheme();
  if (!items.length && !empty) return null;
  return (
    <View style={{ paddingBottom: Spacing.lg }}>
      <View style={styles.sectionHead}>
        <Text style={[Type.heading, { color: t.text }]}>
          {title} <Text style={{ color: t.primary }}>{items.length}</Text>
        </Text>
        {items.length ? (
          <Pressable hitSlop={8} onPress={onMore} style={styles.more}>
            <Text style={[Type.caption, { color: t.textTertiary }]}>전체보기</Text>
            <Ionicons name="chevron-forward" size={14} color={t.textTertiary} />
          </Pressable>
        ) : null}
      </View>
      {items.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={152}
          decelerationRate="fast"
          contentContainerStyle={styles.tiles}>
          {items.slice(0, 10).map((n) => (
            <NoticeTile key={n.id} notice={n} />
          ))}
        </ScrollView>
      ) : (
        <Text style={[Type.caption, styles.pad, { color: t.textTertiary }]}>{empty}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: Spacing.page },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    paddingLeft: Spacing.page,
    paddingRight: Spacing.sm,
  },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  region: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', marginBottom: Spacing.sm },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 42,
  },
  stats: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 1,
  },
  statNum: { fontFamily: Font.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.5 },
  quick: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.lg },
  quickItem: { flex: 1, alignItems: 'center', gap: 6 },
  quickIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  more: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  tiles: { flexDirection: 'row', gap: 10, paddingHorizontal: Spacing.page },
  promo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  source: { textAlign: 'center', marginTop: Spacing.xl },
});
