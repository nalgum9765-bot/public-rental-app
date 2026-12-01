import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { pressScale, Tag } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useToast } from '@/context/toast';
import { displayTitle, isSampleNotice, type Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { dDayParts, getStatus } from '@/lib/date';

export function formatMoney(range: [number, number]): string {
  const fmt = (v: number) =>
    v >= 10000 ? `${(v / 10000).toFixed(v % 10000 === 0 ? 0 : 1)}억` : `${v.toLocaleString()}만`;
  if (range[0] === range[1]) return `${fmt(range[0])}원`;
  return `${fmt(range[0])}~${fmt(range[1])}원`;
}

/** 카드 한 줄 요약: 지역 · 호수 · 월세 */
function metaLine(n: Notice): string {
  const parts = [n.address.split(' ').slice(0, 2).join(' ')];
  if (n.units) parts.push(`${n.units.toLocaleString()}호`);
  if (n.rent) parts.push(n.rent[1] === 0 ? '전세형' : `월 ${n.rent[0]}~${n.rent[1]}만`);
  return parts.join(' · ');
}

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
    closed: { bg: t.closedSoft, fg: t.closed },
  }[status];
  // 오늘·내일 마감은 빨간색으로 강조
  const urgent = status === 'open' && (dday.big === '오늘' || dday.big === 'D-1');
  const ddayColors = urgent ? { bg: t.dangerSoft, fg: t.danger } : tone;

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/notice/[id]', params: { id: notice.id } })}
      style={({ pressed }) => [styles.card, { backgroundColor: t.card }, pressScale(pressed)]}>
      <View style={[styles.dday, { backgroundColor: ddayColors.bg }]}>
        <Text style={[styles.ddayBig, { color: ddayColors.fg }]} numberOfLines={1} adjustsFontSizeToFit>
          {dday.big}
        </Text>
        <Text style={[Type.tiny, { color: ddayColors.fg, opacity: 0.85 }]}>{dday.small}</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={[Type.captionStrong, { color: t.textTertiary }]}>
            {notice.provider} · {notice.type}
          </Text>
          {isSampleNotice(notice) ? <Tag label="샘플" tone="neutral" /> : null}
        </View>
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
        hitSlop={12}
        style={styles.heart}
        accessibilityLabel={saved ? '관심공고 해제' : '관심공고 저장'}
        onPress={async () => toast.show(await toggle(notice))}>
        <Ionicons name={saved ? 'heart' : 'heart-outline'} size={22} color={saved ? t.danger : t.textTertiary} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
  },
  dday: {
    width: 62,
    height: 62,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  ddayBig: { ...Type.heading, fontSize: 19, lineHeight: 23 },
  body: { flex: 1, gap: 3 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heart: { alignSelf: 'flex-start' },
});
