import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot, type MascotPose } from '@/components/mascot';
import { PrimaryButton } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useRegion } from '@/context/region';
import { REGIONS } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';

const KEY = 'onboarded:v1';

type Slide = { pose: MascotPose; title: string; body: string; points: string[] };
const SLIDES: Slide[] = [
  {
    pose: 'wave',
    title: '공공임대 공고만\n한곳에 모았어요',
    body: '공공기관이 올린 임대주택 모집공고만 보여드려요. 광고도, 민간 매물도 없어요.',
    points: ['지역·유형·접수 상태로 찾기', '공고 안의 매물을 평수·금액·신축 순으로', '최대 3개 매물 나란히 비교'],
  },
  {
    pose: 'shield',
    title: '내가 신청할 수 있는지\n먼저 알려드려요',
    body: '나이·가구원·소득·자산을 넣으면 신청 가능한 유형을 골라드려요. 입력한 정보는 이 기기에만 저장돼요.',
    points: ['나에게 맞는 공고만 보기', '보증금↔월세 전환 계산', '어려운 용어는 ⓘ로 풀이'],
  },
  {
    pose: 'calendar',
    title: '마감과 일정은\n놓치지 않게',
    body: '관심공고로 저장하면 마감 전날 알려드려요. 서류 제출·발표·계약 일정도 알림과 캘린더로 챙길 수 있어요.',
    points: ['서류 체크리스트', '새 공고 알림', '내 신청 기록과 메모'],
  },
];

/** 처음 실행할 때 한 번만 보이는 소개 (건너뛰기 가능) */
export function Onboarding() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [i, setI] = useState(0);
  const { region, setRegion } = useRegion();

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => setVisible(v !== '1'))
      .catch(() => {});
  }, []);

  const done = (then?: () => void) => {
    AsyncStorage.setItem(KEY, '1').catch(() => {});
    setVisible(false);
    then?.();
  };
  // 마지막 장: 볼 지역 고르기 (홈·공고·지도에 같이 적용되고 기기에 기억돼요)
  const regionStep = i === SLIDES.length;
  const s = SLIDES[Math.min(i, SLIDES.length - 1)];
  const last = regionStep;

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={() => done()}>
      <View style={[styles.wrap, { backgroundColor: t.background, paddingTop: insets.top + Spacing.md }]}>
        <View style={styles.top}>
          <View style={styles.dots}>
            {[...SLIDES, null].map((_, k) => (
              <View
                key={k}
                style={[styles.dot, { backgroundColor: k === i ? t.text : t.border, width: k === i ? 18 : 6 }]}
              />
            ))}
          </View>
          {last ? null : (
            <Pressable onPress={() => done()} hitSlop={10} accessibilityRole="button">
              <Text style={[Type.captionStrong, { color: t.textTertiary }]}>건너뛰기</Text>
            </Pressable>
          )}
        </View>

        {regionStep ? (
          <View style={styles.body}>
            <Mascot pose="search" width={170} style={styles.mascot} />
            <Text style={[styles.title, { color: t.text }]}>{'어느 지역 공고를\n먼저 볼까요?'}</Text>
            <Text style={[Type.body, { color: t.textSecondary }]}>나중에 홈 위쪽에서 언제든 바꿀 수 있어요.</Text>
            <View style={styles.regions}>
              {[null, ...REGIONS].map((r) => {
                const on = r === region;
                return (
                  <Pressable
                    key={r ?? 'all'}
                    onPress={() => setRegion(r)}
                    style={[styles.regionChip, { backgroundColor: on ? t.text : t.fill }]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}>
                    <Text style={[Type.bodyStrong, { color: on ? t.background : t.textSecondary }]}>{r ?? '전국'}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.body}>
            <Mascot pose={s.pose} width={190} style={styles.mascot} />
            <Text style={[styles.title, { color: t.text }]}>{s.title}</Text>
            <Text style={[Type.body, { color: t.textSecondary }]}>{s.body}</Text>
            <View style={[styles.points, { backgroundColor: t.subtle }]}>
              {s.points.map((p) => (
                <View key={p} style={styles.point}>
                  <Ionicons name="checkmark-circle" size={16} color={t.open} />
                  <Text style={[Type.bodyStrong, { color: t.text }]}>{p}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={[styles.bottom, { paddingBottom: insets.bottom + Spacing.md }]}>
          {last ? (
            <>
              <PrimaryButton label={`${region ?? '전국'} 공고 보러 가기`} onPress={() => done()} />
              <Pressable
                onPress={() => done(() => router.push('/check'))}
                style={styles.later}
                accessibilityRole="button">
                <Text style={[Type.bodyStrong, { color: t.textSecondary }]}>자격진단부터 할게요</Text>
              </Pressable>
            </>
          ) : (
            <PrimaryButton label="다음" onPress={() => setI(i + 1)} />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: Spacing.page },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 32 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { height: 6, borderRadius: 3 },
  body: { flex: 1, justifyContent: 'center', gap: Spacing.lg },
  mascot: { marginLeft: -12 },
  title: { fontFamily: Font.bold, fontSize: 22, lineHeight: 30, letterSpacing: -0.6 },
  points: { borderRadius: Radius.lg, padding: Spacing.lg, gap: Spacing.md },
  point: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  bottom: { gap: Spacing.xs },
  later: { height: 44, alignItems: 'center', justifyContent: 'center' },
  regions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  regionChip: { paddingHorizontal: 14, height: 40, borderRadius: Radius.pill, justifyContent: 'center' },
});
