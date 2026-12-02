import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '@/components/mascot';
import { DocsSection } from '@/components/notice/docs-section';
import { EmptyState } from '@/components/ui';
import { Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useNotices } from '@/context/notices';
import { displayTitle } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';

/** 공고 일정의 [서류 체크하기]에서 여는 신청 서류 체크리스트 */
export default function DocsScreen() {
  const { noticeId } = useLocalSearchParams<{ noticeId: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { getById } = useNotices();
  const { saved } = useFavorites();
  const notice = getById(noticeId) ?? saved.find((n) => n.id === noticeId);
  if (!notice) return <EmptyState mascot="question" title="공고를 찾을 수 없어요" />;

  return (
    <ScrollView
      style={{ backgroundColor: t.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}>
      <DocsSection
        notice={notice}
        header={
          <View style={styles.head}>
            <Mascot pose="checklist" width={110} style={{ alignSelf: 'center', marginBottom: Spacing.sm }} />
            <Text style={[Type.captionStrong, { color: t.textSecondary }]} numberOfLines={1}>
              {displayTitle(notice)}
            </Text>
            <Text style={[Type.caption, { color: t.textTertiary }]}>준비한 서류를 체크해 두면 이 기기에 저장돼요</Text>
          </View>
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: Spacing.page, paddingTop: Spacing.lg, paddingBottom: Spacing.md, gap: 2 },
});
