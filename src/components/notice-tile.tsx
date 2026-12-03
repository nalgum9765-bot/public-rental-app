import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BuildingArt } from '@/components/building-art';
import { NoticeImage } from '@/components/notice-image';
import { pressScale } from '@/components/ui';
import { Font, Radius, Type } from '@/constants/theme';
import { displayTitle, type Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { dDayLabel, formatDate, getStatus } from '@/lib/date';

const short = (d: string) => formatDate(d).replace(/\(.\)/, '');

/** 홈의 2열 공고 카드: 작은 건물 그림(유형·D-day) 아래 제목 · 월세 범위·세대 · 지역·일정 */
export function NoticeTile({ notice }: { notice: Notice }) {
  const t = useTheme();
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const label = dDayLabel(notice.applyStart, notice.applyEnd);
  const urgent = status === 'open' && (label === '오늘 마감' || label === '마감 D-1');
  const badge = urgent
    ? { bg: t.danger, fg: '#FFFFFF' }
    : status === 'open'
      ? { bg: t.accent, fg: t.onAccent }
      : { bg: t.fill, fg: t.textSecondary };
  const district = notice.address.split(' ').slice(0, 2).join(' ');

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/notice/[id]', params: { id: notice.id } })}
      style={({ pressed }) => [styles.tile, pressScale(pressed)]}
      accessibilityRole="button"
      accessibilityLabel={`${displayTitle(notice)}, ${label}`}>
      <View style={[styles.thumb, { borderColor: t.border }]}>
        <NoticeImage notice={notice}>
          <BuildingArt seed={notice.id} type={notice.type} />
        </NoticeImage>
        <View style={styles.typeTag}>
          <Text style={[Type.tiny, { color: '#fff' }]}>{notice.type}</Text>
        </View>
        <View style={[styles.dday, { backgroundColor: badge.bg }]}>
          <Text style={[Type.tiny, { color: badge.fg }]}>{label}</Text>
        </View>
      </View>
      <Text style={[styles.title, { color: t.text }]} numberOfLines={2} lineBreakStrategyIOS="hangul-word">
        {displayTitle(notice)}
      </Text>
      {notice.rent ? (
        <Text style={[Type.bodyStrong, { color: t.text }]} numberOfLines={1}>
          월 {notice.rent[0]}~{notice.rent[1]}만
          {notice.units ? (
            <Text style={[Type.caption, { color: t.textSecondary }]}> · {notice.units.toLocaleString()}세대</Text>
          ) : null}
        </Text>
      ) : null}
      <Text style={[Type.caption, { color: t.textTertiary }]} numberOfLines={1}>
        {district} · {status === 'upcoming' ? `${short(notice.applyStart)} 시작` : `~${short(notice.applyEnd)} 마감`}
        {!notice.rent && notice.units ? ` · ${notice.units.toLocaleString()}세대` : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { flexBasis: '47%', flexGrow: 1, minWidth: 0 },
  thumb: {
    aspectRatio: 2,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  typeTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    backgroundColor: 'rgba(22,22,22,0.55)',
  },
  dday: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    paddingHorizontal: 6,
    height: 20,
    borderRadius: 5,
    justifyContent: 'center',
  },
  title: { fontFamily: Font.semibold, fontSize: 14, lineHeight: 20, letterSpacing: -0.2, marginTop: 8, minHeight: 40 },
});
