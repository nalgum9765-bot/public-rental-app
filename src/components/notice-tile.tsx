import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BuildingArt } from '@/components/building-art';
import { NoticeImage } from '@/components/notice-image';
import { pressScale } from '@/components/ui';
import { Font, Radius, Type } from '@/constants/theme';
import { cardTitle, displayTitle, noticeTags, shortArea, type Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, noticeStatus, noticeDDayLabel } from '@/lib/date';

const short = (d: string) => formatDate(d).replace(/\(.\)/, '');

/** 홈의 2열 공고 카드: 작은 건물 그림(유형·D-day) 아래 제목 · 월세 범위·세대 · 지역·일정 */
export function NoticeTile({ notice }: { notice: Notice }) {
  const t = useTheme();
  const status = noticeStatus(notice);
  const label = noticeDDayLabel(notice);
  const urgent = status === 'open' && (label === '오늘 마감' || label === '마감 D-1');
  const badge = urgent
    ? { bg: t.danger, fg: '#FFFFFF' }
    : status === 'open'
      ? { bg: t.accent, fg: t.onAccent }
      : { bg: t.fill, fg: t.textSecondary };
  const area = shortArea(notice);
  const chips = [...noticeTags(notice).filter((x) => x !== '정정'), ...notice.targets].slice(0, 2);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/notice/[id]', params: { id: notice.id } })}
      style={({ pressed }) => [styles.tile, pressScale(pressed)]}
      accessibilityRole="button"
      accessibilityLabel={`${displayTitle(notice)}, ${label}`}>
      <View style={[styles.thumb, { borderColor: t.border }]}>
        <NoticeImage notice={notice}>
          {notice.lhRef ? (
            // 실제 공고는 사진이 없을 때 지역을 크게 쓴 표지 (회색 그림이 '사진 없음'처럼 보이지 않게)
            <View style={[styles.cover, { backgroundColor: t.band }]}>
              <Text style={[styles.coverText, { color: t.text }]} numberOfLines={1}>
                {area}
              </Text>
            </View>
          ) : (
            <BuildingArt seed={notice.id} type={notice.type} />
          )}
        </NoticeImage>
        <View style={styles.typeTag}>
          <Text style={[Type.tiny, { color: '#fff' }]}>{notice.type}</Text>
        </View>
        <View style={[styles.dday, { backgroundColor: badge.bg }]}>
          <Text style={[Type.tiny, { color: badge.fg }]}>{label}</Text>
        </View>
      </View>
      <Text style={[styles.title, { color: t.text }]} numberOfLines={2} lineBreakStrategyIOS="hangul-word">
        {cardTitle(notice)}
      </Text>
      {notice.rent ? (
        <Text style={[Type.bodyStrong, { color: t.text }]} numberOfLines={1}>
          월 {notice.rent[0]}~{notice.rent[1]}만
          {notice.units ? (
            <Text style={[Type.caption, { color: t.textSecondary }]}> · {notice.units.toLocaleString()}세대</Text>
          ) : null}
        </Text>
      ) : chips.length ? (
        <View style={styles.chips}>
          {chips.map((c) => (
            <View key={c} style={[styles.chip, { backgroundColor: t.fill }]}>
              <Text style={[Type.tiny, { color: t.textSecondary }]}>{c}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <Text style={[Type.caption, { color: t.textTertiary }]} numberOfLines={1}>
        {area} · {status === 'upcoming' && !notice.phase ? `${short(notice.applyStart)} 시작` : `~${short(notice.applyEnd)} 마감`}
        {!notice.rent && notice.units ? ` · ${notice.units.toLocaleString()}세대` : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { flexBasis: '47%', flexGrow: 1, minWidth: 0, gap: 3 },
  cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 12, paddingTop: 14 },
  coverText: { fontFamily: Font.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.6, textAlign: 'right' },
  chips: { flexDirection: 'row', gap: 4, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 6, height: 20, borderRadius: 5, justifyContent: 'center' },
  thumb: {
    aspectRatio: 3 / 2, // LH 조감도(4:3·7:5)가 덜 잘리도록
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
  title: { fontFamily: Font.semibold, fontSize: 14, lineHeight: 20, letterSpacing: -0.2, marginTop: 6, minHeight: 40 },
});
