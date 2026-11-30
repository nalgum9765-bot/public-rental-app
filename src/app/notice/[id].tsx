import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatMoney } from '@/components/notice-card';
import { Card, EmptyState, SectionTitle, StatusBadge, Tag } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useToast } from '@/context/toast';
import { useNotices } from '@/context/notices';
import { useTheme } from '@/hooks/use-theme';
import { dDayLabel, formatDate, getStatus } from '@/lib/date';

export default function NoticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { isFavorite, hasReminder, toggle, saved: savedList } = useFavorites();
  const { getById, loading } = useNotices();
  const toast = useToast();
  const notice = getById(id) ?? savedList.find((n) => n.id === id);

  // 알림을 눌러 바로 들어온 경우 공고 목록을 아직 불러오는 중일 수 있음
  if (!notice && loading) return <ActivityIndicator style={{ marginTop: 64 }} color={t.primary} />;
  if (!notice)
    return <EmptyState title="공고를 찾을 수 없어요" description="마감되어 목록에서 내려간 공고일 수 있어요." />;

  const status = getStatus(notice.applyStart, notice.applyEnd);
  const saved = isFavorite(notice.id);

  const isSample = !notice.id.startsWith('lh-');
  const { units, areas, deposit, rent, winnerDate } = notice;

  const rows = [
    ['공급기관', notice.provider],
    ['유형', notice.rawType ?? notice.type],
    ['위치', notice.address],
    units ? ['모집 호수', `${units.toLocaleString()}호`] : null,
    areas ? ['전용면적', areas] : null,
    deposit ? ['임대보증금', formatMoney(deposit)] : null,
    rent ? ['월 임대료', rent[1] === 0 ? '없음 (전세형)' : formatMoney(rent)] : null,
  ].filter((r): r is [string, string] => r !== null);

  const schedule = [
    ['공고일', formatDate(notice.announceDate)],
    isSample
      ? ['접수기간', `${formatDate(notice.applyStart)} ~ ${formatDate(notice.applyEnd)}`]
      : ['접수 마감', formatDate(notice.applyEnd)],
    winnerDate ? ['당첨자 발표', formatDate(winnerDate)] : null,
  ].filter((r): r is [string, string] => r !== null);

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Stack.Screen options={{ title: notice.type }} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 110 + insets.bottom }]}>
        <View style={styles.badges}>
          <StatusBadge status={status} />
          <Tag label={notice.type} />
          <Text style={[styles.dday, { color: t.primary }]}>{dDayLabel(notice.applyStart, notice.applyEnd)}</Text>
        </View>
        <Text style={[styles.title, { color: t.text }]}>{notice.title}</Text>
        {notice.summary ? <Text style={[styles.summary, { color: t.textSecondary }]}>{notice.summary}</Text> : null}

        <Card style={styles.card}>
          <SectionTitle>단지 정보</SectionTitle>
          {rows.map(([k, v]) => (
            <InfoRow key={k} label={k} value={v} />
          ))}
        </Card>

        <Card style={styles.card}>
          <SectionTitle>일정</SectionTitle>
          {schedule.map(([k, v]) => (
            <InfoRow key={k} label={k} value={v} />
          ))}
          {saved ? (
            <Text style={[styles.hint, { color: hasReminder(notice.id) ? t.open : t.textSecondary }]}>
              {hasReminder(notice.id)
                ? '🔔 마감 전날 오전 9시에 알림이 예약되어 있어요'
                : '🔕 이 공고는 알림이 예약되지 않았어요'}
            </Text>
          ) : null}
        </Card>

        {notice.targets.length > 0 ? (
          <Card style={styles.card}>
            <SectionTitle>공급 대상</SectionTitle>
            <View style={styles.targets}>
              {notice.targets.map((x) => (
                <Tag key={x} label={x} />
              ))}
            </View>
          </Card>
        ) : null}

        <Text style={[styles.hint, { color: t.textSecondary }]}>
          {isSample
            ? '※ 샘플 데이터입니다. 실제 신청 전 반드시 원문 공고를 확인하세요.'
            : '※ 공고 목록 API에는 접수 시작일·임대료·공급대상이 없어요. 원문 공고에서 확인하세요.'}
        </Text>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { backgroundColor: t.card, borderTopColor: t.border, paddingBottom: insets.bottom + 12 },
        ]}>
        <Pressable
          onPress={async () => toast.show(await toggle(notice))}
          style={[styles.favBtn, { borderColor: saved ? t.danger : t.border }]}
          accessibilityLabel={saved ? '관심공고 해제' : '관심공고 저장'}>
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={24} color={saved ? t.danger : t.textSecondary} />
        </Pressable>
        <Pressable
          onPress={() => WebBrowser.openBrowserAsync(notice.url)}
          style={({ pressed }) => [styles.applyBtn, { backgroundColor: t.primary, opacity: pressed ? 0.85 : 1 }]}>
          <Text style={styles.applyText}>원문 공고 · 청약센터 바로가기</Text>
        </Pressable>
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: t.textSecondary }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: t.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, gap: Spacing.md },
  badges: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dday: { fontSize: 13, fontWeight: '800', marginLeft: 'auto' },
  title: { fontSize: 22, fontWeight: '800', lineHeight: 30 },
  summary: { fontSize: 15, lineHeight: 22 },
  card: { gap: 10 },
  row: { flexDirection: 'row', gap: Spacing.md },
  rowLabel: { width: 84, fontSize: 14 },
  rowValue: { flex: 1, fontSize: 14, fontWeight: '600' },
  targets: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  hint: { fontSize: 12, lineHeight: 18 },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  favBtn: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtn: { flex: 1, height: 52, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  applyText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
