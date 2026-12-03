import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnchorTabBar, useAnchors } from '@/components/anchor-tabs';
import { ChoiceSheet } from '@/components/choice-sheet';
import { Table, type Cell } from '@/components/data-table';
import { ListingMap } from '@/components/listing-map';
import { BuildingArt } from '@/components/building-art';
import { ListingRow } from '@/components/listing-row';
import { NoticeImage } from '@/components/notice-image';
import { TermInfo } from '@/components/term-info';
import { BottomCTA, Chip, Divider, EmptyState, PrimaryButton, StatusBadge, Tag } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { STAGES, useMy, type Stage } from '@/context/my';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useToast } from '@/context/toast';
import { listingKey, listingsOf, MAX_COMPARE, SORTS, type Listing, type SortKey } from '@/data/complexes';
import { documentsFor } from '@/data/documents';
import { distanceKm, estimateMinutes } from '@/data/places';
import { displayTitle, isSampleNotice, type Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { daysUntil, formatDate, getStatus } from '@/lib/date';
import { addToCalendar } from '@/lib/calendar';
import { CRITERIA, eligibilitySummary, incomeTable } from '@/lib/eligibility';
import { isUpcoming, noticeSchedule } from '@/lib/schedule';

const SECTIONS = [
  { key: 'cond', label: '조건' },
  { key: 'list', label: '매물' },
  { key: 'sched', label: '일정' },
  { key: 'info', label: '정보' },
] as const;
type SectionKey = (typeof SECTIONS)[number]['key'];
const SECTION_KEYS = SECTIONS.map((s) => s.key);

/** 공고 상세: 조건 → 매물(정렬·지도) → 일정(서류 체크) → 공고 정보를 한 장에, 탭으로 이동 */
export default function NoticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { isFavorite, toggle, saved: savedList, hasReminder } = useFavorites();
  const { getById, loading } = useNotices();
  const { profile } = useProfile();
  const toast = useToast();
  const { setScrollView, headerProps, sectionProps, onScroll, active, jump } = useAnchors<SectionKey>(SECTION_KEYS);
  const notice = getById(id) ?? savedList.find((n) => n.id === id);
  const [compare, setCompare] = useState<string[]>([]); // 비교할 매물 키 (최대 3개)
  const { applicationOf, setApplication } = useMy();
  const [stageSheet, setStageSheet] = useState(false);

  // 알림을 눌러 바로 들어온 경우 공고 목록을 아직 불러오는 중일 수 있음
  if (!notice && loading) return <ActivityIndicator style={{ marginTop: 64 }} color={t.primary} />;
  if (!notice)
    return (
      <EmptyState mascot="question" title="공고를 찾을 수 없어요" description="마감되어 목록에서 내려간 공고일 수 있어요" />
    );

  const status = getStatus(notice.applyStart, notice.applyEnd);
  const saved = isFavorite(notice.id);
  const sample = isSampleNotice(notice);
  const left = daysUntil(notice.applyEnd);
  const dday =
    status === 'open'
      ? { text: left === 0 ? '오늘 마감' : `마감 D-${left}`, color: left <= 1 ? t.danger : t.primary }
      : status === 'upcoming'
        ? { text: `접수 D-${daysUntil(notice.applyStart)}`, color: t.upcoming }
        : { text: '접수 마감', color: t.textTertiary };
  const toggleCompare = (key: string) => {
    if (compare.includes(key)) return setCompare(compare.filter((k) => k !== key));
    if (compare.length >= MAX_COMPARE) return toast.show(`비교는 최대 ${MAX_COMPARE}개까지 담을 수 있어요`);
    setCompare([...compare, key]);
  };
  const open = () => WebBrowser.openBrowserAsync(notice.url);
  const app = applicationOf(notice.id);

  const share = async () => {
    try {
      await Share.share({ message: `${displayTitle(notice)}\n${notice.url}` });
    } catch {
      toast.show('이 기기에서는 공유를 할 수 없어요');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Stack.Screen
        options={{
          title: '모집공고',
          headerRight: () => (
            <Pressable onPress={share} hitSlop={10} accessibilityLabel="공유하기" style={{ paddingHorizontal: 8 }}>
              <Ionicons name="share-outline" size={20} color={t.textSecondary} />
            </Pressable>
          ),
        }}
      />
      <ScrollView
        ref={setScrollView}
        onScroll={onScroll}
        scrollEventThrottle={32}
        stickyHeaderIndices={[1]}
        contentContainerStyle={{ paddingBottom: 96 + insets.bottom }}>
        {/* 0: 머리 */}
        <View {...headerProps}>
          <View style={styles.head}>
            {notice.lhRef ? (
              <View style={[styles.hero, { borderColor: t.border }]}>
                <NoticeImage notice={notice} credit="full">
                  <BuildingArt seed={notice.id} type={notice.type} />
                </NoticeImage>
              </View>
            ) : null}
            <View style={styles.headTop}>
              <Text style={[Type.caption, { color: t.textSecondary, flexShrink: 1 }]} numberOfLines={1}>
                <Text style={[Type.captionStrong, { color: t.text }]}>{notice.rawType ?? notice.type}</Text>
                {`  ·  ${notice.address.split(' ').slice(0, 2).join(' ')}  ·  ${notice.provider}`}
              </Text>
              {sample ? <Tag label="샘플" tone="neutral" /> : null}
            </View>
            <Text style={[Type.title, { color: t.text }]} lineBreakStrategyIOS="hangul-word">
              {displayTitle(notice)}
            </Text>
            <View style={styles.dates}>
              <StatusBadge status={status} />
              <Text style={[Type.caption, { color: t.textSecondary, flex: 1 }]}>
                {sample
                  ? `접수 ${formatDate(notice.applyStart)} ~ ${formatDate(notice.applyEnd)}`
                  : `마감 ${formatDate(notice.applyEnd)}`}
                <Text style={[Type.captionStrong, { color: dday.color }]}> · {dday.text}</Text>
              </Text>
            </View>
            <View style={styles.headBtns}>
            <Pressable
              onPress={async () => toast.show(await toggle(notice))}
              style={[styles.save, { borderColor: saved ? t.danger : t.border }]}
              accessibilityRole="button">
              <Ionicons name={saved ? 'heart' : 'heart-outline'} size={16} color={saved ? t.danger : t.textSecondary} />
              <Text style={[Type.captionStrong, { color: saved ? t.danger : t.textSecondary }]}>
                {saved
                  ? hasReminder(notice.id)
                    ? '관심공고 · 🔔 알림 예약'
                    : '관심공고 · 알림 없음'
                  : '관심공고 저장'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setStageSheet(true)}
              style={[styles.save, { borderColor: app ? t.primary : t.border }]}
              accessibilityRole="button"
              accessibilityLabel="내 신청 기록">
              {app ? (
                <Text style={[Type.captionStrong, { color: t.primary }]}>
                  {STAGES[app.stage].emoji} {STAGES[app.stage].label}
                </Text>
              ) : (
                <>
                  <Ionicons name="document-text-outline" size={15} color={t.textSecondary} />
                  <Text style={[Type.captionStrong, { color: t.textSecondary }]}>신청 기록</Text>
                </>
              )}
            </Pressable>
            </View>
            <MyEligibility notice={notice} />
          </View>
        </View>

        {/* 1: 구역 탭 (위에 붙음) */}
        <AnchorTabBar tabs={SECTIONS} active={active} onPress={jump} />

        <View {...sectionProps('cond')}>
          <ConditionSection notice={notice} />
        </View>
        <Divider />
        <View {...sectionProps('list')}>
          <ListingsSection
            notice={notice}
            compare={compare}
            onToggleCompare={toggleCompare}
            onClearCompare={() => setCompare([])}
          />
        </View>
        <Divider />
        <View {...sectionProps('sched')}>
          <ScheduleSection notice={notice} onApply={open} />
        </View>
        <Divider />
        <View {...sectionProps('info')}>
          <InfoSection notice={notice} onOpen={open} />
        </View>
      </ScrollView>

      {compare.length ? (
        <View style={[styles.compareBar, { bottom: 84 + insets.bottom, backgroundColor: t.text }]}>
          <Pressable onPress={() => setCompare([])} hitSlop={8} accessibilityLabel="비교 목록 비우기">
            <Ionicons name="close" size={18} color={t.background} />
          </Pressable>
          <Pressable
            style={styles.compareGo}
            onPress={() =>
              router.push({
                pathname: '/compare/[noticeId]',
                params: { noticeId: notice.id, items: compare.join(',') },
              })
            }
            accessibilityRole="button">
            <Text style={[Type.bodyStrong, { color: t.background }]}>
              선택한 매물 비교하기 ({compare.length}/{MAX_COMPARE})
            </Text>
            <Ionicons name="chevron-forward" size={16} color={t.background} />
          </Pressable>
        </View>
      ) : null}

      <ChoiceSheet<Stage | 'none'>
        visible={stageSheet}
        title="내 신청 기록"
        value={app?.stage ?? 'none'}
        options={[
          ...(Object.keys(STAGES) as Stage[]).map((k) => ({ value: k, label: `${STAGES[k].emoji} ${STAGES[k].label}` })),
          ...(app ? [{ value: 'none' as const, label: '기록 지우기' }] : []),
        ]}
        onSelect={(v) => {
          setApplication(notice, v === 'none' ? null : v);
          toast.show(v === 'none' ? '신청 기록을 지웠어요' : `'${STAGES[v].label}'로 기록했어요 · 관심 탭 > 내 신청 기록`);
        }}
        onClose={() => setStageSheet(false)}
      />

      <BottomCTA>
        <PrimaryButton
          label={profile ? '내 진단 보기' : '자격진단'}
          variant="gray"
          onPress={() => router.push('/check')}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label={status === 'open' ? '신청하러 가기' : '공고 원문 보기'}
          onPress={open}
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

  if (!profile) return null; // 진단 전에는 표시하지 않음 (진단 안내는 아래 '자격진단' 버튼)
  let icon: 'checkmark-circle' | 'alert-circle' | 'close-circle' | 'help-circle' = 'help-circle';
  let color: string = t.textSecondary;
  let title = '';
  let sub: string | null = null;
  if (!r) {
    title = `${withTopic(notice.type)} 아직 자격진단을 지원하지 않아요`;
    sub = '신청자격은 공고 원문에서 확인하세요';
  } else if (r?.verdict === 'eligible') {
    icon = 'checkmark-circle';
    color = t.open;
    title = `내 조건으로 신청할 수 있어요${r.track ? ` · ${r.track}` : ''}`;
    sub = null;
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
    <Pressable onPress={() => router.push('/check')} style={styles.mine} accessibilityRole="button">
      <Ionicons name={icon} size={15} color={color} />
      <Text style={[Type.captionStrong, { color, flexShrink: 1 }]} numberOfLines={1}>
        {title}
        {sub ? <Text style={[Type.caption, { color: t.textSecondary }]}> · {sub}</Text> : null}
      </Text>
    </Pressable>
  );
}

function H({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.h}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[Type.heading, { color: t.text }]}>{title}</Text>
        {sub ? <Text style={[Type.caption, { color: t.textSecondary }]}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

function ConditionSection({ notice }: { notice: Notice }) {
  const t = useTheme();
  const [showIncome, setShowIncome] = useState(false);
  return (
    <View style={{ paddingBottom: Spacing.xl }}>
      <H title={`${notice.type} 신청 조건`} sub={`${CRITERIA.label} 요약이에요. 공고마다 다를 수 있어요`} />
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
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.termsScroll}
          contentContainerStyle={styles.terms}>
          <Text style={[Type.caption, { color: t.textTertiary }]}>용어 풀이</Text>
          {['도시근로자 월평균소득', '무주택세대구성원', '총자산', '우선공급'].map((term) => (
            <TermInfo key={term} term={term} chip />
          ))}
        </ScrollView>
        <Pressable onPress={() => setShowIncome(!showIncome)} style={styles.more} accessibilityRole="button">
          <Text style={[Type.captionStrong, { color: t.textSecondary }]}>가구원수별 소득 기준표</Text>
          <Ionicons name={showIncome ? 'chevron-up' : 'chevron-down'} size={14} color={t.textSecondary} />
        </Pressable>
        {showIncome ? (
          <>
            <Table
              head={['가구원', '50%', '70%', '100%']}
              rows={incomeTable().map((r) => [`${r.size}인`, ...r.values.map((v) => v.toLocaleString())])}
            />
            <Text style={[Type.caption, { color: t.textTertiary, marginTop: 6 }]}>
              도시근로자 월평균소득(만원) · {CRITERIA.label}. 해당 공고문의 기준표가 우선이에요.
            </Text>
          </>
        ) : null}
      </View>
    </View>
  );
}

const PREVIEW = 5;

function ListingsSection({
  notice,
  compare,
  onToggleCompare,
  onClearCompare,
}: {
  notice: Notice;
  compare: string[];
  onToggleCompare: (key: string) => void;
  onClearCompare: () => void;
}) {
  const t = useTheme();
  const { place } = useMy();
  const complexes = useMemo(() => notice.complexes ?? [], [notice.complexes]);
  const [sort, setSort] = useState<SortKey | 'near'>('area');
  const [district, setDistrict] = useState('전체');
  const [sheet, setSheet] = useState<'sort' | 'district' | null>(null);
  const [expanded, setExpanded] = useState(false);
  // [비교]를 누르면 매물마다 선택 칸이 나타남 (평소에는 목록을 깔끔하게)
  const [comparing, setComparing] = useState(false);

  const districts = useMemo(() => ['전체', ...new Set(complexes.map((c) => c.district))], [complexes]);
  const minutes = useMemo(() => {
    if (!place) return null;
    const m: Record<string, number> = {};
    for (const c of complexes)
      if (c.latitude !== undefined && c.longitude !== undefined)
        m[c.id] = estimateMinutes(distanceKm(place, { latitude: c.latitude, longitude: c.longitude }));
    return m;
  }, [place, complexes]);
  const sortFn =
    sort === 'near'
      ? (a: Listing, b: Listing) => (minutes?.[a.complex.id] ?? 999) - (minutes?.[b.complex.id] ?? 999)
      : SORTS[sort].fn;
  const listings = listingsOf(complexes)
    .filter((l) => district === '전체' || l.complex.district === district)
    .sort(sortFn);
  const supply = complexes.reduce((a, c) => a + c.units.reduce((b, u) => b + u.supplyUnits, 0), 0);

  if (!complexes.length) {
    return (
      <View style={{ paddingBottom: Spacing.xl }}>
        <H title="이번 공고 매물" />
        <Text style={[Type.body, styles.pad, { color: t.textSecondary }]}>
          {notice.type === '전세임대'
            ? '전세임대는 정해진 매물 없이, 본인이 찾은 집을 공급기관이 전세계약해 주는 방식이에요.'
            : '단지·주택형·임대료는 공고 원문에서 확인할 수 있어요.'}
        </Text>
        {notice.type !== '전세임대' ? (
          <Pressable
            onPress={() => WebBrowser.openBrowserAsync(notice.url)}
            style={[styles.inlineBtn, { borderColor: t.border, marginLeft: Spacing.page }]}
            accessibilityRole="link">
            <Text style={[Type.captionStrong, { color: t.text }]}>공고 원문에서 매물 보기</Text>
            <Ionicons name="open-outline" size={14} color={t.text} />
          </Pressable>
        ) : null}
      </View>
    );
  }

  const shown = expanded ? listings : listings.slice(0, PREVIEW);
  return (
    <View style={{ paddingBottom: Spacing.xl }}>
      <H
        title={`이번 공고 매물 ${listings.length}`}
        sub={
          comparing
            ? `비교할 매물을 최대 ${MAX_COMPARE}개 골라주세요`
            : `${complexes.length}곳 · 총 ${supply.toLocaleString()}세대 모집`
        }
        right={
          <Pressable
            onPress={() => {
              if (comparing) onClearCompare();
              setComparing(!comparing);
            }}
            style={[
              styles.compareToggle,
              comparing ? { backgroundColor: t.fill } : { borderColor: t.primary, borderWidth: 1 },
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: comparing }}>
            {comparing ? null : <Ionicons name="git-compare-outline" size={14} color={t.primary} />}
            <Text style={[Type.captionStrong, { color: comparing ? t.textSecondary : t.primary }]}>
              {comparing ? '비교 취소' : '비교하기'}
            </Text>
          </Pressable>
        }
      />
      <View style={[styles.pad, styles.chips]}>
        <Chip
          label={sort === 'near' ? '가까운 순' : SORTS[sort].label}
          icon="swap-vertical"
          selected
          onPress={() => setSheet('sort')}
        />
        {districts.length > 2 ? (
          <Chip
            label={district === '전체' ? '지역' : district}
            icon="location-outline"
            selected={district !== '전체'}
            onPress={() => setSheet('district')}
          />
        ) : null}
        <Chip
          label={place ? `🚇 ${place.name}까지` : '출퇴근 시간'}
          icon={place ? undefined : 'train-outline'}
          selected={false}
          onPress={() => router.push('/place')}
        />
      </View>

      {shown.map((l) => (
        <ListingRow
          key={listingKey(l)}
          notice={notice}
          listing={l}
          minutes={minutes?.[l.complex.id]}
          compared={compare.includes(listingKey(l))}
          onToggleCompare={comparing ? () => onToggleCompare(listingKey(l)) : undefined}
        />
      ))}
      {listings.length > PREVIEW ? (
        <Pressable onPress={() => setExpanded(!expanded)} style={[styles.all, { backgroundColor: t.fill }]}>
          <Text style={[Type.bodyStrong, { color: t.textSecondary }]}>
            {expanded ? '접기' : `전체 ${listings.length}개 보기`}
          </Text>
        </Pressable>
      ) : null}

      {/* 지도 */}
      <View style={styles.mapHead}>
        <Text style={[Type.subheading, { color: t.text, fontFamily: Font.bold }]}>지도에서 매물 보기</Text>
        <Text style={[Type.caption, { color: t.textSecondary }]}>목록의 📍번호가 지도 위 번호와 같아요</Text>
      </View>
      <View style={[styles.mapBox, { borderColor: t.border }]}>
        <ListingMap noticeId={notice.id} complexes={complexes} />
        <Pressable
          onPress={() => router.push({ pathname: '/listing-map/[id]', params: { id: notice.id } })}
          style={[styles.mapBtn, { backgroundColor: t.text }]}
          accessibilityRole="button">
          <Text style={[Type.captionStrong, { color: t.background }]}>지도 크게 보기</Text>
        </Pressable>
      </View>
      <View style={[styles.tip, { backgroundColor: t.upcomingSoft }]}>
        <Text style={[Type.captionStrong, { color: t.text }]}>💡 신청 전에 알아두세요</Text>
        <Text style={[Type.caption, { color: t.textSecondary }]}>
          한 공고에서는 보통 한 곳(한 주택형)만 신청할 수 있어요. 공급 세대가 많은 곳이 상대적으로 기회가 많을 수
          있지만, 정확한 신청 가능 개수와 경쟁률은 공고 원문에서 확인하세요.
        </Text>
        <Pressable onPress={() => router.push('/calc')} style={styles.tipLink} accessibilityRole="link">
          <Text style={[Type.captionStrong, { color: t.primary }]}>보증금 올리면 월세가 얼마나 줄까? 계산해 보기</Text>
          <Ionicons name="chevron-forward" size={13} color={t.primary} />
        </Pressable>
      </View>

      <ChoiceSheet
        visible={sheet === 'sort'}
        title="정렬"
        value={sort}
        options={[
          ...(Object.keys(SORTS) as SortKey[]).map((k) => ({ value: k as SortKey | 'near', label: SORTS[k].label })),
          ...(place ? [{ value: 'near' as const, label: `가까운 순 (${place.name} 기준)` }] : []),
        ]}
        onSelect={setSort}
        onClose={() => setSheet(null)}
      />
      <ChoiceSheet
        visible={sheet === 'district'}
        title="지역"
        value={district}
        options={districts.map((d) => ({ value: d, label: d }))}
        onSelect={setDistrict}
        onClose={() => setSheet(null)}
      />
    </View>
  );
}

function ScheduleSection({ notice, onApply }: { notice: Notice; onApply: () => void }) {
  const t = useTheme();
  const toast = useToast();
  const { hasAlarm, toggleAlarm, docsDone } = useMy();
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const events = noticeSchedule(notice);
  const docs = documentsFor(notice);
  const docsReady = docs.filter((d) => docsDone(notice.id).includes(d.id)).length;
  const docsButton = (
    <Pressable
      onPress={() => router.push({ pathname: '/docs/[noticeId]', params: { noticeId: notice.id } })}
      style={[styles.inlineBtn, { borderColor: t.border }]}
      accessibilityRole="button">
      <Ionicons name="checkbox-outline" size={14} color={t.text} />
      <Text style={[Type.captionStrong, { color: t.text }]}>서류 체크하기</Text>
      <Text style={[Type.captionStrong, { color: docsReady === docs.length ? t.open : t.primary }]}>
        {docsReady}/{docs.length}
      </Text>
      <Ionicons name="chevron-forward" size={14} color={t.text} />
    </Pressable>
  );
  // 지금 진행 중인(또는 다음에 올) 일정 하나를 강조
  const currentKey =
    status === 'open' ? 'applyEnd' : events.find((e) => daysUntil(e.end ?? e.date) >= 0)?.key;

  return (
    <View style={{ paddingBottom: Spacing.xl }}>
      <H title="공고 일정" sub="🔔 당일 오전 9시 알림 · 📅 내 캘린더에 추가" />
      <View style={styles.pad}>
        {events.map((e, i) => {
          const done = daysUntil(e.end ?? e.date) < 0;
          const current = e.key === currentKey;
          const color = current ? t.primary : done ? t.textSecondary : t.border;
          const alarm = hasAlarm(notice.id, e.key);
          const left = daysUntil(e.date);
          return (
            <View key={e.key} style={styles.step}>
              <View style={styles.rail}>
                <View style={[styles.node, { backgroundColor: current || done ? color : t.fill }]}>
                  {current || done ? <Ionicons name="checkmark" size={12} color={t.background} /> : null}
                </View>
                {i < events.length - 1 ? (
                  <View style={[styles.line, { backgroundColor: done ? t.textSecondary : t.border }]} />
                ) : null}
              </View>
              <View style={styles.stepBody}>
                <Text style={[Type.bodyStrong, { color: current ? t.primary : done ? t.text : t.textSecondary }]}>
                  {e.label}
                  {!done && left > 0 ? (
                    <Text style={[Type.captionStrong, { color: current ? t.primary : t.textTertiary }]}>
                      {'  '}D-{left}
                    </Text>
                  ) : null}
                  {left === 0 ? <Text style={[Type.captionStrong, { color: t.danger }]}>{'  '}오늘</Text> : null}
                </Text>
                <Text style={[Type.caption, { color: done || current ? t.textSecondary : t.textTertiary }]}>
                  {formatDate(e.date)}
                  {e.end ? ` ~ ${formatDate(e.end)}` : ''}
                </Text>
                {e.remindable && isUpcoming(e) ? (
                  <View style={styles.evBtns}>
                    <Pressable
                      onPress={async () => toast.show(await toggleAlarm(notice, e))}
                      style={[
                        styles.evBtn,
                        { borderColor: alarm ? t.primary : t.border, backgroundColor: alarm ? t.primarySoft : t.card },
                      ]}
                      accessibilityRole="switch"
                      accessibilityState={{ checked: alarm }}
                      accessibilityLabel={`${e.label} 알림`}>
                      <Ionicons
                        name={alarm ? 'notifications' : 'notifications-outline'}
                        size={13}
                        color={alarm ? t.primary : t.textSecondary}
                      />
                      <Text style={[Type.tiny, { color: alarm ? t.primary : t.textSecondary }]}>
                        {alarm ? '알림 켜짐' : '알림'}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={async () => {
                        const r = await addToCalendar(notice, e);
                        if (r === 'saved') toast.show('캘린더에 추가했어요');
                        else if (r === 'failed') toast.show('캘린더를 열 수 없어요');
                      }}
                      style={[styles.evBtn, { borderColor: t.border }]}
                      accessibilityRole="button"
                      accessibilityLabel={`${e.label} 캘린더에 추가`}>
                      <Ionicons name="calendar-outline" size={13} color={t.textSecondary} />
                      <Text style={[Type.tiny, { color: t.textSecondary }]}>캘린더</Text>
                    </Pressable>
                  </View>
                ) : null}
                {e.key === 'docs' ? docsButton : null}
                {current && e.key === 'applyEnd' ? (
                  <Pressable
                    onPress={onApply}
                    style={[styles.inlineBtn, { borderColor: t.border }]}
                    accessibilityRole="button">
                    <Text style={[Type.captionStrong, { color: t.text }]}>청약센터에서 신청하기</Text>
                    <Ionicons name="chevron-forward" size={14} color={t.text} />
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })}
        {events.some((e) => e.key === 'docs') ? null : <View style={{ marginBottom: Spacing.md }}>{docsButton}</View>}
        {isSampleNotice(notice) ? (
          <Text style={[Type.caption, { color: t.textTertiary }]}>서류 제출·계약 일정은 샘플이에요.</Text>
        ) : null}
      </View>
    </View>
  );
}

function InfoSection({ notice, onOpen }: { notice: Notice; onOpen: () => void }) {
  const t = useTheme();
  const rows: [string, string, (() => void)?][] = [
    ['공급기관', notice.provider],
    ['청약센터', notice.url.replace(/^https?:\/\//, '').split('/')[0], onOpen],
    ['공고문', '원문에서 보기', onOpen],
    ['문의', '공고문에 적힌 문의처를 확인하세요'],
  ];
  return (
    <View style={{ paddingBottom: Spacing.lg }}>
      <H title="공고 정보" />
      {rows.map(([k, v, action]) => (
        <View key={k} style={styles.infoRow}>
          <Text style={[Type.body, { color: t.textTertiary, width: 72 }]}>{k}</Text>
          {action ? (
            <Pressable onPress={action} style={[styles.infoBtn, { backgroundColor: t.fill }]} accessibilityRole="link">
              <Text style={[Type.captionStrong, { color: t.text }]} numberOfLines={1}>
                {v}
              </Text>
              <Ionicons name="open-outline" size={13} color={t.textSecondary} />
            </Pressable>
          ) : (
            <Text style={[Type.body, { color: t.text, flex: 1 }]}>{v}</Text>
          )}
        </View>
      ))}
      <View style={[styles.disclaimer, { backgroundColor: t.subtle }]}>
        <Text style={[Type.caption, { color: t.textTertiary }]}>
          · 세부 신청자격과 선정기준은 공고 원문이 우선이에요.
        </Text>
        <Text style={[Type.caption, { color: t.textTertiary }]}>
          · 이 앱은 입주자를 선정하는 기관이 아니며, 당첨 여부에 대해 책임지지 않아요.
        </Text>
        {isSampleNotice(notice) ? (
          <Text style={[Type.caption, { color: t.textTertiary }]}>· 이 공고와 매물·금액은 화면 확인용 샘플이에요.</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: Spacing.page },
  head: { gap: 7, paddingHorizontal: Spacing.page, paddingTop: 0, paddingBottom: Spacing.md },
  headTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dates: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  compareToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 30,
    borderRadius: Radius.pill,
  },
  hero: {
    aspectRatio: 16 / 9,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.xs,
  },
  headBtns: { flexDirection: 'row', gap: 6, marginTop: 2 },
  termsScroll: { marginHorizontal: -Spacing.page, marginTop: Spacing.md },
  terms: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.page },
  tipLink: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingTop: 4 },
  evBtns: { flexDirection: 'row', gap: 6, marginTop: 6 },
  evBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 9,
    height: 28,
  },
  save: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    height: 32,
  },
  mine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  h: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  more: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 10 },
  chips: { flexDirection: 'row', gap: 6, paddingBottom: Spacing.xs },
  all: {
    marginHorizontal: Spacing.page,
    marginTop: Spacing.md,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapHead: { paddingHorizontal: Spacing.page, paddingTop: Spacing.xl, paddingBottom: Spacing.sm },
  mapBox: {
    height: 190,
    marginHorizontal: Spacing.page,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  mapBtn: { marginBottom: 12, paddingHorizontal: 16, height: 34, borderRadius: Radius.pill, justifyContent: 'center' },
  compareBar: {
    position: 'absolute',
    left: Spacing.page,
    right: Spacing.page,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    height: 48,
    borderRadius: Radius.pill,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  compareGo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: '100%' },
  tip: { marginHorizontal: Spacing.page, marginTop: Spacing.md, padding: Spacing.md, borderRadius: Radius.md, gap: 4 },
  step: { flexDirection: 'row', gap: Spacing.md },
  rail: { width: 20, alignItems: 'center' },
  node: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, marginVertical: 2 },
  stepBody: { flex: 1, gap: 2, paddingBottom: Spacing.lg },
  inlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    height: 34,
    marginTop: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.page,
    paddingVertical: 8,
  },
  infoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: Radius.sm,
  },
  disclaimer: {
    marginHorizontal: Spacing.page,
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radius.md,
    gap: 4,
  },
});
