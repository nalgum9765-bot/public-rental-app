import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useCommunity } from '@/context/community';
import { useNotices } from '@/context/notices';
import { useToast } from '@/context/toast';
import { displayTitle } from '@/data/notices';
import type { Answer, Question } from '@/data/qna-samples';
import { useTheme } from '@/hooks/use-theme';

const MAX = 300;

function ago(ts: number) {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return '방금';
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}시간 전`;
  return `${Math.floor(h / 24)}일 전`;
}

/** 공고별 Q&A: 질문 쓰기 · 답변 달기 · 신고(숨김) */
export default function QnaScreen() {
  const { noticeId, compose } = useLocalSearchParams<{ noticeId: string; compose?: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { getById } = useNotices();
  const { questionsFor, ask, answer, report, remove, nickname, setNickname } = useCommunity();
  const notice = getById(noticeId);
  const [text, setText] = useState('');
  const [nick, setNick] = useState<string | null>(null); // 고치기 전에는 저장된 닉네임을 보여줌
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reply, setReply] = useState('');

  if (!notice) return <EmptyState emoji="🫥" title="공고를 찾을 수 없어요" />;
  const list = questionsFor(notice);

  const submit = () => {
    if (text.trim().length < 5) return toast.show('질문을 5자 이상 적어주세요');
    const { masked } = ask(notice.id, text);
    setText('');
    toast.show(masked ? '개인정보로 보이는 부분을 가리고 올렸어요' : '질문을 올렸어요');
  };
  const submitReply = (q: Question) => {
    if (reply.trim().length < 2) return toast.show('답변을 적어주세요');
    const { masked } = answer(notice.id, q.id, reply);
    setReply('');
    setReplyTo(null);
    toast.show(masked ? '개인정보로 보이는 부분을 가리고 올렸어요' : '답변을 달았어요');
  };
  const actions = (post: Answer) =>
    post.mine ? (
      <Pressable onPress={() => remove(notice.id, post.id)} hitSlop={8} accessibilityRole="button">
        <Text style={[Type.tiny, { color: t.textTertiary }]}>삭제</Text>
      </Pressable>
    ) : (
      <Pressable
        onPress={() => {
          report(post.id);
          toast.show('신고했어요 · 이 글은 더 이상 보이지 않아요');
        }}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="신고하고 숨기기">
        <Text style={[Type.tiny, { color: t.textTertiary }]}>신고</Text>
      </Pressable>
    );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: '공고 Q&A' }} />
      <ScrollView
        style={{ backgroundColor: t.background }}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}
        keyboardShouldPersistTaps="handled">
        <View style={styles.head}>
          <Text style={[Type.captionStrong, { color: t.textSecondary }]} numberOfLines={1}>
            {displayTitle(notice)}
          </Text>
          <View style={[styles.notice, { backgroundColor: t.upcomingSoft }]}>
            <Text style={[Type.caption, { color: t.text }]}>
              🔒 연락처·주민번호·계좌번호 같은 개인정보는 쓰지 마세요 (보이면 자동으로 가려요).{'\n'}
              지금은 내가 쓴 글이 이 기기에만 저장돼요. 서버를 연결하면 다른 신청자와 공유돼요.
            </Text>
          </View>

          {/* 질문 쓰기 */}
          <View style={[styles.compose, { borderColor: t.border }]}>
            <View style={styles.nickRow}>
              <Text style={[Type.caption, { color: t.textTertiary }]}>닉네임</Text>
              <TextInput
                value={nick ?? nickname}
                onChangeText={setNick}
                onBlur={() => nick !== null && setNickname(nick)}
                placeholder="익명"
                placeholderTextColor={t.textTertiary}
                maxLength={12}
                style={[styles.nick, { color: t.text, backgroundColor: t.fill }]}
                accessibilityLabel="닉네임"
              />
            </View>
            <TextInput
              value={text}
              onChangeText={(v) => setText(v.slice(0, MAX))}
              autoFocus={compose === '1'}
              multiline
              placeholder="이 공고에 대해 궁금한 점을 물어보세요"
              placeholderTextColor={t.textTertiary}
              style={[styles.textarea, { color: t.text, backgroundColor: t.fill }]}
              accessibilityLabel="질문 내용"
            />
            <View style={styles.composeFoot}>
              <Text style={[Type.tiny, { color: t.textTertiary }]}>
                {text.length}/{MAX}
              </Text>
              <Pressable
                onPress={() => {
                  if (nick !== null) setNickname(nick);
                  submit();
                }}
                style={[styles.send, { backgroundColor: text.trim() ? t.primary : t.fill }]}
                accessibilityRole="button">
                <Text style={[Type.captionStrong, { color: text.trim() ? t.onPrimary : t.textTertiary }]}>
                  질문 올리기
                </Text>
              </Pressable>
            </View>
          </View>
          <Text style={[Type.captionStrong, { color: t.textSecondary, paddingTop: Spacing.sm }]}>
            질문 {list.length}
          </Text>
        </View>

        {list.length === 0 ? <EmptyState emoji="💬" title="아직 질문이 없어요" description="첫 질문을 남겨보세요" /> : null}
        {list.map((q) => (
          <View key={q.id} style={[styles.q, { borderBottomColor: t.border }]}>
            <Text style={[Type.bodyStrong, { color: t.text }]}>
              <Text style={{ color: t.primary }}>Q. </Text>
              {q.text}
            </Text>
            <View style={styles.meta}>
              <Text style={[Type.tiny, { color: t.textTertiary }]}>
                {q.mine ? '나' : q.nickname} · {ago(q.createdAt)}
                {q.sample ? ' · 샘플' : ''}
              </Text>
              {actions(q)}
            </View>
            {q.answers.map((a) => (
              <View key={a.id} style={[styles.a, { backgroundColor: t.subtle }]}>
                <Text style={[Type.body, { color: t.text }]}>
                  <Text style={[Type.bodyStrong, { color: t.open }]}>A. </Text>
                  {a.text}
                </Text>
                <View style={styles.meta}>
                  <Text style={[Type.tiny, { color: t.textTertiary }]}>
                    {a.mine ? '나' : a.nickname} · {ago(a.createdAt)}
                    {a.sample ? ' · 샘플' : ''}
                  </Text>
                  {actions(a)}
                </View>
              </View>
            ))}
            {replyTo === q.id ? (
              <View style={styles.replyBox}>
                <TextInput
                  value={reply}
                  onChangeText={(v) => setReply(v.slice(0, MAX))}
                  autoFocus
                  multiline
                  placeholder="아는 만큼 답해 주세요"
                  placeholderTextColor={t.textTertiary}
                  style={[styles.replyInput, { color: t.text, backgroundColor: t.fill }]}
                  accessibilityLabel="답변 내용"
                />
                <Pressable
                  onPress={() => submitReply(q)}
                  style={[styles.send, { backgroundColor: t.primary }]}
                  accessibilityRole="button">
                  <Text style={[Type.captionStrong, { color: t.onPrimary }]}>등록</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => {
                  setReplyTo(q.id);
                  setReply('');
                }}
                style={styles.replyBtn}
                accessibilityRole="button">
                <Text style={[Type.captionStrong, { color: t.textSecondary }]}>답변 달기</Text>
              </Pressable>
            )}
          </View>
        ))}
        <Text style={[Type.caption, styles.foot, { color: t.textTertiary }]}>
          신청자끼리 나누는 정보라 틀릴 수 있어요. 자격·일정은 공고문과 공급기관 문의처에서 꼭 확인하세요.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  head: { padding: Spacing.page, gap: Spacing.md },
  notice: { padding: Spacing.md, borderRadius: Radius.md },
  compose: { borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.md, gap: Spacing.sm },
  nickRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  nick: {
    width: 120,
    height: 32,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    fontFamily: Font.medium,
    fontSize: 12,
  },
  textarea: {
    minHeight: 84,
    borderRadius: Radius.md,
    padding: 12,
    fontFamily: Font.medium,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  composeFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  send: { paddingHorizontal: 14, height: 34, borderRadius: Radius.sm, justifyContent: 'center' },
  q: { paddingHorizontal: Spacing.page, paddingVertical: 14, gap: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  a: { padding: 10, borderRadius: Radius.md, gap: 4, marginTop: 2 },
  replyBox: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm, marginTop: 4 },
  replyInput: {
    flex: 1,
    minHeight: 38,
    borderRadius: Radius.sm,
    padding: 10,
    fontFamily: Font.medium,
    fontSize: 13,
  },
  replyBtn: { alignSelf: 'flex-start', paddingVertical: 4 },
  foot: { padding: Spacing.page },
});
