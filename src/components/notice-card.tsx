import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useToast } from '@/context/toast';
import { displayTitle, type Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { dDayParts, getStatus } from '@/lib/date';

export function formatMoney(range: [number, number]): string {
  const fmt = (v: number) =>
    v >= 10000 ? `${(v / 10000).toFixed(v % 10000 === 0 ? 0 : 1)}억` : `${v.toLocaleString()}만`;
  if (range[0] === range[1]) return `${fmt(range[0])}원`;
  return `${fmt(range[0])}~${fmt(range[1])}원`;
}

/** 한 줄 요약: 유형 · 지역 · 모집 호수 · 월세 */
function metaLine(n: Notice): string {
  const parts = [n.type, n.region === '기타' ? n.address.split(' ')[0] : n.region];
  if (n.units) parts.push(`모집 ${n.units.toLocaleString()}`);
  if (n.rent) parts.push(n.rent[1] === 0 ? '전세형' : `월 ${n.rent[0]}~${n.rent[1]}만`);
  return parts.join(' · ');
}

/** 공고 목록의 한 줄 (흰 바탕 위 행, 누르면 회색) */
export function NoticeCard({ notice }: { notice: Notice }) {
  const t = useTheme();
  const { isFavorite, toggle } = useFavorites();
  const toast = useToast();
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const saved = isFavorite(notice.id);
  const dday = dDayParts(notice.applyStart, notice.applyEnd);

  const tone = {
    open: { bg: t.primarySoft, fg: t.primary },
    upcoming: { bg: t.upcomingSoft, fg: t.upcoming },
    closed: { bg: t.fill, fg: t.textTertiary },
  }[status];
  // 오늘·내일 마감은 빨간색으로 강조
  const urgent = status === 'open' && (dday.big === '오늘' || dday.big === 'D-1');
  const c = urgent ? { bg: t.dangerSoft, fg: t.danger } : tone;

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/notice/[id]', params: { id: notice.id } })}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: t.pressed }]}>
      <View style={[styles.dday, { backgroundColor: c.bg }]}>
        <Text style={[styles.ddayBig, { color: c.fg }]} numberOfLines={1} adjustsFontSizeToFit>
          {dday.big}
        </Text>
        <Text style={[styles.ddaySmall, { color: c.fg }]}>{dday.small}</Text>
      </View>

      <View style={styles.body}>
        <Text
          style={[Type.subheading, { color: status === 'closed' ? t.textTertiary : t.text }]}
          numberOfLines={2}
          lineBreakStrategyIOS="hangul-word">
          {displayTitle(notice)}
        </Text>
        <Text style={[Type.caption, { color: t.textTertiary }]} numberOfLines={1}>
          {metaLine(notice)}
        </Text>
      </View>

      <Pressable
        hitSlop={14}
        accessibilityLabel={saved ? '관심공고 해제' : '관심공고 저장'}
        onPress={async () => toast.show(await toggle(notice))}>
        <Ionicons name={saved ? 'heart' : 'heart-outline'} size={22} color={saved ? t.danger : t.textTertiary} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.page,
    paddingVertical: 11,
  },
  dday: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ddayBig: { ...Type.bodyStrong, fontFamily: 'Pretendard-Bold', fontSize: 14, lineHeight: 17 },
  ddaySmall: { ...Type.tiny, fontSize: 10, lineHeight: 13, opacity: 0.85 },
  body: { flex: 1, gap: 2 },
});
