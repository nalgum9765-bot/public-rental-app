import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterSheet, type ListFilter } from '@/components/filter-sheet';
import { NoticeCard } from '@/components/notice-card';
import { LineIcon } from '@/components/line-icon';
import { Chip, EmptyState, RowSkeleton } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useRegion } from '@/context/region';
import { useToast } from '@/context/toast';
import type { HousingType } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, type NoticeStatus, noticeStatus } from '@/lib/date';
import { isClosingSoon, sortNotices, STATUS_ORDER } from '@/lib/notice-sort';

type StatusFilter = NoticeStatus | 'soon' | 'mine' | '';

/** 전체 공고: 검색·지역·유형·상태로 찾아보는 탭 (홈의 '전체보기'가 status 를 넘겨줌) */
export default function NoticesTab() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ status?: string; focus?: string }>();
  const searchRef = useRef<TextInputInstance>(null);
  const status = (params.status ?? '') as StatusFilter;
  const setStatus = (s: StatusFilter) => router.setParams({ status: s });
  const { notices, source, loading, refresh } = useNotices();
  const { region, setRegion } = useRegion();
  const { profile, eligibleTypes } = useProfile();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<HousingType | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim();
    return sortNotices(
      notices.filter(
        (n) =>
          (!region || n.region === region) &&
          (!type || n.type === type) &&
          (status === '' ||
            (status === 'soon'
              ? isClosingSoon(n)
              : status === 'mine'
                ? eligibleTypes.includes(n.type) && noticeStatus(n) !== 'closed'
                : noticeStatus(n) === status)) &&
          (!q || n.title.includes(q) || n.address.includes(q) || n.targets.some((x) => x.includes(q))),
      ),
    );
  }, [notices, region, type, status, eligibleTypes, query]);

  // 홈 검색창에서 넘어오면 바로 입력할 수 있게 커서를 둠
  useEffect(() => {
    if (params.focus !== '1') return;
    // 화면 전환이 끝난 뒤 커서를 두고, 그다음 표시를 지움 (지우는 게 먼저면 예약이 취소됨)
    const id = setTimeout(() => {
      searchRef.current?.focus();
      router.setParams({ focus: '' });
    }, 250);
    return () => clearTimeout(id);
  }, [params.focus]);

  const filterLabel = [region, type].filter(Boolean).join(' · ') || '지역·유형';
  const filterCount = (region ? 1 : 0) + (type ? 1 : 0);

  const header = (
    <View style={{ paddingTop: insets.top + Spacing.sm }}>
      <View style={styles.titleRow}>
        <Text style={[Type.display, { color: t.text }]}>공고</Text>
        <Pressable
          onPress={() => router.push('/map')}
          style={[styles.mapBtn, { borderColor: t.border }]}
          accessibilityRole="button">
          <LineIcon name="map" size={17} />
          <Text style={[Type.captionStrong, { color: t.text }]}>지도로 보기</Text>
        </Pressable>
      </View>
      <View style={[styles.search, { backgroundColor: t.fill }]}>
        <Ionicons name="search" size={17} color={t.textTertiary} />
        <TextInput
          ref={searchRef}
          value={query}
          onChangeText={setQuery}
          placeholder="단지명, 지역, 청년·신혼부부로 검색"
          placeholderTextColor={t.textTertiary}
          style={[Type.body, styles.searchInput, { color: t.text }]}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        <Chip
          label={filterLabel}
          icon="options-outline"
          count={filterCount}
          selected={false}
          onPress={() => setSheetOpen(true)}
        />
        <View style={[styles.vline, { backgroundColor: t.border }]} />
        <Chip label="전체" selected={status === ''} onPress={() => setStatus('')} />
        {profile ? <Chip label="나에게 맞는" selected={status === 'mine'} onPress={() => setStatus('mine')} /> : null}
        {STATUS_ORDER.map((s) => (
          <Chip key={s} label={STATUS_LABEL[s]} selected={status === s} onPress={() => setStatus(s)} />
        ))}
        <Chip label="3일 내 마감" selected={status === 'soon'} onPress={() => setStatus('soon')} />
      </ScrollView>
      <View style={styles.listHead}>
        <Text style={[Type.captionStrong, { color: t.textSecondary }]}>
          {loading && notices.length === 0 ? '불러오는 중…' : `${filtered.length}건`}
          {status === 'mine' ? ' · 전세임대·장기전세는 진단 미지원' : ''}
        </Text>
        {source && source !== 'api' ? (
          <Text style={[Type.caption, { color: source === 'sample' ? t.textTertiary : t.upcoming }]}>
            {source === 'sample' ? '샘플 데이터' : '연결 실패 · 샘플'}
          </Text>
        ) : null}
      </View>
      {!profile ? (
        <Pressable onPress={() => router.push('/check')} style={[styles.hint, { backgroundColor: t.subtle }]}>
          <Text style={[Type.caption, { color: t.textSecondary, flex: 1 }]}>
            자격진단을 하면 &apos;나에게 맞는&apos; 공고만 골라볼 수 있어요
          </Text>
          <Ionicons name="chevron-forward" size={14} color={t.textTertiary} />
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <FlatList
        contentContainerStyle={{ paddingBottom: 24 }}
        data={filtered}
        keyExtractor={(n) => n.id}
        renderItem={({ item }) => <NoticeCard notice={item} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          loading && notices.length === 0 ? (
            <View>
              {[0, 1, 2, 3, 4].map((k) => (
                <RowSkeleton key={k} />
              ))}
            </View>
          ) : (
            <EmptyState mascot="search" title="조건에 맞는 공고가 없어요" description="지역이나 필터를 바꿔보세요" />
          )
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
        value={{ region, type }}
        onClose={() => setSheetOpen(false)}
        onApply={(v: ListFilter) => {
          setRegion(v.region);
          setType(v.type);
          setSheetOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.page,
    marginBottom: Spacing.md,
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    height: 34,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 42,
    marginHorizontal: Spacing.page,
  },
  searchInput: { flex: 1, minWidth: 0, height: '100%' },
  chipRow: { gap: 6, paddingHorizontal: Spacing.page, paddingTop: Spacing.md, alignItems: 'center' },
  vline: { width: 1, height: 16, marginHorizontal: 2 },
  listHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xs,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.page,
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
});
