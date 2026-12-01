import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatMoney } from '@/components/notice-card';
import {
  BottomCTA,
  Divider,
  EmptyState,
  InfoRow,
  PrimaryButton,
  pressScale,
  SectionTitle,
  StatusBadge,
  Tag,
} from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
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
    return (
      <EmptyState emoji="🫥" title="공고를 찾을 수 없어요" description="마감되어 목록에서 내려간 공고일 수 있어요" />
    );

  const status = getStatus(notice.applyStart, notice.applyEnd);
  const saved = isFavorite(notice.id);
  const sample = isSampleNotice(notice);

  const facts = [
    notice.deposit ? ['임대보증금', formatMoney(notice.deposit)] : null,
    notice.rent ? ['월 임대료', notice.rent[1] === 0 ? '없음 (전세형)' : formatMoney(notice.rent)] : null,
    notice.areas ? ['전용면적', notice.areas] : null,
    notice.units ? ['모집 호수', `${notice.units.toLocaleString()}호`] : null,
    ['공급기관', notice.provider],
    ['위치', notice.address],
  ].filter((r): r is [string, string] => r !== null);

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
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
          {notice.summary ? <Text style={[Type.body, { color: t.textTertiary }]}>{notice.summary}</Text> : null}
        </View>

        <DeadlineBanner notice={notice} />

        <Divider />

        <SectionTitle>주요 정보</SectionTitle>
        {facts.map(([k, v]) => (
          <InfoRow key={k} label={k} value={v} />
        ))}

        <Divider />
        <View style={{ height: Spacing.sm }} />

        <SectionTitle>일정</SectionTitle>
        <Timeline notice={notice} />
        {saved ? (
          <View style={[styles.reminder, { backgroundColor: t.subtle }]}>
            <Text style={{ fontSize: 16 }}>{hasReminder(notice.id) ? '🔔' : '🔕'}</Text>
            <Text style={[Type.captionStrong, { color: t.textSecondary }]}>
              {hasReminder(notice.id) ? '마감 전날 오전 9시에 알려드릴게요' : '이 공고는 마감 알림이 없어요'}
            </Text>
          </View>
        ) : null}

        {notice.targets.length > 0 ? (
          <>
            <View style={{ height: Spacing.xl }} />
            <Divider />
            <SectionTitle>이런 분이 신청할 수 있어요</SectionTitle>
            <View style={styles.targets}>
              {notice.targets.map((x) => (
                <View key={x} style={[styles.target, { backgroundColor: t.fill }]}>
                  <Text style={[Type.captionStrong, { color: t.textSecondary }]}>{x}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        <Text style={[Type.caption, styles.note, { color: t.textTertiary }]}>
          {sample
            ? '샘플 데이터예요. 실제 신청 전 꼭 원문 공고를 확인하세요.'
            : '공고 목록 API에는 접수 시작일·임대료·공급대상이 없어요. 원문 공고에서 확인하세요.'}
        </Text>
      </ScrollView>

      <BottomCTA>
        <Pressable
          onPress={async () => toast.show(await toggle(notice))}
          style={({ pressed }) => [styles.favBtn, { backgroundColor: t.fill }, pressScale(pressed)]}
          accessibilityLabel={saved ? '관심공고 해제' : '관심공고 저장'}>
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={24} color={saved ? t.danger : t.textSecondary} />
        </Pressable>
        <PrimaryButton
          label="원문 공고 보러가기"
          onPress={() => WebBrowser.openBrowserAsync(notice.url)}
          style={{ flex: 1 }}
        />
      </BottomCTA>
    </View>
  );
}

function DeadlineBanner({ notice }: { notice: Notice }) {
  const t = useTheme();
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const left = daysUntil(notice.applyEnd);
  const startIn = daysUntil(notice.applyStart);

  const [emoji, fg, title, sub] =
    status === 'open'
      ? left <= 1
        ? [
            '⏰',
            t.danger,
            left === 0 ? '오늘 접수가 마감돼요' : '내일 접수가 마감돼요',
            `${formatDate(notice.applyEnd)}까지`,
          ]
        : ['⏳', t.primary, `마감까지 ${left}일 남았어요`, `${formatDate(notice.applyEnd)}까지 신청할 수 있어요`]
      : status === 'upcoming'
        ? [
            '🔔',
            t.upcoming,
            `${startIn}일 뒤에 접수가 시작돼요`,
            `${formatDate(notice.applyStart)}부터 신청할 수 있어요`,
          ]
        : ['🔒', t.textTertiary, '접수가 마감됐어요', `${formatDate(notice.applyEnd)}에 마감`];

  return (
    <View style={[styles.banner, { backgroundColor: t.subtle }]}>
      <Text style={styles.bannerEmoji}>{emoji}</Text>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[Type.subheading, { color: fg, fontFamily: Font.bold }]}>{title}</Text>
        <Text style={[Type.caption, { color: t.textTertiary }]}>{sub}</Text>
      </View>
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
    <View style={styles.timeline}>
      {steps.map((s, i) => {
        const done = nextIdx === -1 || i < nextIdx;
        const isNext = i === nextIdx;
        const color = isNext ? t.primary : done ? t.textTertiary : t.border;
        return (
          <View key={s.label} style={styles.step}>
            <View style={styles.rail}>
              <View style={[styles.node, { backgroundColor: color }, isNext && styles.nodeNext]} />
              {i < steps.length - 1 ? <View style={[styles.line, { backgroundColor: t.border }]} /> : null}
            </View>
            <View style={styles.stepBody}>
              <Text style={[isNext ? Type.bodyStrong : Type.body, { color: isNext ? t.text : t.textTertiary }]}>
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
  head: { gap: 8, paddingHorizontal: Spacing.page, paddingTop: Spacing.sm, paddingBottom: Spacing.xl },
  badges: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
  },
  bannerEmoji: { fontSize: 30 },
  timeline: { paddingHorizontal: Spacing.page, paddingTop: Spacing.xs },
  step: { flexDirection: 'row', gap: Spacing.md },
  rail: { width: 12, alignItems: 'center' },
  node: { width: 8, height: 8, borderRadius: 4, marginTop: 7 },
  nodeNext: { width: 12, height: 12, borderRadius: 6, marginTop: 5 },
  line: { flex: 1, width: 2, marginVertical: 3 },
  stepBody: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingBottom: Spacing.lg },
  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  targets: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: Spacing.page },
  target: { paddingHorizontal: 12, height: 32, borderRadius: Radius.pill, justifyContent: 'center' },
  note: { paddingHorizontal: Spacing.page, marginTop: Spacing.xxl },
  favBtn: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
