import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnchorTabBar, useAnchors } from '@/components/anchor-tabs';
import { KVGrid, Table } from '@/components/data-table';
import { ListingMap } from '@/components/listing-map';
import { BottomCTA, Chip, Divider, EmptyState, PrimaryButton, Tag } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useMy } from '@/context/my';
import { useNotices } from '@/context/notices';
import { toPyeong, type Complex, type Unit } from '@/data/complexes';
import { displayTitle, isSampleNotice } from '@/data/notices';
import { distanceKm, estimateMinutes } from '@/data/places';
import { useTheme } from '@/hooks/use-theme';
import { getStatus } from '@/lib/date';

const SECTIONS = [
  { key: 'basic', label: '기본정보' },
  { key: 'rent', label: '임대조건' },
  { key: 'area', label: '면적별' },
  { key: 'map', label: '위치' },
] as const;
type SectionKey = (typeof SECTIONS)[number]['key'];
const KEYS = SECTIONS.map((s) => s.key);

const man = (v: number) =>
  v >= 10000 ? `${(v / 10000).toFixed(2).replace(/\.?0+$/, '')}억` : `${v.toLocaleString()}만`;

/** 단지 정보: 기본정보 / 주택형별 임대조건(㎡·평) / 면적별 정보 / 위치 */
export default function ComplexScreen() {
  const { noticeId, complexId } = useLocalSearchParams<{ noticeId: string; complexId: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { getById } = useNotices();
  const { saved } = useFavorites();
  const { setScrollView, headerProps, sectionProps, onScroll, active, jump } = useAnchors<SectionKey>(KEYS);
  const [pyeong, setPyeong] = useState(false);
  const [unitIdx, setUnitIdx] = useState(0);
  const { place } = useMy();

  const notice = getById(noticeId) ?? saved.find((n) => n.id === noticeId);
  const complex = notice?.complexes?.find((c) => c.id === complexId);
  if (!notice || !complex) return <EmptyState emoji="🫥" title="단지 정보를 찾을 수 없어요" />;

  const unit = complex.units[Math.min(unitIdx, complex.units.length - 1)];
  const area = (m2: number) => (pyeong ? `${toPyeong(m2)}평` : `${m2}㎡`);
  const supplyArea = (u: Unit) => Math.round((u.exclusive + u.common) * 100) / 100;
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const commute =
    place && complex.latitude !== undefined && complex.longitude !== undefined
      ? estimateMinutes(distanceKm(place, { latitude: complex.latitude, longitude: complex.longitude }))
      : null;

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView
        ref={setScrollView}
        onScroll={onScroll}
        scrollEventThrottle={32}
        stickyHeaderIndices={[1]}
        contentContainerStyle={{ paddingBottom: 96 + insets.bottom }}>
        <View {...headerProps} style={styles.head}>
          <View style={styles.tags}>
            <Tag label={notice.type} />
            <Tag label={complex.kind} tone="neutral" />
            {isSampleNotice(notice) ? <Tag label="샘플" tone="neutral" /> : null}
          </View>
          <Text style={[Type.title, { color: t.text }]}>{complex.name}</Text>
          <Text style={[Type.caption, { color: t.textSecondary }]}>{complex.address}</Text>
          <Pressable onPress={() => router.back()} style={styles.from} accessibilityRole="link">
            <Text style={[Type.caption, { color: t.textTertiary }]} numberOfLines={1}>
              공고 · {displayTitle(notice)}
            </Text>
            <Ionicons name="chevron-forward" size={12} color={t.textTertiary} />
          </Pressable>
        </View>

        <AnchorTabBar tabs={SECTIONS} active={active} onPress={jump} />

        <View {...sectionProps('basic')} style={styles.section}>
          <SectionTitle title="단지 정보" />
          <View style={styles.pad}>
            <KVGrid rows={basicRows(complex, notice.type)} />
            <Pressable onPress={() => router.push('/place')} style={styles.commute} accessibilityRole="button">
              <Ionicons name="train-outline" size={15} color={t.primary} />
              <Text style={[Type.captionStrong, { color: t.primary, flex: 1 }]}>
                {commute !== null
                  ? `${place?.name}까지 대중교통 약 ${commute}분 (추정)`
                  : '출퇴근 기준 장소를 정하면 예상 시간을 보여드려요'}
              </Text>
              <Ionicons name="chevron-forward" size={13} color={t.primary} />
            </Pressable>
          </View>
        </View>
        <Divider />

        <View {...sectionProps('rent')} style={styles.section}>
          <SectionTitle
            title="주택형별 임대조건"
            right={
              <Pressable
                onPress={() => setPyeong(!pyeong)}
                style={[styles.toggle, { borderColor: t.border }]}
                accessibilityRole="switch"
                accessibilityState={{ checked: pyeong }}>
                <Ionicons name="swap-horizontal" size={13} color={t.textSecondary} />
                <Text style={[Type.captionStrong, { color: t.textSecondary }]}>{pyeong ? '㎡' : '평'}</Text>
              </Pressable>
            }
          />
          <View style={styles.pad}>
            <Table
              head={['형', `전용(공급)`, '공급', '보증금', '월세']}
              flex={[0.8, 1.5, 0.7, 1.2, 1]}
              rows={complex.units.map((u) => [
                u.type,
                { text: area(u.exclusive), sub: `(${area(supplyArea(u))})` },
                `${u.supplyUnits}`,
                man(u.deposit),
                u.rent ? `${u.rent}만` : '-',
              ])}
            />
            <Text style={[Type.caption, styles.note, { color: t.textTertiary }]}>
              괄호 안은 공급면적(전용+공용)이에요. 금액은 기본 조건이며, 보증금·월세 전환은 공고문을 확인하세요.
            </Text>
            <Pressable
              onPress={() =>
                router.push({ pathname: '/calc', params: { deposit: String(unit.deposit), rent: String(unit.rent) } })
              }
              style={[styles.calcBtn, { borderColor: t.border }]}
              accessibilityRole="button">
              <Ionicons name="calculator-outline" size={14} color={t.textSecondary} />
              <Text style={[Type.captionStrong, { color: t.textSecondary }]}>{unit.type} 보증금↔월세 전환 계산</Text>
            </Pressable>
          </View>
        </View>
        <Divider />

        <View {...sectionProps('area')} style={styles.section}>
          <SectionTitle title="면적별 정보" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.unitTabs}>
            {complex.units.map((u, i) => (
              <Chip key={u.type} label={u.type} selected={i === unitIdx} onPress={() => setUnitIdx(i)} />
            ))}
          </ScrollView>
          <View style={styles.pad}>
            <Table
              head={['전용면적', '공용면적', '공급면적']}
              rows={[[area(unit.exclusive), area(unit.common), area(supplyArea(unit))]]}
            />
            <View style={{ height: Spacing.sm }} />
            <Table
              head={['임대보증금', '월임대료', '전환보증금']}
              rows={[[`${man(unit.deposit)}원`, unit.rent ? `${unit.rent}만원` : '-', '공고문 확인']]}
            />
            <View style={[styles.plan, { backgroundColor: t.subtle, borderColor: t.border }]}>
              <Ionicons name="grid-outline" size={22} color={t.textTertiary} />
              <Text style={[Type.caption, { color: t.textSecondary }]}>평면도는 공고문에서 확인할 수 있어요</Text>
            </View>
          </View>
        </View>
        <Divider />

        <View {...sectionProps('map')} style={styles.section}>
          <SectionTitle title="위치" />
          <View style={[styles.pad, { gap: 4 }]}>
            <Text style={[Type.body, { color: t.text }]}>{complex.address}</Text>
            <Text style={[Type.caption, { color: t.textSecondary }]}>관리사무소 연락처는 공고문에서 확인하세요</Text>
          </View>
          <View style={[styles.map, { borderColor: t.border }]}>
            <ListingMap noticeId={notice.id} complexes={[complex]} interactive />
          </View>
          {isSampleNotice(notice) ? (
            <Text style={[Type.caption, styles.pad, { color: t.textTertiary, marginTop: Spacing.md }]}>
              이 단지와 면적·금액·위치는 화면 확인용 샘플이에요.
            </Text>
          ) : null}
        </View>
      </ScrollView>

      <BottomCTA>
        <PrimaryButton label="공고 보기" variant="gray" onPress={() => router.back()} style={{ flex: 1 }} />
        <PrimaryButton
          label={status === 'open' ? '신청하러 가기' : '공고 원문 보기'}
          onPress={() => WebBrowser.openBrowserAsync(notice.url)}
          style={{ flex: 2 }}
        />
      </BottomCTA>
    </View>
  );
}

