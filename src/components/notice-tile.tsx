import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BuildingArt } from '@/components/building-art';
import { pressScale } from '@/components/ui';
import { Font, Radius, Type } from '@/constants/theme';
import { displayTitle, type Notice } from '@/data/notices';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { dDayLabel, formatDate, getStatus } from '@/lib/date';

const short = (d: string) => formatDate(d).replace(/\(.\)/, '');

/** 홈의 2열 공고 카드: 건물 일러스트 위에 유형·D-day, 아래 제목·지역·세대 */
export function NoticeTile({ notice }: { notice: Notice }) {
  const t = useTheme();
  const dark = useColorScheme() === 'dark';
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const label = dDayLabel(notice.applyStart, notice.applyEnd);
  const urgent = status === 'open' && (label === '오늘 마감' || label === '마감 D-1');
  const badgeBg = urgent ? t.danger : status === 'open' ? t.primary : t.upcoming;
  const district = notice.address.split(' ').slice(0, 2).join(' ');

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/notice/[id]', params: { id: notice.id } })}
      style={({ pressed }) => [styles.tile, pressScale(pressed)]}
      accessibilityRole="button"
      accessibilityLabel={`${displayTitle(notice)}, ${label}`}>
      <View style={[styles.thumb, { borderColor: t.border }]}>
        <BuildingArt seed={notice.id} type={notice.type} />
        <View style={styles.typeTag}>
          <Text style={[Type.tiny, { color: '#fff' }]}>{notice.type}</Text>
        </View>
        <View style={[styles.dday, { backgroundColor: badgeBg }]}>
          <Text style={[Type.tiny, { color: dark ? '#0D1726' : '#fff' }]}>{label}</Text>
        </View>
      </View>
      <Text style={[styles.title, { color: t.text }]} numberOfLines={2} lineBreakStrategyIOS="hangul-word">
        {displayTitle(notice)}
      </Text>
      <Text style={[Type.caption, { color: t.textSecondary }]} numberOfLines={1}>
        {district}
      </Text>
      <Text style={[Type.caption, { color: t.textTertiary }]} numberOfLines={1}>
        {status === 'upcoming' ? `${short(notice.applyStart)} 시작` : `~${short(notice.applyEnd)} 마감`}
        {notice.units ? ` · ${notice.units.toLocaleString()}세대` : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { flexBasis: '47%', flexGrow: 1, minWidth: 0 },
  thumb: {
    aspectRatio: 1.45,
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
    backgroundColor: 'rgba(25,31,40,0.55)',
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
