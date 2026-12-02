import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { priceShort, toPyeong, type Listing } from '@/data/complexes';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, getStatus } from '@/lib/date';

/**
 * 공고 안의 매물 한 줄: 썸네일 / 보증금·월세 / 집 종류·평수·모집 / 상태·지도 번호·지역·준공 / 비교 선택.
 * 줄을 누르면 단지 정보, [비교]를 누르면 비교 목록에 담김.
 */
export function ListingRow({
  notice,
  listing,
  compared,
  onToggleCompare,
  minutes,
}: {
  notice: Notice;
  listing: Listing;
  /** 출퇴근 기준 장소까지 예상 시간 (분) */
  minutes?: number;
  compared?: boolean;
  onToggleCompare?: () => void;
}) {
  const t = useTheme();
  const { complex, unit, pin } = listing;
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const statusColor = status === 'open' ? t.danger : status === 'upcoming' ? t.upcoming : t.textTertiary;

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/complex/[noticeId]/[complexId]',
          params: { noticeId: notice.id, complexId: complex.id, unit: unit.type },
        })
      }
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: t.pressed }]}
      accessibilityRole="button"
      accessibilityLabel={`${complex.name} ${unit.type} 단지 정보 보기`}>
      <View style={[styles.inner, { borderBottomColor: t.border }]}>
        <View style={[styles.thumb, { backgroundColor: t.subtle, borderColor: t.border }]}>
          <Ionicons
            name={complex.kind === '아파트' ? 'business-outline' : 'home-outline'}
            size={24}
            color={t.textTertiary}
          />
          <Text style={[Type.tiny, { color: t.textSecondary }]}>{unit.type}</Text>
        </View>
        <View style={styles.body}>
          <Text style={[styles.price, { color: t.text }]}>
            {unit.rent ? '보증금/월세 ' : '전세 '}
            {priceShort(unit)}
            <Text style={[Type.caption, { color: t.textTertiary }]}> 만원</Text>
          </Text>
          <Text style={[Type.caption, { color: t.textSecondary }]} numberOfLines={1}>
            {complex.kind} · 전용 {toPyeong(unit.exclusive)}평 · 모집 {unit.supplyUnits}호
            {minutes !== undefined ? <Text style={{ color: t.primary }}> · 🚇{minutes}분</Text> : null}
          </Text>
          <View style={styles.tags}>
            <View style={[styles.tag, { backgroundColor: t.fill }]}>
              <Text style={[Type.tiny, { color: statusColor }]}>{STATUS_LABEL[status]}</Text>
            </View>
            <Text style={[Type.caption, { color: t.textTertiary }]} numberOfLines={1}>
              📍지도 {pin} · {complex.district}
              {complex.completed ? ` · ${complex.completed.slice(0, 4)}년 준공` : ''}
            </Text>
          </View>
        </View>
        {onToggleCompare ? (
          <Pressable
            onPress={onToggleCompare}
            hitSlop={8}
            style={[
              styles.compare,
              { borderColor: compared ? t.primary : t.border, backgroundColor: compared ? t.primarySoft : t.card },
            ]}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: compared }}
            accessibilityLabel={`${complex.name} ${unit.type} 비교에 ${compared ? '빼기' : '담기'}`}>
            <Ionicons
              name={compared ? 'checkmark-circle' : 'add-circle-outline'}
              size={16}
              color={compared ? t.primary : t.textTertiary}
            />
            <Text style={[Type.tiny, { color: compared ? t.primary : t.textSecondary }]}>비교</Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingLeft: Spacing.page },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 12,
    paddingRight: Spacing.page,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  body: { flex: 1, gap: 3 },
  price: { fontFamily: Font.bold, fontSize: 15, lineHeight: 21, letterSpacing: -0.3 },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2, flexWrap: 'wrap' },
  tag: { paddingHorizontal: 6, height: 20, borderRadius: 5, justifyContent: 'center' },
  compare: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    width: 44,
    height: 48,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
});
