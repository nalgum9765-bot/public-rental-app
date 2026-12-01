import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { NoticeCard } from '@/components/notice-card';
import { Spacing, Type } from '@/constants/theme';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';

/** react-native-maps는 웹을 지원하지 않으므로 웹에서는 목록으로 대체 */
export function NoticeMap({ notices }: { notices: Notice[]; fit?: boolean }) {
  const t = useTheme();
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={[styles.notice, { backgroundColor: t.primarySoft }]}>
        <Text style={[Type.captionStrong, { color: t.primary }]}>
          지도는 iOS·Android 앱에서 표시됩니다. 웹에서는 목록으로 보여드려요.
        </Text>
      </View>
      {notices.map((n) => (
        <NoticeCard key={n.id} notice={n} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 110, paddingBottom: 24 },
  notice: { padding: Spacing.md, borderRadius: 12, marginHorizontal: Spacing.lg, marginBottom: Spacing.sm },
});
