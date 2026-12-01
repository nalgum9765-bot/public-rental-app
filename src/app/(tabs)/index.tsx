import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet, type ListFilter } from '@/components/filter-sheet';
import { NoticeCard } from '@/components/notice-card';
import { NoticeTile } from '@/components/notice-tile';
import { Chip, Divider, EmptyState, pressScale } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useToast } from '@/context/toast';
import { REGIONS, type Notice, type Region } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, daysUntil, getStatus, parseDate, type NoticeStatus } from '@/lib/date';

const STATUS_ORDER: NoticeStatus[] = ['open', 'upcoming', 'closed'];

/** 바로가기 3D 아이콘 (Microsoft Fluent Emoji 3D, MIT) */
const ICON3D = {
  check: require('@/assets/images/icons3d/check.png'),
  map: require('@/assets/images/icons3d/map.png'),
  heart: require('@/assets/images/icons3d/heart.png'),
  bell: require('@/assets/images/icons3d/bell.png'),
};
const REGION_KEY = 'home:region';

function sortNotices(list: Notice[]): Notice[] {
  return [...list].sort((a, b) => {
    const sa = STATUS_ORDER.indexOf(getStatus(a.applyStart, a.applyEnd));
    const sb = STATUS_ORDER.indexOf(getStatus(b.applyStart, b.applyEnd));
    if (sa !== sb) return sa - sb;
    // 접수중: 마감 임박 순 / 예정: 시작 빠른 순 / 마감: 최근 마감 순
    if (sa === 0) return parseDate(a.applyEnd).getTime() - parseDate(b.applyEnd).getTime();
    if (sa === 1) return parseDate(a.applyStart).getTime() - parseDate(b.applyStart).getTime();
    return parseDate(b.applyEnd).getTime() - parseDate(a.applyEnd).getTime();
  });
}

const isClosingSoon = (n: Notice) => getStatus(n.applyStart, n.applyEnd) === 'open' && daysUntil(n.applyEnd) <= 3;