function basicRows(c: Complex, type: string): [string, string, string?, string?][] {
  const now = new Date().getFullYear();
  const built = c.completed
    ? `${c.completed.replace('-', '.')} (${now - Number(c.completed.slice(0, 4)) + 1}년차)`
    : '-';
  const perHouse = c.parking && c.totalHouseholds ? ` (세대당 ${(c.parking / c.totalHouseholds).toFixed(2)}대)` : '';
  return [
    ['임대종류', type],
    ['세대수', c.totalHouseholds ? `${c.totalHouseholds.toLocaleString()}` : '-', '준공', built],
    ['건물형태', c.buildingForm ?? '-', '승강기', c.elevator === undefined ? '-' : c.elevator ? '있음' : '없음'],
    ['주차', c.parking ? `${c.parking.toLocaleString()}대${perHouse}` : '-'],
    ['난방', c.heating ?? '-'],
  ];
}

function SectionTitle({ title, right }: { title: string; right?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.h}>
      <Text style={[Type.heading, { color: t.text }]}>{title}</Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  commute: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: Spacing.md },
  calcBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 32,
    marginTop: Spacing.sm,
  },
  pad: { paddingHorizontal: Spacing.page },
  head: { gap: 6, paddingHorizontal: Spacing.page, paddingTop: Spacing.xs, paddingBottom: Spacing.lg },
  tags: { flexDirection: 'row', gap: 6 },
  from: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 },
  section: { paddingBottom: Spacing.xl },
  h: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 8,
    height: 28,
  },
  note: { marginTop: 6 },
  unitTabs: { gap: 6, paddingHorizontal: Spacing.page, paddingBottom: Spacing.md },
  plan: {
    marginTop: Spacing.md,
    height: 110,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  map: {
    height: 200,
    marginHorizontal: Spacing.page,
    marginTop: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
