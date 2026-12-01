import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { pressScale } from '@/components/ui';
import { Radius, Type } from '@/constants/theme';
import { displayTitle, type HousingType, type Notice } from '@/data/notices';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { dDayLabel, getStatus } from '@/lib/date';

/** 유형별 썸네일 색 (사진 대신, 유형을 한눈에 구분) */
const TYPE_TINT: Record<HousingType, [string, string]> = {
  국민임대: ['#E8F3FF', '#3182F6'],
  행복주택: ['#E4F7EE', '#00A661'],
  영구임대: ['#F3EEFF', '#7B5CF0'],
  통합공공임대: ['#E6F6F8', '#0E9AAE'],
  매입임대: ['#FFF3E0', '#E07B00'],
  전세임대: ['#FDEEF4', '#D9467A'],
  장기전세: ['#EEF1F5', '#4E5968'],
};

/** 가로로 넘겨 보는 작은 공고 카드 */
export function NoticeTile({ notice }: { notice: Notice }) {
  const t = useTheme();
  const dark = useColorScheme() === 'dark';
  const [bg, fg] = TYPE_TINT[notice.type];
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const label = dDayLabel(notice.applyStart, notice.applyEnd);
  const urgent = status === 'open' && (label === '오늘 마감' || label === '마감 D-1');

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/notice/[id]', params: { id: notice.id } })}
      style={({ pressed }) => [styles.tile, pressScale(pressed)]}>
      <View style={[styles.thumb, { backgroundColor: dark ? t.fill : bg }]}>
        <Ionicons name="business" size={40} color={fg} style={{ opacity: 0.55 }} />
        <View style={[styles.typeTag, { backgroundColor: 'rgba(25,31,40,0.62)' }]}>
          <Text style={[Type.tiny, { color: '#fff' }]}>{notice.type}</Text>
        </View>
        <View
          style={[styles.dday, { backgroundColor: urgent ? t.danger : status === 'open' ? t.primary : t.upcoming }]}>
          <Text style={[Type.tiny, { color: dark ? '#0D1726' : '#fff' }]}>{label}</Text>
        </View>
      </View>
      <Text
        style={[Type.bodyStrong, styles.title, { color: t.text }]}
        numberOfLines={2}
        lineBreakStrategyIOS="hangul-word">
        {displayTitle(notice)}
      </Text>
      <Text style={[Type.caption, { color: t.textTertiary }]} numberOfLines={1}>
        {notice.region}
        {notice.units ? ` · 모집 ${notice.units.toLocaleString()}` : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { width: 142 },
  thumb: { height: 92, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  typeTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
  },
  dday: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    paddingHorizontal: 7,
    height: 20,
    borderRadius: 6,
    justifyContent: 'center',
  },
  title: { marginTop: 8, minHeight: 40 },
});
