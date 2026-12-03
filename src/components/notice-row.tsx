import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { NoticeImage } from '@/components/notice-image';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { cardTitle, noticeTags, shortArea, type Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, noticeDDayLabel, noticeStatus } from '@/lib/date';

/** 공고일로부터 며칠 지났는지 (0 = 오늘) */
export const daysSinceAnnounce = (n: Notice) => -daysUntil(n.announceDate);

/** 홈 목록 한 줄: 왼쪽 사진(없으면 지역 표지) · 유형·지역 / 상태 배지 · 제목 · 특징 칩 · 올라온 날 */
export function NoticeRow({ notice }: { notice: Notice }) {
  const t = useTheme();
  const status = noticeStatus(notice);
  const ago = daysSinceAnnounce(notice);
  const label = noticeDDayLabel(notice);
  const urgent = status === 'open' && daysUntil(notice.applyEnd) <= 1;
  const badge =
    ago <= 1 && status !== 'closed'
      ? { text: 'NEW', bg: t.dangerSoft, fg: t.danger }
      : urgent
        ? { text: label, bg: t.danger, fg: '#FFFFFF' }
        : { text: label, bg: t.fill, fg: status === 'upcoming' ? t.textSecondary : t.text };
  const area = shortArea(notice);
  const chips = [...noticeTags(notice).filter((x) => x !== '정정'), ...notice.targets].slice(0, 2);
  const end = notice.applyEnd.slice(5).replace('-', '.').replace(/^0/, '').replace('.0', '.');

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/notice/[id]', params: { id: notice.id } })}
      style={({ pressed }) => [styles.row, { borderBottomColor: t.fill }, pressed && { backgroundColor: t.pressed }]}
      accessibilityRole="button"
      accessibilityLabel={`${cardTitle(notice)}, ${badge.text}`}>
      <View style={[styles.thumb, { backgroundColor: t.band }]}>
        <NoticeImage notice={notice} credit="none">
          <View style={styles.cover}>
            <Text style={[styles.coverText, { color: t.text }]} numberOfLines={1}>
              {area}
            </Text>
          </View>
        </NoticeImage>
      </View>
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={[Type.captionStrong, { color: t.textTertiary, flexShrink: 1 }]} numberOfLines={1}>
            {notice.type} · {area}
          </Text>
          <View style={[styles.badge, { backgroundColor: badge.bg }]}>
            <Text style={[Type.tiny, { color: badge.fg }]}>{badge.text}</Text>
          </View>
        </View>
        <Text style={[styles.title, { color: t.text }]} numberOfLines={2} lineBreakStrategyIOS="hangul-word">
          {cardTitle(notice)}
        </Text>
        <View style={styles.bottom}>
          {chips.map((c) => (
            <View key={c} style={[styles.chip, { backgroundColor: t.fill }]}>
              <Text style={[Type.tiny, { color: t.textSecondary }]}>{c}</Text>
            </View>
          ))}
          <Text style={[Type.caption, styles.when, { color: t.textTertiary }]} numberOfLines={1}>
            {ago <= 0 ? '오늘 올라옴' : `${ago}일 전`} · ~{end}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: Spacing.page,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  thumb: { width: 88, height: 88, borderRadius: 14, overflow: 'hidden' },
  cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  coverText: { fontFamily: Font.bold, fontSize: 18 },
  body: { flex: 1, minWidth: 0, gap: 4 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  badge: { paddingHorizontal: 7, height: 21, borderRadius: Radius.sm - 2, justifyContent: 'center' },
  title: { fontFamily: Font.semibold, fontSize: 15, lineHeight: 21, letterSpacing: -0.3 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chip: { paddingHorizontal: 6, height: 20, borderRadius: 5, justifyContent: 'center' },
  when: { marginLeft: 'auto' },
});
