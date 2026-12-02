import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const KEY = 'onboarded:v1';

type Slide = { icon: ComponentProps<typeof Ionicons>['name']; title: string; body: string; points: string[] };
const SLIDES: Slide[] = [
  {
    icon: 'home',
    title: '공공임대 공고만\n한곳에 모았어요',
    body: '공공기관이 올린 임대주택 모집공고만 보여드려요. 광고도, 민간 매물도 없어요.',
    points: ['지역·유형·접수 상태로 찾기', '공고 안의 매물을 평수·금액·신축 순으로', '최대 3개 매물 나란히 비교'],
  },
  {
    icon: 'shield-checkmark',
    title: '내가 신청할 수 있는지\n먼저 알려드려요',
    body: '나이·가구원·소득·자산을 넣으면 신청 가능한 유형을 골라드려요. 입력한 정보는 이 기기에만 저장돼요.',
    points: ['나에게 맞는 공고만 보기', '보증금↔월세 전환 계산', '어려운 용어는 ⓘ로 풀이'],
  },
  {
    icon: 'notifications',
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
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={() => done()}>
      <View style={[styles.wrap, { backgroundColor: t.background, paddingTop: insets.top + Spacing.md }]}>
        <View style={styles.top}>
          <View style={styles.dots}>
            {SLIDES.map((_, k) => (
              <View
                key={k}
                style={[styles.dot, { backgroundColor: k === i ? t.primary : t.border, width: k === i ? 18 : 6 }]}
              />
            ))}
          </View>
          {last ? null : (
            <Pressable onPress={() => done()} hitSlop={10} accessibilityRole="button">
              <Text style={[Type.captionStrong, { color: t.textTertiary }]}>건너뛰기</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.body}>
          <View style={[styles.icon, { backgroundColor: t.primarySoft }]}>
            <Ionicons name={s.icon} size={40} color={t.primary} />
          </View>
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

        <View style={[styles.bottom, { paddingBottom: insets.bottom + Spacing.md }]}>
          {last ? (
            <>
              <PrimaryButton label="자격진단부터 해볼게요" onPress={() => done(() => router.push('/check'))} />
              <Pressable onPress={() => done()} style={styles.later} accessibilityRole="button">
                <Text style={[Type.bodyStrong, { color: t.textSecondary }]}>공고부터 볼게요</Text>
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
  icon: { width: 76, height: 76, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: Font.bold, fontSize: 22, lineHeight: 30, letterSpacing: -0.6 },
  points: { borderRadius: Radius.lg, padding: Spacing.lg, gap: Spacing.md },
  point: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  bottom: { gap: Spacing.xs },
  later: { height: 44, alignItems: 'center', justifyContent: 'center' },
});
