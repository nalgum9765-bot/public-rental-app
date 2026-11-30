import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useToast } from '@/context/toast';

import { NoticeCard } from '@/components/notice-card';
import { Chip, EmptyState } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { HOUSING_TYPES, REGIONS, type HousingType, type Notice, type Region } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, getStatus, parseDate, type NoticeStatus } from '@/lib/date';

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
  const { notices, source, loading, refresh } = useNotices();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<NoticeStatus | null>(null);
  const [region, setRegion] = useState<Region | null>(null);
  const [type, setType] = useState<HousingType | null>(null);
  const [onlyMine, setOnlyMine] = useState(false);
  const { profile, eligibleTypes } = useProfile();
  const mineActive = onlyMine && profile !== null;

  const filtered = useMemo(() => {
    const q = query.trim();
    return sortNotices(
      notices.filter(
        (n) =>
          (!status || getStatus(n.applyStart, n.applyEnd) === status) &&
          (!region || n.region === region) &&
          (!type || n.type === type) &&
          (!mineActive || eligibleTypes.includes(n.type)) &&
          (!q || n.title.includes(q) || n.address.includes(q) || n.targets.some((x) => x.includes(q))),
      ),
    );
  }, [notices, query, status, region, type, mineActive, eligibleTypes]);

  const openCount = notices.filter((n) => getStatus(n.applyStart, n.applyEnd) === 'open').length;

  const header = (
    <View style={styles.header}>
      <View style={[styles.search, { backgroundColor: t.card, borderColor: t.border }]}>
        <Ionicons name="search" size={18} color={t.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="단지명, 지역, 대상(청년·신혼부부) 검색"
          placeholderTextColor={t.textSecondary}
          style={[styles.searchInput, { color: t.text }]}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {source && source !== 'api' ? (
        <View style={[styles.banner, { backgroundColor: source === 'sample' ? t.primarySoft : t.upcomingSoft }]}>
          <Text style={[styles.bannerText, { color: source === 'sample' ? t.primary : t.upcoming }]}>
            {source === 'sample'
              ? '샘플 데이터로 보고 있어요. 실제 공고 연동 방법은 README를 참고하세요.'
              : '실시간 공고를 불러오지 못해 샘플 데이터를 보여드려요. 아래로 당겨 다시 시도해 보세요.'}
          </Text>
        </View>
      ) : null}

      {profile ? (
        <Pressable
          onPress={() => setOnlyMine(!onlyMine)}
          accessibilityRole="switch"
          accessibilityState={{ checked: mineActive }}
          style={[
            styles.mine,
            { backgroundColor: mineActive ? t.primary : t.card, borderColor: mineActive ? t.primary : t.border },
          ]}>
          <Ionicons
            name={mineActive ? 'checkmark-circle' : 'person-circle-outline'}
            size={20}
            color={mineActive ? '#fff' : t.primary}
          />
          <View style={{ flex: 1 }}>
            <Text style={[styles.mineTitle, { color: mineActive ? '#fff' : t.text }]}>나에게 맞는 공고만 보기</Text>
            <Text style={[styles.mineSub, { color: mineActive ? '#E8F0FE' : t.textSecondary }]} numberOfLines={2}>
              {eligibleTypes.length > 0
                ? `${eligibleTypes.join(' · ')} (전세임대·장기전세는 진단 미지원)`
                : '자격진단 결과 신청 가능한 유형이 없어요'}
            </Text>
          </View>
        </Pressable>
      ) : (
        <Pressable onPress={() => router.push('/check')} hitSlop={6}>
          <Text style={[styles.mineHint, { color: t.primary }]}>
            자격진단을 하면 나에게 맞는 공고만 골라 볼 수 있어요 →
          </Text>
        </Pressable>
      )}

      <ChipRow>
        <Chip label="전체" selected={!status} onPress={() => setStatus(null)} />
        {STATUS_ORDER.map((s) => (
          <Chip
            key={s}
            label={STATUS_LABEL[s]}
            selected={status === s}
            onPress={() => setStatus(status === s ? null : s)}
          />
        ))}
      </ChipRow>
      <ChipRow>
        <Chip label="전국" selected={!region} onPress={() => setRegion(null)} />
        {REGIONS.map((r) => (
          <Chip key={r} label={r} selected={region === r} onPress={() => setRegion(region === r ? null : r)} />
        ))}
      </ChipRow>
      <ChipRow>
        <Chip label="모든 유형" selected={!type} onPress={() => setType(null)} />
        {HOUSING_TYPES.map((h) => (
          <Chip key={h} label={h} selected={type === h} onPress={() => setType(type === h ? null : h)} />
        ))}
      </ChipRow>

      <Text style={[styles.count, { color: t.textSecondary }]}>
        {filtered.length}건 · 지금 접수중 <Text style={{ color: t.primary, fontWeight: '800' }}>{openCount}</Text>건
      </Text>
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      contentContainerStyle={styles.list}
      data={filtered}
      keyExtractor={(n) => n.id}
      renderItem={({ item }) => <NoticeCard notice={item} />}
      ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <EmptyState title="조건에 맞는 공고가 없어요" description="필터를 바꾸거나 검색어를 지워보세요." />
      }
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshing={loading && notices.length > 0}
      onRefresh={async () => {
        const found = await refresh();
        if (found > 0) toast.show(`관심 조건에 맞는 새 공고 ${found}건을 찾았어요`);
      }}
    />
  );
}

function ChipRow({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.chipScroll}
      contentContainerStyle={styles.chipRow}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { padding: Spacing.lg, paddingBottom: 40 },
  header: { gap: Spacing.sm, marginBottom: Spacing.md },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 15, height: '100%' },
  chipScroll: { marginHorizontal: -Spacing.lg },
  chipRow: { gap: 6, paddingHorizontal: Spacing.lg },
  count: { fontSize: 13, marginTop: Spacing.xs },
  mine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  mineTitle: { fontSize: 14, fontWeight: '700' },
  mineSub: { fontSize: 12, marginTop: 2 },
  mineHint: { fontSize: 13, fontWeight: '600', paddingVertical: 2 },
  banner: { padding: Spacing.md, borderRadius: Radius.md },
  bannerText: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
});
