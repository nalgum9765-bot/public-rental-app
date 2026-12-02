import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, Type } from '@/constants/theme';
import { useCommunity } from '@/context/community';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';

const PREVIEW = 2;

/** 공고 상세 안의 Q&A 미리보기: 최근 질문 2개 + 전체 보기·질문하기 */
export function QnaPreview({ notice, header }: { notice: Notice; header: React.ReactNode }) {
  const t = useTheme();
  const { questionsFor } = useCommunity();
  const list = questionsFor(notice);
  const go = (compose?: boolean) =>
    router.push({ pathname: '/qna/[noticeId]', params: { noticeId: notice.id, ...(compose ? { compose: '1' } : {}) } });

  return (
    <View style={{ paddingBottom: Spacing.xl }}>
      {header}
      {list.length === 0 ? (
        <Text style={[Type.body, styles.pad, { color: t.textSecondary }]}>
          아직 질문이 없어요. 궁금한 점을 먼저 물어보세요.
        </Text>
      ) : (
        list.slice(0, PREVIEW).map((q) => (
          <Pressable
            key={q.id}
            onPress={() => go()}
            style={({ pressed }) => [styles.q, { borderBottomColor: t.border }, pressed && { backgroundColor: t.pressed }]}>
            <Text style={[Type.bodyStrong, { color: t.text }]} numberOfLines={2}>
              <Text style={{ color: t.primary }}>Q. </Text>
              {q.text}
            </Text>
            {q.answers[0] ? (
              <Text style={[Type.caption, { color: t.textSecondary }]} numberOfLines={2}>
                <Text style={[Type.captionStrong, { color: t.open }]}>A. </Text>
                {q.answers[0].text}
              </Text>
            ) : (
              <Text style={[Type.caption, { color: t.textTertiary }]}>아직 답변이 없어요</Text>
            )}
            <Text style={[Type.tiny, { color: t.textTertiary }]}>
              {q.nickname} · 답변 {q.answers.length}
              {q.sample ? ' · 샘플' : ''}
            </Text>
          </Pressable>
        ))
      )}
      <View style={[styles.pad, styles.btns]}>
        {list.length > PREVIEW ? (
          <Pressable onPress={() => go()} style={[styles.btn, { backgroundColor: t.fill }]} accessibilityRole="button">
            <Text style={[Type.captionStrong, { color: t.textSecondary }]}>질문 {list.length}개 전체 보기</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={() => go(true)} style={[styles.btn, { backgroundColor: t.primarySoft }]} accessibilityRole="button">
          <Ionicons name="create-outline" size={15} color={t.primary} />
          <Text style={[Type.captionStrong, { color: t.primary }]}>질문하기</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: Spacing.page },
  q: {
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: Spacing.page,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  btns: { flexDirection: 'row', gap: Spacing.sm, paddingTop: Spacing.md },
  btn: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
