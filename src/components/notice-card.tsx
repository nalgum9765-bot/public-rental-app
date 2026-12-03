import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Font, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useToast } from '@/context/toast';
import { isSampleNotice, type Notice, cardTitle, shortArea, noticeTags } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, noticeStatus, noticeDDayParts } from '@/lib/date';

export function formatMoney(range: [number, number]): string {
  const fmt = (v: number) =>
    v >= 10000 ? `${(v / 10000).toFixed(v % 10000 === 0 ? 0 : 1)}억` : `${v.toLocaleString()}만`;
  if (range[0] === range[1]) return `${fmt(range[0])}원`;
  return `${fmt(range[0])}~${fmt(range[1])}원`;
}

const shortDate = (d: string) => formatDate(d).replace(/\(.\)/, '');

/** 셋째 줄: 접수 기간 · 모집 세대 · 월세 */
function detailLine(n: Notice): string {
  const parts = [
    isSampleNotice(n) ? `접수 ${shortDate(n.applyStart)}~${shortDate(n.applyEnd)}` : `마감 ${formatDate(n.applyEnd)}`,
  ];
  if (n.units) parts.push(`${n.units.toLocaleString()}세대`);
  if (n.rent) parts.push(n.rent[1] === 0 ? '전세형' : `월 ${n.rent[0]}~${n.rent[1]}만`);
  // 실제 공고는 금액 정보가 없어 제목에서 뽑은 특징·대상을 보여줌
  if (!n.rent) parts.push(...[...noticeTags(n).filter((x) => x !== '정정'), ...n.targets].slice(0, 2));
  return parts.join(' · ');
}

/** 공고 목록의 한 줄: 유형·지역 / 제목 / 접수·세대·월세, 오른쪽에 D-day */
export function NoticeCard({ notice, note }: { notice: Notice; note?: { text: string; color: string } }) {
  const t = useTheme();
  const { isFavorite, toggle } = useFavorites();
  const toast = useToast();
  const status = noticeStatus(notice);
  const saved = isFavorite(notice.id);
  const dday = noticeDDayParts(notice);
  const closed = status === 'closed';
  const urgent = status === 'open' && (dday.big === '오늘' || dday.big === 'D-1');
  const ddayColor = urgent
    ? t.danger
    : status === 'open'
      ? t.primary
      : status === 'upcoming'
        ? t.upcoming
        : t.textTertiary;
  const region = shortArea(notice);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/notice/[id]', params: { id: notice.id } })}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: t.pressed }]}>
      <View style={[styles.inner, { borderBottomColor: t.border }]}>
        <View style={styles.body}>
          <Text style={[Type.captionStrong, { color: closed ? t.textTertiary : t.primary }]} numberOfLines={1}>
            {notice.type}
            <Text style={[Type.caption, { color: t.textSecondary }]}>
              {'  '}
              {region}
            </Text>
          </Text>
          <Text
            style={[styles.title, { color: closed ? t.textTertiary : t.text }]}
            numberOfLines={2}
            lineBreakStrategyIOS="hangul-word">
            {cardTitle(notice)}
          </Text>
          <Text style={[Type.caption, { color: t.textSecondary }]} numberOfLines={1}>
            {detailLine(notice)}
          </Text>
          {note ? <Text style={[Type.captionStrong, { color: note.color }]}>{note.text}</Text> : null}
        </View>

        <View style={styles.side}>
          <Text style={[styles.dday, { color: ddayColor }]}>{dday.big}</Text>
          <Text style={[Type.tiny, { color: ddayColor }]}>{dday.small}</Text>
          <Pressable
            hitSlop={12}
            style={styles.heart}
            accessibilityLabel={saved ? '관심공고 해제' : '관심공고 저장'}
            onPress={async () => toast.show(await toggle(notice))}>
            <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? t.danger : t.textTertiary} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingLeft: Spacing.page },
  inner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingVertical: 14,
    paddingRight: Spacing.page,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  body: { flex: 1, gap: 3 },
  title: { fontFamily: Font.bold, fontSize: 15, lineHeight: 21, letterSpacing: -0.3 },
  side: { alignItems: 'flex-end', minWidth: 52 },
  dday: { fontFamily: Font.bold, fontSize: 15, lineHeight: 20, letterSpacing: -0.3 },
  heart: { marginTop: 8 },
});
