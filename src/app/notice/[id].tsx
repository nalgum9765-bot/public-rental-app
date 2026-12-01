import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatMoney } from '@/components/notice-card';
import { Card, EmptyState, PrimaryButton, pressScale, StatusBadge, Tag } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useNotices } from '@/context/notices';
import { useToast } from '@/context/toast';
import { displayTitle, isSampleNotice, type Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, formatDate, getStatus } from '@/lib/date';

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
  const sample = isSampleNotice(notice);

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 120 + insets.bottom }]}>
        {/* 제목 */}
        <View style={styles.head}>
          <View style={styles.badges}>
            <StatusBadge status={status} />
            <Tag label={notice.rawType ?? notice.type} />
            {sample ? <Tag label="샘플" tone="neutral" /> : null}
          </View>
          <Text style={[Type.title, { color: t.text }]} lineBreakStrategyIOS="hangul-word">
            {displayTitle(notice)}
          </Text>
          <Text style={[Type.body, { color: t.textTertiary }]}>
            {notice.provider} · {notice.address}
          </Text>
        </View>

        <DeadlineBanner notice={notice} />

        {/* 핵심 수치 */}
        <KeyFacts notice={notice} />

        {notice.summary ? (
          <Card>
            <Text style={[Type.body, { color: t.textSecondary }]}>{notice.summary}</Text>
          </Card>
        ) : null}

        {/* 일정 */}
        <Card>
          <Text style={[Type.heading, styles.cardTitle, { color: t.text }]}>일정</Text>
          <Timeline notice={notice} />
          {saved ? (
            <View style={[styles.reminder, { backgroundColor: hasReminder(notice.id) ? t.openSoft : t.fill }]}>
              <Ionicons
                name={hasReminder(notice.id) ? 'notifications' : 'notifications-off-outline'}
                size={16}
                color={hasReminder(notice.id) ? t.open : t.textTertiary}
              />
              <Text style={[Type.captionStrong, { color: hasReminder(notice.id) ? t.open : t.textTertiary }]}>
                {hasReminder(notice.id) ? '마감 전날 오전 9시에 알려드릴게요' : '이 공고는 마감 알림이 없어요'}
              </Text>
            </View>
          ) : null}
        </Card>

        {notice.targets.length > 0 ? (
          <Card>
            <Text style={[Type.heading, styles.cardTitle, { color: t.text }]}>공급 대상</Text>
            <View style={styles.targets}>
              {notice.targets.map((x) => (
                <View key={x} style={[styles.target, { backgroundColor: t.fill }]}>
                  <Text style={[Type.captionStrong, { color: t.textSecondary }]}>{x}</Text>
                </View>
              ))}
            </View>
          </Card>
        ) : null}

        <Text style={[Type.caption, styles.note, { color: t.textTertiary }]}>
          {sample
            ? '샘플 데이터예요. 실제 신청 전 반드시 원문 공고를 확인하세요.'
            : '공고 목록 API에는 접수 시작일·임대료·공급대상이 없어요. 원문 공고에서 확인하세요.'}
        </Text>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: t.background, paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          onPress={async () => toast.show(await toggle(notice))}
          style={({ pressed }) => [
            styles.favBtn,
            { backgroundColor: saved ? t.dangerSoft : t.card },
            pressScale(pressed),
          ]}
          accessibilityLabel={saved ? '관심공고 해제' : '관심공고 저장'}>
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={24} color={saved ? t.danger : t.textSecondary} />
        </Pressable>
        <PrimaryButton
          label="원문 공고 보기"
          icon="open-outline"
          onPress={() => WebBrowser.openBrowserAsync(notice.url)}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

function DeadlineBanner({ notice }: { notice: Notice }) {
  const t = useTheme();
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const left = daysUntil(notice.applyEnd);
  const startIn = daysUntil(notice.applyStart);

  const [bg, fg, icon, title, sub] =
    status === 'open'
      ? left <= 1
        ? [
            t.dangerSoft,
            t.danger,
            'alarm',
            left === 0 ? '오늘 접수 마감이에요' : '내일 접수 마감이에요',
            `${formatDate(notice.applyEnd)}까지`,
          ]
        : [t.primarySoft, t.primary, 'time', `마감까지 ${left}일 남았어요`, `${formatDate(notice.applyEnd)}까지 신청`]
      : status === 'upcoming'
        ? [
            t.upcomingSoft,
            t.upcoming,
            'calendar',
            `${startIn}일 뒤 접수 시작`,
            `${formatDate(notice.applyStart)}부터 신청`,
          ]
        : [t.fill, t.textTertiary, 'checkmark-done', '접수가 마감됐어요', `${formatDate(notice.applyEnd)} 마감`];

  return (
    <View style={[styles.banner, { backgroundColor: bg }]}>
      <Ionicons name={icon as 'time'} size={24} color={fg} />
      <View style={{ flex: 1 }}>
        <Text style={[Type.subheading, { color: fg }]}>{title}</Text>
        <Text style={[Type.caption, { color: fg, opacity: 0.8 }]}>{sub}</Text>
      </View>
    </View>
  );
}

