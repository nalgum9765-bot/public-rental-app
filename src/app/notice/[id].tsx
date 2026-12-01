import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatMoney } from '@/components/notice-card';
import { BottomCTA, Divider, EmptyState, InfoRow, PrimaryButton, pressScale, StatusBadge, Tag } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useToast } from '@/context/toast';
import { displayTitle, isSampleNotice, type Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, formatDate, getStatus } from '@/lib/date';
import { eligibilitySummary, incomeTable } from '@/lib/eligibility';

const TABS = ['요약', '신청자격', '일정·접수'] as const;
type Tab = (typeof TABS)[number];

const money = (v: number) => (v >= 10000 ? `${(v / 10000).toFixed(1).replace(/\.0$/, '')}억` : v.toLocaleString());

export default function NoticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { isFavorite, toggle, saved: savedList, hasReminder } = useFavorites();
  const { getById, loading } = useNotices();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('요약');
  const { profile } = useProfile();
  const hasProfile = profile !== null;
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

  const share = async () => {
    try {
      await Share.share({ message: `${displayTitle(notice)}\n${notice.url}` });
    } catch {
      toast.show('이 기기에서는 공유를 할 수 없어요');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Stack.Screen options={{ title: '모집공고' }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 96 + insets.bottom }} stickyHeaderIndices={[1]}>
        {/* 머리: 지역·유형·기관 / 제목 / 상태·날짜 / 공유·찜 */}
        <View style={{ backgroundColor: t.subtle }}>
          <View style={styles.head}>
            <View style={styles.headTop}>
              <View style={[styles.regionBox, { borderColor: t.border }]}>
                <Text style={[Type.tiny, { color: t.textSecondary }]}>
                  {notice.address.split(' ').slice(0, 2).join(' ')}
                </Text>
              </View>
              <Text style={[Type.captionStrong, { color: t.text }]}>{notice.rawType ?? notice.type}</Text>
              {sample ? <Tag label="샘플" tone="neutral" /> : null}
              <Text style={[Type.caption, styles.provider, { color: t.textTertiary }]}>{notice.provider}</Text>
            </View>
            <Text style={[Type.title, { color: t.text }]} lineBreakStrategyIOS="hangul-word">
              {displayTitle(notice)}
            </Text>
            <View style={styles.dates}>
              <StatusBadge status={status} />
              <View style={{ gap: 2, flex: 1 }}>
                <Text style={[Type.caption, { color: t.textSecondary }]}>공고일 {formatDate(notice.announceDate)}</Text>
                <Text style={[Type.caption, { color: t.textSecondary }]}>
                  {sample
                    ? `접수 ${formatDate(notice.applyStart)} ~ ${formatDate(notice.applyEnd)}`
                    : `접수 마감 ${formatDate(notice.applyEnd)}`}
                </Text>
              </View>
            </View>
          </View>
          <View style={[styles.actions, { borderTopColor: t.border }]}>
            <Pressable style={styles.action} onPress={share} accessibilityRole="button">
              <Ionicons name="share-outline" size={18} color={t.textSecondary} />
              <Text style={[Type.captionStrong, { color: t.textSecondary }]}>공유하기</Text>
            </Pressable>
            <View style={[styles.actionLine, { backgroundColor: t.border }]} />
            <Pressable
              style={styles.action}
              onPress={async () => toast.show(await toggle(notice))}
              accessibilityRole="button">
              <Ionicons name={saved ? 'heart' : 'heart-outline'} size={18} color={saved ? t.danger : t.textSecondary} />
              <Text style={[Type.captionStrong, { color: saved ? t.danger : t.textSecondary }]}>
                {saved ? (hasReminder(notice.id) ? '저장됨 · 🔔 알림 예약' : '저장됨 · 알림 없음') : '관심공고 저장'}
              </Text>
            </Pressable>
          </View>
          <MyEligibility notice={notice} />
        </View>

        {/* 탭 (위에 붙어 따라옴) */}
        <View style={[styles.tabs, { backgroundColor: t.background, borderBottomColor: t.border }]}>
          {TABS.map((name) => (
            <Pressable
              key={name}
              onPress={() => setTab(name)}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === name }}>
              <Text style={[Type.bodyStrong, { color: tab === name ? t.text : t.textTertiary }]}>{name}</Text>
              {tab === name ? <View style={[styles.tabBar, { backgroundColor: t.text }]} /> : null}
            </Pressable>
          ))}
        </View>

        {tab === '요약' ? <SummaryTab notice={notice} /> : null}
        {tab === '신청자격' ? <EligibilityTab notice={notice} /> : null}
        {tab === '일정·접수' ? <ScheduleTab notice={notice} /> : null}

        <View style={[styles.disclaimer, { backgroundColor: t.subtle }]}>
          <Text style={[Type.caption, { color: t.textTertiary }]}>
            · 세부 신청자격과 선정기준은 공고 원문이 우선이에요.
          </Text>
          <Text style={[Type.caption, { color: t.textTertiary }]}>
            · 이 앱은 입주자를 선정하는 기관이 아니며, 당첨 여부에 대해 책임지지 않아요.
          </Text>
          {sample ? (
            <Text style={[Type.caption, { color: t.textTertiary }]}>
              · 이 공고와 금액·세대수는 화면 확인용 샘플이에요.
            </Text>
          ) : null}
        </View>
      </ScrollView>

      <BottomCTA>
        <PrimaryButton
          label={hasProfile ? '내 진단 보기' : '자격진단'}
          variant="gray"
          onPress={() => router.push('/check')}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label="공고 원문 보기"
          onPress={() => WebBrowser.openBrowserAsync(notice.url)}
          style={{ flex: 2 }}
        />
      </BottomCTA>
    </View>
  );
}

