import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet, type ListFilter } from '@/components/filter-sheet';
import { NoticeCard } from '@/components/notice-card';
import { Chip, Divider, EmptyState, pressScale } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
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
  const closingSoon = open.filter((n) => daysUntil(n.applyEnd) <= 3).length;
  const filterCount = (filter.region ? 1 : 0) + (filter.type ? 1 : 0);

  const header = (
    <View style={{ paddingTop: insets.top }}>
      {/* 상단 바 */}
      <View style={styles.topBar}>
        <Text style={[Type.subheading, { color: t.text, fontFamily: Font.bold }]}>임대주택 알리미</Text>
        <Pressable
          onPress={() => router.push('/alerts')}
          hitSlop={10}
          style={({ pressed }) => [styles.iconBtn, pressScale(pressed)]}
          accessibilityLabel="새 공고 알림 설정">
          <Ionicons name="notifications-outline" size={24} color={t.textSecondary} />
        </Pressable>
      </View>

      {/* 요약 */}
      <View style={styles.hero}>
        <Text style={[Type.body, { color: t.textTertiary }]}>지금 신청할 수 있는 공고</Text>
        <Text style={[Type.display, { color: t.text }]}>
          <Text style={{ color: t.primary }}>{open.length}건</Text>이 접수 중이에요
        </Text>
        {closingSoon > 0 ? (
          <Text style={[Type.bodyStrong, { color: t.danger, marginTop: 4 }]}>
            그중 {closingSoon}건은 3일 안에 마감돼요
          </Text>
        ) : null}
      </View>

      {/* 자격진단 유도 / 내 결과 */}
      <Pressable
        onPress={() => (profile ? setOnlyMine(!onlyMine) : router.push('/check'))}
        style={({ pressed }) => [
          styles.promo,
          { backgroundColor: mineActive ? t.primarySoft : t.subtle },
          pressScale(pressed),
        ]}>
        <Text style={styles.promoEmoji}>{profile ? '🙋' : '🔍'}</Text>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[Type.bodyStrong, { color: t.text }]}>
            {profile
              ? mineActive
                ? '나에게 맞는 공고만 보는 중'
                : '나에게 맞는 공고만 볼까요?'
              : '내가 신청할 수 있을까?'}
          </Text>
          <Text style={[Type.caption, { color: t.textTertiary }]}>
            {profile
              ? `${eligibleTypes.length ? eligibleTypes.join(' · ') : '신청 가능한 유형 없음'}${mineActive ? ' (전세임대·장기전세 제외)' : ''}`
              : '1분 자격진단으로 맞는 유형을 찾아드려요'}
          </Text>
        </View>
        {profile ? (
          <View
            style={[
              styles.toggleDot,
              mineActive ? { backgroundColor: t.primary } : { borderWidth: 2, borderColor: t.textTertiary },
            ]}>
            {mineActive ? <Ionicons name="checkmark" size={16} color={t.onPrimary} /> : null}
          </View>
        ) : (
          <Ionicons name="chevron-forward" size={18} color={t.textTertiary} />
        )}
      </Pressable>

      <Divider />

      {/* 검색 + 필터 */}
      <View style={styles.listTop}>
        <View style={[styles.search, { backgroundColor: t.fill }]}>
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
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        <Chip
          label={filterCount ? '필터' : '지역·유형'}
          icon="options-outline"
          count={filterCount}
          selected={false}
          onPress={() => setSheetOpen(true)}
        />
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

      <View style={styles.listHead}>
        <Text style={[Type.captionStrong, { color: t.textSecondary }]}>
          {mineActive ? '나에게 맞는 공고' : '공고'} {filtered.length}건
        </Text>
        {source && source !== 'api' ? (
          <Text style={[Type.caption, { color: source === 'sample' ? t.textTertiary : t.upcoming }]}>
            {source === 'sample' ? '샘플 데이터' : '연결 실패 · 샘플 표시 중'}
          </Text>
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <FlatList
        contentContainerStyle={{ paddingBottom: 32 }}
        data={filtered}
        keyExtractor={(n) => n.id}
        renderItem={({ item }) => <NoticeCard notice={item} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState emoji="🧐" title="조건에 맞는 공고가 없어요" description="필터를 바꾸거나 검색어를 지워보세요" />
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 54,
    paddingLeft: Spacing.page,
    paddingRight: Spacing.md,
  },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  hero: { paddingHorizontal: Spacing.page, paddingTop: Spacing.md, paddingBottom: Spacing.xxl, gap: 4 },
  promo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: Radius.lg,
  },
  promoEmoji: { fontSize: 28 },
  toggleDot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  listTop: { paddingHorizontal: Spacing.page, paddingTop: Spacing.xl },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    height: 48,
  },
  searchInput: { flex: 1, minWidth: 0, height: '100%' },
  chipRow: { gap: 6, paddingHorizontal: Spacing.page, paddingTop: Spacing.md, alignItems: 'center' },
  vline: { width: 1, height: 18, marginHorizontal: 2 },
  listHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xs,
  },
});
