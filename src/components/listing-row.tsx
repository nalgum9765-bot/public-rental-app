import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { priceShort, toPyeong, type Listing } from '@/data/complexes';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, getStatus } from '@/lib/date';

/** 공고 안의 매물 한 줄: 번호 썸네일 / 보증금·월세 / 집 종류·평수·공급 / 기관·상태 / 지역 */
export function ListingRow({ notice, listing }: { notice: Notice; listing: Listing }) {
  const t = useTheme();
  const { complex, unit, pin } = listing;
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const statusColor = status === 'open' ? t.danger : status === 'upcoming' ? t.upcoming : t.textTertiary;

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/complex/[noticeId]/[complexId]',
          params: { noticeId: notice.id, complexId: complex.id },
        })
      }
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: t.pressed }]}
      accessibilityRole="button"
      accessibilityLabel={`${complex.name} ${unit.type} 단지 정보 보기`}>
      <View style={[styles.inner, { borderBottomColor: t.border }]}>
        <View style={[styles.thumb, { backgroundColor: t.subtle, borderColor: t.border }]}>
          <Ionicons
            name={complex.kind === '아파트' ? 'business-outline' : 'home-outline'}
            size={26}
            color={t.textTertiary}
          />
          <View style={[styles.pin, { backgroundColor: t.primary }]}>
            <Text style={[Type.tiny, { color: t.onPrimary }]}>{pin}</Text>
          </View>
        </View>
        <View style={styles.body}>
          <Text style={[styles.price, { color: t.text }]}>
            {unit.rent ? '보증금/월세 ' : '전세 '}
            {priceShort(unit)}
            <Text style={[Type.caption, { color: t.textTertiary }]}> 만원</Text>
          </Text>
          <Text style={[Type.caption, { color: t.textSecondary }]} numberOfLines={1}>
            {complex.kind} · {unit.type} · 전용 {toPyeong(unit.exclusive)}평 · {unit.supplyUnits}호 공급
          </Text>
          <View style={styles.tags}>
            <View style={[styles.tag, { backgroundColor: t.fill }]}>
              <Text style={[Type.tiny, { color: t.textSecondary }]}>
                {notice.provider} {notice.type}
              </Text>
            </View>
            <View style={[styles.tag, { backgroundColor: t.fill }]}>
              <Text style={[Type.tiny, { color: statusColor }]}>{STATUS_LABEL[status]}</Text>
            </View>
            <Text style={[Type.caption, styles.district, { color: t.textTertiary }]} numberOfLines={1}>
              {complex.district}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={16} color={t.textTertiary} style={{ alignSelf: 'center' }} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingLeft: Spacing.page },
  inner: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingVertical: 12,
    paddingRight: Spacing.page,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pin: {
    position: 'absolute',
    top: -5,
    left: -5,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  body: { flex: 1, gap: 3 },
  price: { fontFamily: Font.bold, fontSize: 15, lineHeight: 21, letterSpacing: -0.3 },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  tag: { paddingHorizontal: 6, height: 20, borderRadius: 5, justifyContent: 'center' },
  district: { marginLeft: 'auto' },
});
