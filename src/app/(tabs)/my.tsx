import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '@/components/mascot';
import { ListRow } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useMy } from '@/context/my';
import { useProfile } from '@/context/profile';
import { useTheme } from '@/hooks/use-theme';

/** MY: 내 자격진단 · 내 도구 (새 공고 알림·신청 기록·출퇴근 장소·계산기·용어 풀이) */
export default function MyScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { applications, place } = useMy();
  const { profile, eligibleTypes } = useProfile();
  return (
    <ScrollView
      style={{ backgroundColor: t.background }}
      contentContainerStyle={{ paddingTop: insets.top + Spacing.lg, paddingBottom: 32 }}>
      <View style={styles.head}>
        <Text style={[Type.display, { color: t.text }]}>MY</Text>
      </View>
      {/* 내 자격진단 */}
      <Pressable
        onPress={() => router.push('/check')}
        style={({ pressed }) => [
          styles.checkCard,
          { backgroundColor: t.subtle, borderColor: t.border, borderWidth: 1 },
          pressed && { opacity: 0.85 },
        ]}
        accessibilityRole="button">
        <Mascot pose="shield" width={56} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[Type.bodyStrong, { color: t.text }]}>
            {profile ? `신청 가능한 유형 ${eligibleTypes.length}개` : '자격진단을 해보세요'}
          </Text>
          <Text style={[Type.caption, { color: t.textSecondary }]} numberOfLines={1}>
            {profile
              ? eligibleTypes.join(' · ') || '조건에 맞는 유형이 없어요'
              : '나이·소득·자산으로 신청할 수 있는 유형을 알려드려요'}
          </Text>
        </View>
        <Text style={[Type.captionStrong, { color: t.primary }]}>{profile ? '다시 진단' : '진단하기'}</Text>
      </Pressable>

      <ListRow
        compact
        icon="notifications"
        title="새 공고 알림"
        description="관심 지역·유형에 새 공고가 뜨면 알려드려요"
        onPress={() => router.push('/alerts')}
      />
      <ListRow
        compact
        icon="document-text"
        title="내 신청 기록"
        description={
          applications.length ? `${applications.length}건 · 진행 상황과 메모` : '신청한 공고의 진행 상황과 메모'
        }
        onPress={() => router.push('/applications')}
      />
      <ListRow
        compact
        icon="train"
        title="출퇴근 위치 등록"
        description={place ? `${place.name} · ${place.area}` : '집·회사·학교를 등록하면 매물까지 걸리는 시간을 보여드려요'}
        onPress={() => router.push('/place')}
      />
      <ListRow compact icon="calculator" title="보증금↔월세 계산기" onPress={() => router.push('/calc')} />
      <ListRow
        compact
        icon="help-circle"
        title="자주 묻는 질문"
        description="신청 자격·서류·당첨 후 과정, 용어 풀이"
        onPress={() => router.push('/faq')}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: Spacing.page, paddingBottom: Spacing.md },
  checkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.page,
    marginBottom: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
  },
});