export default function NoticesScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<Notice>>(null);
  const listY = useRef(0);
  const { notices, source, loading, refresh } = useNotices();
  const toast = useToast();
  const { profile, eligibleTypes } = useProfile();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<NoticeStatus | 'soon' | null>(null);
  const [filter, setFilter] = useState<ListFilter>({ region: null, type: null });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);
  const mineActive = onlyMine && profile !== null;

  // 홈 지역은 기기에 기억 (다음에 열어도 같은 지역)
  useEffect(() => {
    AsyncStorage.getItem(REGION_KEY)
      .then((r) => r && (REGIONS as readonly string[]).includes(r) && setFilter((f) => ({ ...f, region: r as Region })))
      .catch(() => {});
  }, []);
  const applyFilter = (v: ListFilter) => {
    setFilter(v);
    AsyncStorage.setItem(REGION_KEY, v.region ?? '').catch(() => {});
  };

  const inRegion = useMemo(
    () => notices.filter((n) => !filter.region || n.region === filter.region),
    [notices, filter.region],
  );

  const filtered = useMemo(() => {
    const q = query.trim();
    return sortNotices(
      inRegion.filter(
        (n) =>
          (!status || (status === 'soon' ? isClosingSoon(n) : getStatus(n.applyStart, n.applyEnd) === status)) &&
          (!filter.type || n.type === filter.type) &&
          (!mineActive || eligibleTypes.includes(n.type)) &&
          (!q || n.title.includes(q) || n.address.includes(q) || n.targets.some((x) => x.includes(q))),
      ),
    );
  }, [inRegion, query, status, filter.type, mineActive, eligibleTypes]);

  const openCount = inRegion.filter((n) => getStatus(n.applyStart, n.applyEnd) === 'open').length;
  const upcomingCount = inRegion.filter((n) => getStatus(n.applyStart, n.applyEnd) === 'upcoming').length;
  const soon = sortNotices(inRegion.filter((n) => getStatus(n.applyStart, n.applyEnd) !== 'closed')).slice(0, 8);
  const soonCount = inRegion.filter(isClosingSoon).length;

  const showList = (s: NoticeStatus | 'soon' | null) => {
    setStatus(s);
    setTimeout(() => listRef.current?.scrollToOffset({ offset: listY.current, animated: true }), 50);
  };

  const regionName = filter.region ?? '전국';

  const header = (
    <View style={{ paddingTop: insets.top }}>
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

      {/* 지역 선택 + 검색 */}
      <View style={styles.pad}>
        <Pressable
          onPress={() => setSheetOpen(true)}
          style={styles.region}
          accessibilityRole="button"
          accessibilityLabel={`지역 선택, 현재 ${regionName}`}>
          <Text style={[Type.display, { color: t.text }]}>{regionName}</Text>
          <Ionicons name="chevron-down" size={20} color={t.text} />
        </Pressable>
        <Text style={[Type.caption, { color: t.textTertiary, marginBottom: Spacing.md }]}>
          {regionName} 공공임대 공고를 모아봤어요
        </Text>
        <View style={[styles.search, { backgroundColor: t.fill }]}>
          <Ionicons name="search" size={17} color={t.textTertiary} />
          <TextInput
            value={query}
            onChangeText={(v) => {
              setQuery(v);
              if (v) setStatus(null);
            }}
            onSubmitEditing={() => showList(status)}
            placeholder="단지명, 지역, 청년·신혼부부로 검색"
            placeholderTextColor={t.textTertiary}
            style={[Type.body, styles.searchInput, { color: t.text }]}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      {/* 숫자 요약 */}
      <View style={[styles.stats, styles.pad]}>
        <Stat label="접수중" value={openCount} onPress={() => showList('open')} accent={t.primary} />
        <Stat label="접수예정" value={upcomingCount} onPress={() => showList('upcoming')} accent={t.text} />
        <Stat label="3일 내 마감" value={soonCount} onPress={() => showList('soon')} accent={t.danger} />
      </View>

      {/* 바로가기 */}
      <View style={[styles.quick, styles.pad]}>
        <Quick icon={ICON3D.check} label="자격진단" onPress={() => router.push('/check')} />
        <Quick icon={ICON3D.map} label="지도보기" onPress={() => router.push('/map')} />
        <Quick icon={ICON3D.heart} label="관심공고" onPress={() => router.push('/favorites')} />
        <Quick icon={ICON3D.bell} label="새 공고 알림" onPress={() => router.push('/alerts')} />
      </View>

      <Divider />

      {/* 마감 임박 가로 카드 */}
      {soon.length > 0 ? (
        <>
          <View style={styles.sectionHead}>
            <Text style={[Type.heading, { color: t.text }]}>지금 신청할 수 있어요</Text>
            <Pressable hitSlop={8} onPress={() => showList('open')} style={styles.more}>
              <Text style={[Type.caption, { color: t.textTertiary }]}>전체보기</Text>
              <Ionicons name="chevron-forward" size={14} color={t.textTertiary} />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={152}
            decelerationRate="fast"
            contentContainerStyle={styles.tiles}>
            {soon.map((n) => (
              <NoticeTile key={n.id} notice={n} />
            ))}
          </ScrollView>
          <View style={{ height: Spacing.xl }} />
          <Divider />
        </>
      ) : null}

      {/* 전체 공고 */}
      <View onLayout={(e) => (listY.current = e.nativeEvent.layout.y)}>
        <View style={styles.sectionHead}>
          <Text style={[Type.heading, { color: t.text }]}>
            {status === 'soon' ? '3일 내 마감' : status ? STATUS_LABEL[status] : '전체'} 공고{' '}
            <Text style={{ color: t.primary }}>{filtered.length}</Text>
          </Text>
          {source && source !== 'api' ? (
            <Text style={[Type.caption, { color: source === 'sample' ? t.textTertiary : t.upcoming }]}>
              {source === 'sample' ? '샘플 데이터' : '연결 실패 · 샘플'}
            </Text>
          ) : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          <Chip
            label={filter.type ?? '유형'}
            icon="options-outline"
            selected={false}
            count={filter.type ? 1 : 0}
            onPress={() => setSheetOpen(true)}
          />
          {profile ? (
            <Chip
              label="나에게 맞는"
              icon="person-outline"
              selected={mineActive}
              onPress={() => setOnlyMine(!onlyMine)}
            />
          ) : null}
          <View style={[styles.vline, { backgroundColor: t.border }]} />
          <Chip label="전체" selected={!status} onPress={() => setStatus(null)} />
          {STATUS_ORDER.map((s) => (
            <Chip
              key={s}
              label={STATUS_LABEL[s]}
              selected={status === s}
              onPress={() => setStatus(status === s ? null : s)}
            />
          ))}
        </ScrollView>
        {mineActive ? (
          <Text style={[Type.caption, styles.mineNote, { color: t.textTertiary }]}>
            {eligibleTypes.length ? eligibleTypes.join(' · ') : '신청 가능한 유형 없음'} · 전세임대·장기전세는 진단
            미지원
          </Text>
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <FlatList
        ref={listRef}
        contentContainerStyle={{ paddingBottom: 24 }}
        data={filtered}
        keyExtractor={(n) => n.id}
        renderItem={({ item }) => <NoticeCard notice={item} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState emoji="🧐" title="조건에 맞는 공고가 없어요" description="지역이나 필터를 바꿔보세요" />
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshing={loading && notices.length > 0}
        onRefresh={async () => {
          const found = await refresh();
          if (found > 0) toast.show(`관심 조건에 맞는 새 공고 ${found}건을 찾았어요`);
        }}
      />
      <FilterSheet
        visible={sheetOpen}
        value={filter}
        onClose={() => setSheetOpen(false)}
        onApply={(v) => {
          applyFilter(v);
          setSheetOpen(false);
        }}
      />
    </View>
  );
}

function Stat({
  label,
  value,
  onPress,
  accent,
}: {
  label: string;
  value: number;
  onPress: () => void;
  accent: string;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value}건 보기`}
      style={({ pressed }) => [styles.stat, { backgroundColor: t.subtle, borderColor: t.border }, pressScale(pressed)]}>
      <Text style={[Type.caption, { color: t.textSecondary }]}>{label}</Text>
      <Text style={[styles.statNum, { color: accent }]}>
        {value}
        <Text style={[Type.captionStrong, { color: accent }]}>건</Text>
      </Text>
    </Pressable>
  );
}

function Quick({ icon, label, onPress }: { icon: ImageSourcePropType; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.quickItem, pressScale(pressed)]}
      accessibilityRole="button">
      <View style={[styles.quickIcon, { backgroundColor: t.fill }]}>
        <Image source={icon} style={styles.quickImg} />
      </View>
      <Text style={[Type.caption, { color: t.textSecondary }]}>{label}</Text>
    </Pressable>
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
  region: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingTop: Spacing.xs },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 42,
  },
  searchInput: { flex: 1, minWidth: 0, height: '100%' },
  stats: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  statNum: { fontFamily: Font.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.5 },
  quick: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: Spacing.lg, paddingBottom: Spacing.lg },
  quickItem: { flex: 1, alignItems: 'center', gap: 6 },
  quickIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  quickImg: { width: 34, height: 34 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  more: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  tiles: { gap: 10, paddingHorizontal: Spacing.page },
  chipRow: { gap: 6, paddingHorizontal: Spacing.page, alignItems: 'center', paddingBottom: Spacing.xs },
  vline: { width: 1, height: 16, marginHorizontal: 2 },
  mineNote: { paddingHorizontal: Spacing.page, paddingTop: Spacing.xs },
});
