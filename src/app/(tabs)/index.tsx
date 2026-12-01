import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet, type ListFilter } from '@/components/filter-sheet';
import { NoticeCard } from '@/components/notice-card';
import { Chip, EmptyState, pressScale } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useToast } from '@/context/toast';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, daysUntil, getStatus, parseDate, type NoticeStatus } from '@/lib/date';

const STATUS_ORDER: NoticeStatus[] = ['open', 'upcoming', 'closed'];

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

export default function NoticesScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { notices, source, loading, refresh } = useNotices();
  const toast = useToast();
  const { profile, eligibleTypes } = useProfile();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<NoticeStatus | null>(null);
  const [filter, setFilter] = useState<ListFilter>({ region: null, type: null });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);
  const mineActive = onlyMine && profile !== null;

  const filtered = useMemo(() => {
    const q = query.trim();
    return sortNotices(
      notices.filter(
        (n) =>
          (!status || getStatus(n.applyStart, n.applyEnd) === status) &&
          (!filter.region || n.region === filter.region) &&
          (!filter.type || n.type === filter.type) &&
          (!mineActive || eligibleTypes.includes(n.type)) &&
          (!q || n.title.includes(q) || n.address.includes(q) || n.targets.some((x) => x.includes(q))),
      ),
    );
  }, [notices, query, status, filter, mineActive, eligibleTypes]);

  const open = notices.filter((n) => getStatus(n.applyStart, n.applyEnd) === 'open');
  const closingThisWeek = open.filter((n) => daysUntil(n.applyEnd) <= 7).length;
  const filterCount = (filter.region ? 1 : 0) + (filter.type ? 1 : 0);

  const header = (
    <View style={{ paddingTop: insets.top }}>
      {/* 상단 바 */}
      <View style={styles.topBar}>
        <Text style={[Type.heading, { color: t.text }]}>임대주택 알리미</Text>
        <Pressable
          onPress={() => router.push('/alerts')}
          hitSlop={10}
          style={({ pressed }) => [styles.iconBtn, pressScale(pressed)]}
          accessibilityLabel="새 공고 알림 설정">
          <Ionicons name="notifications-outline" size={24} color={t.text} />
        </Pressable>
      </View>

      {/* 요약 */}
      <View style={styles.hero}>
        <Text style={[Type.body, { color: t.textSecondary }]}>지금 신청할 수 있는 공고</Text>
        <Text style={[Type.display, { color: t.text }]}>
          <Text style={{ color: t.primary }}>{open.length}건</Text>이 접수 중이에요
        </Text>
        {closingThisWeek > 0 ? (
          <View style={[styles.heroPill, { backgroundColor: t.dangerSoft }]}>
            <Ionicons name="time-outline" size={14} color={t.danger} />
            <Text style={[Type.captionStrong, { color: t.danger }]}>이번 주 마감 {closingThisWeek}건</Text>
          </View>
        ) : null}
      </View>

      {/* 검색 */}
      <View style={[styles.search, { backgroundColor: t.card }]}>
        <Ionicons name="search" size={19} color={t.textTertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="단지명, 지역, 청년·신혼부부로 검색"
          placeholderTextColor={t.textTertiary}
          style={[Type.body, styles.searchInput, { color: t.text }]}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {/* 필터 한 줄 */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chipRow}>
        <Chip
          label={filterCount ? '필터' : '지역·유형'}
          icon="options-outline"
          count={filterCount}
          selected={false}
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
        <View style={[styles.divider, { backgroundColor: t.border }]} />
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

      {/* 자격진단 유도 */}
      {!profile ? (
        <Pressable
          onPress={() => router.push('/check')}
          style={({ pressed }) => [styles.promo, { backgroundColor: t.primarySoft }, pressScale(pressed)]}>
          <View style={[styles.promoIcon, { backgroundColor: t.primary }]}>
            <Ionicons name="sparkles" size={16} color={t.onPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[Type.bodyStrong, { color: t.text }]}>내가 신청할 수 있는 공고만 보기</Text>
            <Text style={[Type.caption, { color: t.textSecondary }]}>1분 자격진단으로 맞는 유형을 찾아드려요</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={t.primary} />
        </Pressable>
      ) : null}

      <View style={styles.listHead}>
        <Text style={[Type.captionStrong, { color: t.textSecondary }]}>
          {mineActive ? `나에게 맞는 공고 ${filtered.length}건` : `공고 ${filtered.length}건`}
        </Text>
        {source && source !== 'api' ? (
          <Text style={[Type.caption, { color: source === 'sample' ? t.textTertiary : t.upcoming }]}>
            {source === 'sample' ? '샘플 데이터' : '연결 실패 · 샘플 표시 중'}
          </Text>
        ) : null}
      </View>
      {mineActive ? (
        <Text style={[Type.caption, styles.mineNote, { color: t.textTertiary }]}>
          {eligibleTypes.length ? eligibleTypes.join(' · ') : '신청 가능한 유형 없음'} · 전세임대·장기전세는 진단 미지원
        </Text>
      ) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <FlatList
        contentContainerStyle={styles.list}
        data={filtered}
        keyExtractor={(n) => n.id}
        renderItem={({ item }) => <NoticeCard notice={item} />}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="조건에 맞는 공고가 없어요"
            description="필터를 바꾸거나 검색어를 지워보세요."
          />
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
          setFilter(v);
          setSheetOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: Spacing.lg, paddingBottom: 32 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
    paddingHorizontal: Spacing.xs,
  },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  hero: { paddingHorizontal: Spacing.xs, paddingTop: Spacing.sm, paddingBottom: Spacing.xl, gap: 2 },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    height: 28,
    borderRadius: Radius.pill,
    marginTop: Spacing.sm,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    height: 50,
  },
  searchInput: { flex: 1, minWidth: 0, height: '100%' },
  chipScroll: { marginHorizontal: -Spacing.lg, marginTop: Spacing.md },
  chipRow: { gap: 6, paddingHorizontal: Spacing.lg, alignItems: 'center' },
  divider: { width: 1, height: 18, marginHorizontal: 2 },
  promo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginTop: Spacing.lg,
  },
  promoIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  listHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  mineNote: { paddingHorizontal: Spacing.xs, marginTop: -4, marginBottom: Spacing.sm },
});
