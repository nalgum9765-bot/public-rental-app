import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BuildingArt } from '@/components/building-art';
import { EmptyState } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useNotices } from '@/context/notices';
import { TermInfo } from '@/components/term-info';
import { useMy } from '@/context/my';
import { findListings, listingKey, toPyeong, type Listing } from '@/data/complexes';
import { distanceKm, estimateMinutes, type Place } from '@/data/places';
import { isSampleNotice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';

type Row = {
  label: string;
  /** 라벨 옆 ⓘ 용어 풀이 */
  term?: string;
  value: (l: Listing) => string;
  /** 비교용 숫자와 '좋은 쪽' (큰 게 좋음 / 작은 게 좋음). 없으면 강조 안 함 */
  score?: (l: Listing) => number | undefined;
  better?: 'high' | 'low';
};

const man = (v: number) =>
  v >= 10000 ? `${(v / 10000).toFixed(2).replace(/\.?0+$/, '')}억` : `${v.toLocaleString()}만`;
const supplyArea = (l: Listing) => l.unit.exclusive + l.unit.common;
const builtYear = (l: Listing) => (l.complex.completed ? Number(l.complex.completed.slice(0, 4)) : undefined);
const parkingPer = (l: Listing) =>
  l.complex.parking && l.complex.totalHouseholds ? l.complex.parking / l.complex.totalHouseholds : undefined;

const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: '비용',
    rows: [
      { label: '임대보증금', term: '임대보증금', value: (l) => (l.unit.priceUnknown ? '공고문 확인' : `${man(l.unit.deposit)}원`), score: (l) => (l.unit.priceUnknown ? undefined : l.unit.deposit), better: 'low' },
      {
        label: '월 임대료',
        value: (l) => (l.unit.priceUnknown ? '공고문 확인' : l.unit.rent ? `${l.unit.rent}만원` : '없음'),
        score: (l) => (l.unit.priceUnknown ? undefined : l.unit.rent),
        better: 'low',
      },
    ],
  },
  {
    title: '면적·모집',
    rows: [
      {
        label: '전용면적',
        term: '전용면적',
        value: (l) => `${toPyeong(l.unit.exclusive)}평\n${l.unit.exclusive}㎡`,
        score: (l) => l.unit.exclusive,
        better: 'high',
      },
      { label: '공급면적', term: '공급면적', value: (l) => `${toPyeong(supplyArea(l))}평`, score: supplyArea, better: 'high' },
      { label: '모집인원', value: (l) => `${l.unit.supplyUnits}호`, score: (l) => l.unit.supplyUnits, better: 'high' },
      { label: '주택형', value: (l) => l.unit.type },
    ],
  },
  {
    title: '단지',
    rows: [
      { label: '집 종류', value: (l) => l.complex.kind },
      { label: '지역', value: (l) => l.complex.district },
      {
        label: '준공',
        value: (l) => (l.complex.completed ? `${l.complex.completed.slice(0, 4)}년` : '-'),
        score: builtYear,
        better: 'high',
      },
      { label: '세대수', value: (l) => (l.complex.totalHouseholds ? `${l.complex.totalHouseholds}세대` : '-') },
      {
        label: '승강기',
        value: (l) => (l.complex.elevator === undefined ? '-' : l.complex.elevator ? '있음' : '없음'),
      },
      {
        label: '주차',
        value: (l) => (parkingPer(l) !== undefined ? `세대당 ${parkingPer(l)!.toFixed(2)}대` : '-'),
        score: parkingPer,
        better: 'high',
      },
      { label: '난방', value: (l) => l.complex.heating ?? '-' },
    ],
  },
];

/** 출퇴근 기준 장소가 있으면 '단지' 묶음 맨 앞에 예상 시간 줄을 추가 */
function groupsWith(place: Place | null) {
  if (!place) return GROUPS;
  const minutes = (l: Listing) =>
    l.complex.latitude !== undefined && l.complex.longitude !== undefined
      ? estimateMinutes(distanceKm(place, { latitude: l.complex.latitude, longitude: l.complex.longitude }))
      : undefined;
  const row: Row = {
    label: `🚇 ${place.name}`,
    value: (l) => (minutes(l) !== undefined ? `약 ${minutes(l)}분` : '-'),
    score: minutes,
    better: 'low',
  };
  return GROUPS.map((g) => (g.title === '단지' ? { ...g, rows: [row, ...g.rows] } : g));
}