/** 받침에 따라 은/는 (전세임대는, 국민임대는, 장기전세는) */
function withTopic(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasFinal = code >= 0 && code <= 11171 && code % 28 !== 0;
  return `${word}${hasFinal ? '은' : '는'}`;
}

/** 자격진단 결과가 있으면 이 공고 유형에 대한 내 자격을 한 줄로 */
function MyEligibility({ notice }: { notice: Notice }) {
  const t = useTheme();
  const { profile, results } = useProfile();
  const r = results?.find((x) => x.type === notice.type);

  let icon: 'checkmark-circle' | 'alert-circle' | 'close-circle' | 'person-circle-outline' = 'person-circle-outline';
  let color: string = t.textSecondary;
  let title = '내 조건으로 신청할 수 있을까요?';
  let sub: string | null = '1분 자격진단으로 확인해 보세요';
  if (profile && !r) {
    title = `${withTopic(notice.type)} 아직 자격진단을 지원하지 않아요`;
    sub = '신청자격은 공고 원문에서 확인하세요';
  } else if (r?.verdict === 'eligible') {
    icon = 'checkmark-circle';
    color = t.open;
    title = `내 조건으로 신청할 수 있어요${r.track ? ` · ${r.track}` : ''}`;
    sub = '간이 진단이에요. 세부 조건은 원문을 확인하세요';
  } else if (r?.verdict === 'maybe') {
    icon = 'alert-circle';
    color = t.upcoming;
    title = '추가 자격 확인이 필요해요';
    sub = r.reasons.find((x) => x.startsWith('·'))?.replace(/^·\s*/, '') ?? null;
  } else if (r) {
    icon = 'close-circle';
    color = t.danger;
    title = '내 조건으로는 신청이 어려워요';
    sub = r.reasons.find((x) => x.startsWith('✗'))?.replace(/^✗\s*/, '') ?? null;
  }

  return (
    <Pressable
      onPress={() => router.push('/check')}
      style={({ pressed }) => [styles.mine, { borderTopColor: t.border }, pressed && { backgroundColor: t.pressed }]}
      accessibilityRole="button">
      <Ionicons name={icon} size={18} color={color} />
      <View style={{ flex: 1 }}>
        <Text style={[Type.captionStrong, { color }]}>{title}</Text>
        {sub ? <Text style={[Type.caption, { color: t.textSecondary }]}>{sub}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={14} color={t.textTertiary} />
    </Pressable>
  );
}

function H({ children, right, tight }: { children: string; right?: string; tight?: boolean }) {
  const t = useTheme();
  return (
    <View style={[styles.h, tight && { paddingTop: Spacing.sm }]}>
      <Text style={[Type.heading, { color: t.text }]}>{children}</Text>
      {right ? <Text style={[Type.caption, { color: t.textTertiary }]}>{right}</Text> : null}
    </View>
  );
}

/** 칸이 고르게 나뉜 간단한 표 */
type Cell = string | number | { text: string; color: string };

/** 주택형 표와 같은 스타일: 회색 머리줄 + 작은 글씨 칸 (flex: 칸 너비 비율, left: 왼쪽 정렬할 칸) */
function Table({
  head,
  rows,
  firstWide,
  flex: flexes,
  left = [],
}: {
  head: string[];
  rows: Cell[][];
  firstWide?: boolean;
  flex?: number[];
  left?: number[];
}) {
  const t = useTheme();
  const flex = (i: number) => flexes?.[i] ?? (firstWide && i === 0 ? 1.3 : 1);
  const align = (i: number) => ({ textAlign: left.includes(i) ? ('left' as const) : ('center' as const) });
  return (
    <View style={[styles.table, { borderColor: t.border }]}>
      <View style={[styles.tr, { backgroundColor: t.subtle, borderBottomColor: t.border }]}>
        {head.map((h, i) => (
          <Text key={h} style={[Type.captionStrong, styles.td, align(i), { flex: flex(i), color: t.textSecondary }]}>
            {h}
          </Text>
        ))}
      </View>
      {rows.map((r, ri) => (
        <View
          key={ri}
          style={[
            styles.tr,
            ri < rows.length - 1 && { borderBottomColor: t.border, borderBottomWidth: StyleSheet.hairlineWidth },
          ]}>
          {r.map((c, i) => {
            const text = typeof c === 'object' ? c.text : c;
            const color = typeof c === 'object' ? c.color : t.text;
            return (
              <Text
                key={i}
                style={[i === 0 ? Type.captionStrong : Type.caption, styles.td, align(i), { flex: flex(i), color }]}>
                {text}
              </Text>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function SummaryTab({ notice }: { notice: Notice }) {
  const t = useTheme();
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const left = daysUntil(notice.applyEnd);
  const banner =
    status === 'open'
      ? {
          text: left === 0 ? '오늘 접수가 마감돼요' : `마감까지 ${left}일 남았어요`,
          color: left <= 1 ? t.danger : t.primary,
        }
      : status === 'upcoming'
        ? { text: `${daysUntil(notice.applyStart)}일 뒤에 접수가 시작돼요`, color: t.upcoming }
        : { text: '접수가 마감됐어요', color: t.textTertiary };

  const facts = [
    ['위치', notice.address],
    ['공급기관', notice.provider],
    notice.units ? ['모집 호수', `${notice.units.toLocaleString()}호`] : null,
    notice.areas ? ['전용면적', notice.areas] : null,
    notice.deposit ? ['임대보증금', formatMoney(notice.deposit)] : null,
    notice.rent ? ['월 임대료', notice.rent[1] === 0 ? '없음 (전세형)' : formatMoney(notice.rent)] : null,
  ].filter((r): r is [string, string] => r !== null);

  return (
    <View>
      <View style={styles.banner}>
        <Ionicons name="time-outline" size={14} color={banner.color} />
        <Text style={[Type.captionStrong, { color: banner.color }]}>{banner.text}</Text>
      </View>

      <H tight>단지 정보</H>
      {facts.map(([k, v]) => (
        <InfoRow key={k} label={k} value={v} />
      ))}

      {notice.unitTypes?.length ? (
        <>
          <View style={{ height: Spacing.lg }} />
          <Divider />
          <H right={`총 ${notice.unitTypes.reduce((a, u) => a + u.units, 0)}세대`}>주택형별 공급</H>
          <View style={styles.pad}>
            <Table
              firstWide
              head={['주택형', '전용(㎡)', '세대', '보증금(만)', '월세(만)']}
              rows={notice.unitTypes.map((u) => [u.name, u.area, u.units, money(u.deposit), u.rent || '-'])}
            />
          </View>
        </>
      ) : null}
      <View style={{ height: Spacing.xl }} />
    </View>
  );
}

function EligibilityTab({ notice }: { notice: Notice }) {
  const t = useTheme();
  const rows = incomeTable();
  return (
    <View>
      <H right="일반 기준 요약">{`${notice.type} 신청 자격`}</H>
      <View style={styles.pad}>
        <Table
          head={['항목', '기준']}
          flex={[1, 3]}
          left={[1]}
          rows={[
            ...(notice.targets.length ? [['이 공고', notice.targets.join(' · ')] as Cell[]] : []),
            ...eligibilitySummary(notice.type),
          ]}
        />
        <Text style={[Type.caption, { color: t.textTertiary, marginTop: 6 }]}>
          소득은 전년도 도시근로자 가구원수별 월평균소득 대비 비율이에요.
        </Text>
      </View>

      <View style={{ height: Spacing.lg }} />
      <Divider />
      <H right="월평균소득, 만원">가구원수별 소득 기준</H>
      <View style={styles.pad}>
        <Table
          head={['가구원', '50%', '70%', '100%']}
          rows={rows.map((r) => [`${r.size}인`, ...r.values.map((v) => v.toLocaleString())])}
        />
        <Text style={[Type.caption, { color: t.textTertiary, marginTop: 6 }]}>
          예시 근사치예요. 해당 연도 공고문의 기준표를 꼭 확인하세요.
        </Text>
      </View>

      <Pressable
        onPress={() => router.push('/check')}
        style={({ pressed }) => [styles.checkCta, { backgroundColor: t.primarySoft }, pressScale(pressed)]}>
        <Text style={{ fontSize: 22 }}>🙋</Text>
        <View style={{ flex: 1 }}>
          <Text style={[Type.bodyStrong, { color: t.text }]}>내 조건으로 신청할 수 있을까?</Text>
          <Text style={[Type.caption, { color: t.textSecondary }]}>소득·자산을 넣으면 바로 알려드려요</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={t.primary} />
      </Pressable>
    </View>
  );
}

function ScheduleTab({ notice }: { notice: Notice }) {
  const t = useTheme();
  const sample = isSampleNotice(notice);
  const rows = [
    { k: '공고일', v: formatDate(notice.announceDate), date: notice.announceDate },
    sample
      ? { k: '접수기간', v: `${formatDate(notice.applyStart)} ~ ${formatDate(notice.applyEnd)}`, date: notice.applyEnd }
      : { k: '접수 마감', v: formatDate(notice.applyEnd), date: notice.applyEnd },
    ...(notice.winnerDate ? [{ k: '당첨자 발표', v: formatDate(notice.winnerDate), date: notice.winnerDate }] : []),
  ];
  // 각 일정의 상태: 완료 / 진행 중(접수기간 안) / D-n
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const highlight: Record<number, { text: string; color: string }> = {};
  rows.forEach((r, i) => {
    const left = daysUntil(r.date);
    const isApply = r.k !== '공고일' && r.k !== '당첨자 발표';
    if (isApply && status === 'open') highlight[i] = { text: `접수중 D-${left}`, color: t.primary };
    else if (left < 0 || (r.k === '공고일' && left <= 0)) highlight[i] = { text: '완료', color: t.textTertiary };
    else highlight[i] = { text: `D-${left}`, color: t.upcoming };
  });
  return (
    <View>
      <H>공급 일정</H>
      <View style={styles.pad}>
        <Table
          head={['구분', '날짜', '상태']}
          flex={[1, 2, 1.1]}
          rows={rows.map((r, i) => [
            r.k,
            r.v,
            highlight[i] ? { text: highlight[i].text, color: highlight[i].color } : '-',
          ])}
        />
      </View>

      <View style={{ height: Spacing.lg }} />
      <Divider />
      <H>접수 방법</H>
      <InfoRow label="접수" value="공급기관 청약센터 (인터넷)" />
      <InfoRow label="주소" value={notice.url.replace(/^https?:\/\//, '')} />
      <Text style={[Type.caption, styles.pad, { color: t.textTertiary, marginTop: 4 }]}>
        방문 접수·문의처는 공고 원문에서 확인하세요.
      </Text>
      <View style={{ height: Spacing.xl }} />
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: Spacing.page },
  head: { gap: 8, paddingHorizontal: Spacing.page, paddingTop: Spacing.md, paddingBottom: Spacing.lg },
  headTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  regionBox: { borderWidth: 1, paddingHorizontal: 6, height: 22, justifyContent: 'center', borderRadius: 4 },
  provider: { marginLeft: 'auto' },
  dates: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 2 },
  mine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.page,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actions: { flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, height: 46 },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: '100%' },
  actionLine: { width: 1, height: 18 },
  tabs: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: Spacing.sm },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 46 },
  tabBar: { position: 'absolute', bottom: 0, left: 16, right: 16, height: 2, borderRadius: 1 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.page, paddingTop: 14 },
  h: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.sm,
  },
  table: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.sm, overflow: 'hidden' },
  tr: { flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 0 },
  td: { paddingVertical: 9, paddingHorizontal: 4, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, height: 28, borderRadius: Radius.pill, justifyContent: 'center' },
  bullet: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 8 },
  checkCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  disclaimer: { marginHorizontal: Spacing.lg, padding: Spacing.md, borderRadius: Radius.md, gap: 4 },
});
