import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChoiceSheet } from '@/components/choice-sheet';
import { EmptyState } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { STAGES, useMy, type Application, type Stage } from '@/context/my';
import { displayTitle } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { formatDate } from '@/lib/date';

/** 내가 신청한 공고와 진행 상황·메모 (이 기기에 저장) */
export default function ApplicationsScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { applications, setApplication } = useMy();
  const [editing, setEditing] = useState<Application | null>(null);
  const won = applications.filter((a) => a.stage === 'won' || a.stage === 'contracted').length;

  return (
    <>
      <FlatList
        style={{ backgroundColor: t.background }}
        contentContainerStyle={{ padding: Spacing.page, gap: Spacing.md, paddingBottom: insets.bottom + Spacing.xxl }}
        data={applications}
        keyExtractor={(a) => a.notice.id}
        ListHeaderComponent={
          applications.length ? (
            <Text style={[Type.caption, { color: t.textSecondary }]}>
              신청 {applications.length}건{won ? ` · 당첨 ${won}건 🎉` : ''} · 최근에 바꾼 순서
            </Text>
          ) : undefined
        }
        renderItem={({ item: a }) => (
          <View style={[styles.card, { borderColor: t.border }]}>
            <View style={styles.top}>
              <Pressable
                onPress={() => setEditing(a)}
                style={[styles.stage, { backgroundColor: a.stage === 'lost' ? t.fill : t.primarySoft }]}
                accessibilityRole="button"
                accessibilityLabel={`진행 단계 ${STAGES[a.stage].label}, 바꾸기`}>
                <Text style={[Type.captionStrong, { color: a.stage === 'lost' ? t.textSecondary : t.primary }]}>
                  {STAGES[a.stage].emoji} {STAGES[a.stage].label}
                </Text>
                <Ionicons name="chevron-down" size={12} color={a.stage === 'lost' ? t.textSecondary : t.primary} />
              </Pressable>
              <Text style={[Type.tiny, { color: t.textTertiary, marginLeft: 'auto' }]}>
                {a.notice.provider} {a.notice.type}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push({ pathname: '/notice/[id]', params: { id: a.notice.id } })}
              accessibilityRole="link">
              <Text style={[Type.bodyStrong, { color: t.text }]} numberOfLines={2}>
                {displayTitle(a.notice)}
              </Text>
              <Text style={[Type.caption, { color: t.textTertiary }]}>
                접수 마감 {formatDate(a.notice.applyEnd)}
                {a.notice.winnerDate ? ` · 발표 ${formatDate(a.notice.winnerDate)}` : ''}
              </Text>
            </Pressable>
            <MemoInput app={a} onSave={(memo) => setApplication(a.notice, a.stage, memo)} />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            mascot="checklist"
            title="아직 신청 기록이 없어요"
            description={'공고 상세에서 [신청 기록]을 누르면\n진행 상황과 메모를 여기 모아볼 수 있어요'}
          />
        }
      />
      <ChoiceSheet<Stage | 'none'>
        visible={editing !== null}
        title="진행 단계"
        value={editing?.stage ?? 'none'}
        options={[
          ...(Object.keys(STAGES) as Stage[]).map((k) => ({ value: k, label: `${STAGES[k].emoji} ${STAGES[k].label}` })),
          { value: 'none' as const, label: '기록 지우기' },
        ]}
        onSelect={(v) => editing && setApplication(editing.notice, v === 'none' ? null : v)}
        onClose={() => setEditing(null)}
      />
    </>
  );
}

function MemoInput({ app, onSave }: { app: Application; onSave: (memo: string) => void }) {
  const t = useTheme();
  const [memo, setMemo] = useState(app.memo);
  return (
    <TextInput
      value={memo}
      onChangeText={setMemo}
      onBlur={() => memo !== app.memo && onSave(memo)}
      placeholder="메모 (예: 예비 32번, 서류 보완 요청 받음)"
      placeholderTextColor={t.textTertiary}
      style={[styles.memo, { backgroundColor: t.fill, color: t.text }]}
      accessibilityLabel="메모"
    />
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.md, gap: Spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center' },
  stage: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 9, height: 26, borderRadius: 13 },
  memo: { borderRadius: Radius.sm, paddingHorizontal: 10, height: 38, fontFamily: Font.medium, fontSize: 12 },
});