/** 고른 매물(최대 3개)을 열로 나란히 놓고 항목별로 비교. 줄마다 가장 유리한 값을 파랗게 */
export default function CompareScreen() {
  const { noticeId, items } = useLocalSearchParams<{ noticeId: string; items?: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { getById } = useNotices();
  const { place } = useMy();
  const notice = getById(noticeId);
  const keys = (items ?? '').split(',').filter(Boolean);
  const listings = notice ? findListings(notice.complexes ?? [], keys) : [];

  if (!notice || listings.length === 0) return <EmptyState mascot="binoculars" title="비교할 매물을 골라주세요" />;

  const remove = (key: string) => {
    const next = keys.filter((k) => k !== key);
    if (!next.length) return router.back();
    router.setParams({ items: next.join(',') });
  };

  /** 이 줄에서 가장 유리한 값의 열 번호들 (값이 모두 같으면 강조 없음) */
  const bestOf = (row: Row): number[] => {
    if (!row.score || !row.better || listings.length < 2) return [];
    const vals = listings.map(row.score);
    const nums = vals.filter((v): v is number => v !== undefined);
    if (nums.length < 2 || new Set(nums).size === 1) return [];
    const target = row.better === 'high' ? Math.max(...nums) : Math.min(...nums);
    return vals.map((v, i) => (v === target ? i : -1)).filter((i) => i >= 0);
  };

  return (
    <ScrollView
      style={{ backgroundColor: t.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}
      stickyHeaderIndices={[0]}>
      {/* 맨 위: 매물 카드 (스크롤해도 붙어 있음) */}
      <View style={[styles.cards, { backgroundColor: t.background, borderBottomColor: t.border }]}>
        <View style={styles.cardsLabel}>
          <Text style={[Type.bodyStrong, { color: t.text }]}>{listings.length}개 비교</Text>
          <Text style={[Type.tiny, { color: t.textTertiary }]}>이름을 누르면 상세</Text>
        </View>
        {listings.map((l) => (
          <View key={listingKey(l)} style={styles.card}>
            <View style={[styles.art, { borderColor: t.border }]}>
              <BuildingArt seed={l.complex.id} type={notice.type} />
              <Pressable
                onPress={() => remove(listingKey(l))}
                hitSlop={8}
                style={styles.remove}
                accessibilityLabel={`${l.complex.name} ${l.unit.type} 비교에서 빼기`}>
                <Ionicons name="close" size={14} color="#fff" />
              </Pressable>
            </View>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/complex/[noticeId]/[complexId]',
                  params: { noticeId: notice.id, complexId: l.complex.id, unit: l.unit.type },
                })
              }
              style={{ gap: 2 }}
              accessibilityRole="link"
              accessibilityLabel={`${l.complex.name} ${l.unit.type} 상세 정보`}>
              <View style={styles.nameRow}>
                <Text style={[Type.captionStrong, { color: t.text, flexShrink: 1 }]} numberOfLines={2}>
                  {l.complex.name}
                </Text>
                <Ionicons name="chevron-forward" size={12} color={t.textTertiary} />
              </View>
              <Text style={[Type.tiny, { color: t.textSecondary }]}>
                {l.unit.type} · 📍지도 {l.pin}
              </Text>
            </Pressable>
          </View>
        ))}
        {listings.length < 3 ? (
          <Pressable onPress={() => router.back()} style={[styles.card, styles.add, { borderColor: t.border }]}>
            <Ionicons name="add" size={22} color={t.textTertiary} />
            <Text style={[Type.tiny, { color: t.textTertiary }]}>매물 더 담기</Text>
          </Pressable>
        ) : null}
      </View>

      {groupsWith(place).map((g) => (
        <View key={g.title}>
          <Text style={[Type.captionStrong, styles.group, { color: t.textTertiary, backgroundColor: t.subtle }]}>
            {g.title}
          </Text>
          {g.rows.map((row) => {
            const best = bestOf(row);
            return (
              <View key={row.label} style={[styles.row, { borderBottomColor: t.border }]}>
                <View style={styles.label}>
                  <Text style={[Type.caption, { color: t.textSecondary }]}>{row.label}</Text>
                  {row.term ? <TermInfo term={row.term} /> : null}
                </View>
                <View style={styles.values}>
                  {listings.map((l, i) => {
                    const on = best.includes(i);
                    return (
                      <View
                        key={listingKey(l)}
                        style={[styles.cell, on && { backgroundColor: t.brandSoft, borderRadius: Radius.sm }]}>
                        <Text
                          style={[
                            on ? styles.bestText : Type.body,
                            { color: on ? t.primary : t.text, textAlign: 'center' },
                          ]}>
                          {row.value(l)}
                        </Text>
                      </View>
                    );
                  })}
                  {listings.length < 3 ? <View style={styles.cell} /> : null}
                </View>
              </View>
            );
          })}
        </View>
      ))}

      <Text style={[Type.caption, styles.note, { color: t.textTertiary }]}>
        크림색 칸은 그 항목에서 가장 유리한 값이에요 (넓을수록·쌀수록·모집인원이 많을수록·새 건물일수록
        {place ? '·가까울수록' : ''}).{place ? ' 출퇴근 시간은 직선거리로 어림한 값이에요.' : ''}{'\n'}
        경쟁률과 세부 조건은 공고 원문에서 확인하세요.
        {isSampleNotice(notice) ? '\n이 매물들은 화면 확인용 샘플이에요.' : ''}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cards: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingLeft: Spacing.page,
    paddingRight: Spacing.page,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  card: { flex: 1, gap: 4 },
  cardsLabel: { width: 76 - Spacing.sm, justifyContent: 'flex-end', gap: 2, paddingBottom: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 1 },
  art: { aspectRatio: 1.3, borderRadius: Radius.sm, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(22,22,22,0.6)',
  },
  add: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
  group: { paddingHorizontal: Spacing.page, paddingVertical: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.page,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: { width: 76, flexDirection: 'row', alignItems: 'center', gap: 2, flexWrap: 'wrap' },
  values: { flex: 1, flexDirection: 'row', gap: Spacing.sm },
  cell: { flex: 1, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  bestText: { fontFamily: Font.bold, fontSize: 14, lineHeight: 20 },
  note: { paddingHorizontal: Spacing.page, paddingTop: Spacing.lg },
});