function KeyFacts({ notice }: { notice: Notice }) {
  const t = useTheme();
  const facts = [
    notice.deposit ? { label: '임대보증금', value: formatMoney(notice.deposit) } : null,
    notice.rent ? { label: '월 임대료', value: notice.rent[1] === 0 ? '없음' : formatMoney(notice.rent) } : null,
    notice.areas ? { label: '전용면적', value: notice.areas } : null,
    notice.units ? { label: '모집 호수', value: `${notice.units.toLocaleString()}호` } : null,
  ].filter((f): f is { label: string; value: string } => f !== null);

  if (facts.length === 0) return null;
  return (
    <View style={styles.facts}>
      {facts.map((f) => (
        <View key={f.label} style={[styles.fact, { backgroundColor: t.card }]}>
          <Text style={[Type.caption, { color: t.textTertiary }]}>{f.label}</Text>
          <Text style={[Type.bodyStrong, { color: t.text }]} numberOfLines={1} adjustsFontSizeToFit>
            {f.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

function Timeline({ notice }: { notice: Notice }) {
  const t = useTheme();
  const sample = isSampleNotice(notice);
  const steps = [
    { label: '공고', date: notice.announceDate },
    sample ? { label: '접수 시작', date: notice.applyStart } : null,
    { label: '접수 마감', date: notice.applyEnd },
    notice.winnerDate ? { label: '당첨자 발표', date: notice.winnerDate } : null,
  ].filter((s): s is { label: string; date: string } => s !== null);

  // 아직 오지 않은 첫 단계 = 다음 일정
  const nextIdx = steps.findIndex((s) => daysUntil(s.date) >= 0);

  return (
    <View>
      {steps.map((s, i) => {
        const done = nextIdx === -1 || i < nextIdx;
        const isNext = i === nextIdx;
        const color = isNext ? t.primary : done ? t.textTertiary : t.border;
        return (
          <View key={s.label} style={styles.step}>
            <View style={styles.rail}>
              <View
                style={[
                  styles.node,
                  { borderColor: color, backgroundColor: done || isNext ? color : t.card },
                  isNext && styles.nodeNext,
                ]}
              />
              {i < steps.length - 1 ? <View style={[styles.line, { backgroundColor: t.border }]} /> : null}
            </View>
            <View style={styles.stepBody}>
              <Text style={[isNext ? Type.bodyStrong : Type.body, { color: isNext ? t.text : t.textSecondary }]}>
                {s.label}
              </Text>
              <Text style={[isNext ? Type.bodyStrong : Type.body, { color: isNext ? t.primary : t.textTertiary }]}>
                {formatDate(s.date)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, gap: Spacing.md },
  head: { gap: 6, paddingHorizontal: Spacing.xs, paddingBottom: Spacing.sm },
  badges: { flexDirection: 'row', gap: 6, alignItems: 'center', marginBottom: 2 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
  },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  fact: { flexBasis: '48%', flexGrow: 1, padding: Spacing.lg, borderRadius: Radius.lg, gap: 4 },
  cardTitle: { marginBottom: Spacing.lg },
  step: { flexDirection: 'row', gap: Spacing.md },
  rail: { width: 14, alignItems: 'center' },
  node: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, marginTop: 6 },
  nodeNext: { width: 14, height: 14, borderRadius: 7, marginTop: 4 },
  line: { flex: 1, width: 2, marginVertical: 3 },
  stepBody: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingBottom: Spacing.lg },
  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  targets: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  target: { paddingHorizontal: 12, height: 32, borderRadius: Radius.pill, justifyContent: 'center' },
  note: { paddingHorizontal: Spacing.xs, marginTop: Spacing.xs },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
  },
  favBtn: { width: 54, height: 54, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
});
