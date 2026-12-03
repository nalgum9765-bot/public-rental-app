import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import { Mascot } from '@/components/mascot';
import { NoticeCard } from '@/components/notice-card';
import { Divider, PrimaryButton, Segmented, SectionTitle } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useRegion } from '@/context/region';
import { useToast } from '@/context/toast';
import { useTheme } from '@/hooks/use-theme';
import { noticeStatus } from '@/lib/date';
import {
  baseIncome,
  CRITERIA,
  checkEligibility,
  incomeRatio,
  type EligibilityResult,
  type MaritalStatus,
  type Profile,
  type Verdict,
} from '@/lib/eligibility';

const MARITAL: { value: MaritalStatus; label: string }[] = [
  { value: 'single', label: '미혼' },
  { value: 'newlywed', label: '신혼 7년 이내' },
  { value: 'married', label: '기혼' },
];

const VERDICT_LABEL: Record<Verdict, string> = {
  eligible: '신청 가능',
  maybe: '추가 확인 필요',
  ineligible: '해당 없음',
};

type Form = {
  age: string;
  householdSize: number;
  monthlyIncome: string;
  totalAssets: string;
  carValue: string;
  homeless: boolean;
  marital: MaritalStatus;
  isStudent: boolean;
  isRecipient: boolean;
};

const DEFAULT_FORM: Form = {
  age: '29',
  householdSize: 1,
  monthlyIncome: '280',
  totalAssets: '5000',
  carValue: '0',
  homeless: true,
  marital: 'single',
  isStudent: false,
  isRecipient: false,
};

function toForm(p: Profile): Form {
  return {
    ...p,
    age: String(p.age),
    monthlyIncome: String(p.monthlyIncome),
    totalAssets: String(p.totalAssets),
    carValue: String(p.carValue),
  };
}

export default function CheckScreen() {
  const { loaded, profile } = useProfile();
  // 저장된 진단 정보를 불러온 뒤 폼을 그림 (불러온 값으로 초기화)
  if (!loaded) return null;
  return <CheckForm initial={profile} />;
}

function CheckForm({ initial }: { initial: Profile | null }) {
  const t = useTheme();
  const toast = useToast();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const resultsY = useRef(0);
  const { saveProfile, clearProfile } = useProfile();
  const [form, setForm] = useState<Form>(initial ? toForm(initial) : DEFAULT_FORM);
  const [results, setResults] = useState<EligibilityResult[] | null>(initial ? checkEligibility(initial) : null);
  const { notices } = useNotices();
  const insets = useSafeAreaInsets();

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setResults(null);
  };

  const profile: Profile = {
    age: Number(form.age) || 0,
    householdSize: form.householdSize,
    monthlyIncome: Number(form.monthlyIncome) || 0,
    totalAssets: Number(form.totalAssets) || 0,
    carValue: Number(form.carValue) || 0,
    homeless: form.homeless,
    marital: form.marital,
    isStudent: form.isStudent,
    isRecipient: form.isRecipient,
  };

  const { region } = useRegion();
  const matching = useMemo(() => {
    if (!results) return [];
    const ok = new Set(results.filter((r) => r.verdict !== 'ineligible').map((r) => r.type));
    // 홈과 같은 기준: 선택한 지역 + 마감 안 된 공고
    return notices.filter(
      (n) => ok.has(n.type) && noticeStatus(n) !== 'closed' && (!region || n.region === region),
    );
  }, [results, notices, region]);

  const okCount = results?.filter((r) => r.verdict === 'eligible').length ?? 0;
  const maybeCount = results?.filter((r) => r.verdict === 'maybe').length ?? 0;

  return (
    <ScrollView
      ref={scrollRef}
      style={{ backgroundColor: t.background }}
      contentContainerStyle={{ paddingTop: Spacing.md, paddingBottom: 32 + insets.bottom }}
      keyboardShouldPersistTaps="handled">
      <View style={styles.intro}>
        <Text style={[Type.caption, { color: t.textTertiary }]}>입력한 정보는 이 기기에만 저장돼요</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.twoCol}>
          <Field label="나이 (만)" style={{ flex: 1 }}>
            <NumberInput value={form.age} onChange={(v) => set('age', v)} suffix="세" />
          </Field>
          <Field label="가구원 수" style={{ flex: 1 }}>
            <View style={[styles.stepper, { backgroundColor: t.fill }]}>
              <StepButton icon="remove" onPress={() => set('householdSize', Math.max(1, form.householdSize - 1))} />
              <Text style={[Type.subheading, { color: t.text }]}>{form.householdSize}인</Text>
              <StepButton icon="add" onPress={() => set('householdSize', Math.min(6, form.householdSize + 1))} />
            </View>
          </Field>
        </View>
        <Field label="혼인 상태">
          <Segmented options={MARITAL} value={form.marital} onChange={(v) => set('marital', v)} />
        </Field>
        <Field label="가구 월평균 소득">
          <NumberInput value={form.monthlyIncome} onChange={(v) => set('monthlyIncome', v)} suffix="만원" />
          <Text style={[Type.caption, { color: t.primary }]}>
            {form.householdSize}인 가구 기준소득의{' '}
            <Text style={{ fontFamily: Font.bold }}>약 {incomeRatio(profile)}%</Text>예요 (100% ≈{' '}
            {baseIncome(form.householdSize)}만원)
          </Text>
        </Field>
        <View style={styles.twoCol}>
          <Field label="총자산 (부채 제외)" style={{ flex: 1 }}>
            <NumberInput value={form.totalAssets} onChange={(v) => set('totalAssets', v)} suffix="만원" />
          </Field>
          <Field label="자동차가액" style={{ flex: 1 }}>
            <NumberInput value={form.carValue} onChange={(v) => set('carValue', v)} suffix="만원" />
          </Field>
        </View>
      </View>

      <View style={[styles.toggles, { borderColor: t.border }]}>
        <Toggle
          label="무주택 세대구성원이에요"
          desc="주민등록등본에 함께 오른 가족 모두 집이 없어요"
          value={form.homeless}
          onChange={(v) => set('homeless', v)}
        />
        <Toggle
          label="대학생이에요"
          desc="재학 중이거나 입학·복학 예정이에요"
          value={form.isStudent}
          onChange={(v) => set('isStudent', v)}
        />
        <Toggle
          label="생계·의료급여 수급자예요"
          desc="기초생활보장 생계급여 또는 의료급여를 받아요"
          value={form.isRecipient}
          onChange={(v) => set('isRecipient', v)}
          last
        />
      </View>

      <View style={{ paddingHorizontal: Spacing.page - 4, paddingVertical: Spacing.md }}>
        <PrimaryButton
          label={results ? '다시 진단하기' : '진단하기'}
          onPress={() => {
            setResults(checkEligibility(profile));
            saveProfile(profile);
            setTimeout(() => scrollRef.current?.scrollTo({ y: resultsY.current, animated: true }), 100);
          }}
        />
      </View>

      {results ? (
        <View onLayout={(e) => (resultsY.current = e.nativeEvent.layout.y)}>
          <Divider />
          <View style={styles.resultHead}>
            <Mascot pose={okCount ? 'starry' : 'question'} width={120} style={{ marginLeft: -8 }} />
            <Text style={[Type.title, { color: t.text }]}>
              {okCount ? (
                <>
                  <Text style={{ color: t.primary }}>{okCount}개 유형</Text>에{'\n'}신청할 수 있어요
                </>
              ) : (
                '지금 조건으로는\n신청이 어려워요'
              )}
            </Text>
            {maybeCount ? (
              <Text style={[Type.body, { color: t.textTertiary }]}>
                {maybeCount}개 유형은 추가 자격 확인이 필요해요
              </Text>
            ) : null}
            {okCount || maybeCount ? (
              <PrimaryButton
                label={matching.length ? `${region ?? '전국'} 나에게 맞는 공고 ${matching.length}건 보기` : '홈으로 가기'}
                onPress={() => router.navigate({ pathname: '/', params: { filter: 'mine' } })}
                style={{ marginTop: Spacing.md }}
              />
            ) : (
              <PrimaryButton
                label="홈으로 가기"
                variant="gray"
                onPress={() => router.navigate('/')}
                style={{ marginTop: Spacing.md }}
              />
            )}
          </View>

          {results.map((r, i) => {
            const firstBad = r.verdict === 'ineligible' && (i === 0 || results[i - 1].verdict !== 'ineligible');
            const fg = r.verdict === 'eligible' ? t.primary : r.verdict === 'maybe' ? t.upcoming : t.textTertiary;
            return (
              <View key={r.type}>
                {firstBad ? (
                  <Text style={[Type.heading, styles.groupTitle, { color: t.text }]}>이런 유형은 이래서 어려워요</Text>
                ) : i > 0 ? (
                  <View style={[styles.hair, { backgroundColor: t.border }]} />
                ) : null}
                <View style={styles.result}>
                  <View style={styles.resultTop}>
                    <Text style={[Type.subheading, { color: t.text }]}>
                      {r.type}
                      {r.track ? <Text style={[Type.body, { color: t.textTertiary }]}> · {r.track}</Text> : null}
                    </Text>
                    <Text style={[Type.bodyStrong, { color: fg }]}>{VERDICT_LABEL[r.verdict]}</Text>
                  </View>
                  {r.reasons.map((reason) => {
                    const ok = reason.startsWith('✓');
                    const bad = reason.startsWith('✗');
                    return (
                      <View key={reason} style={styles.reasonRow}>
                        <Ionicons
                          name={ok ? 'checkmark' : bad ? 'close' : 'information-circle-outline'}
                          size={15}
                          color={ok ? t.open : bad ? t.danger : t.upcoming}
                        />
                        <Text style={[Type.caption, { color: t.textTertiary, flex: 1 }]}>
                          {reason.replace(/^[✓✗·]\s*/, '')}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}

          <View style={styles.disclaimer}>
            <Text style={[Type.caption, { color: t.textTertiary }]}>
              간이 진단이에요. 기준값은 {CRITERIA.label}(도시근로자 월평균소득·기준 중위소득·자산 기준)이고, 실제 자격은
              공고문과 LH·SH 청약센터에서 꼭 확인하세요. 전세임대·장기전세는 아직 진단하지 않아요.
            </Text>
            <Pressable
              hitSlop={8}
              onPress={() => {
                clearProfile();
                setForm(DEFAULT_FORM);
                setResults(null);
                toast.show('저장된 진단 정보를 지웠어요');
              }}>
              <Text style={[Type.captionStrong, { color: t.textTertiary, textDecorationLine: 'underline' }]}>
                저장된 진단 정보 지우기
              </Text>
            </Pressable>
          </View>

          {matching.length > 0 ? (
            <>
              <Divider />
              <SectionTitle>{`${region ?? '전국'} 나에게 맞는 공고 ${matching.length}건`}</SectionTitle>
              {matching.map((n) => (
                <NoticeCard key={n.id} notice={n} />
              ))}
            </>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

function Field({
  label,
  hint,
  children,
  style,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  style?: object;
}) {
  const t = useTheme();
  return (
    <View style={[styles.field, style]}>
      <Text style={[Type.captionStrong, { color: t.textSecondary }]}>{label}</Text>
      {children}
      {hint ? <Text style={[Type.caption, { color: t.textTertiary }]}>{hint}</Text> : null}
    </View>
  );
}

function NumberInput({ value, onChange, suffix }: { value: string; onChange: (v: string) => void; suffix: string }) {
  const t = useTheme();
  return (
    <View style={[styles.inputWrap, { backgroundColor: t.fill }]}>
      <TextInput
        value={value}
        onChangeText={(v) => onChange(v.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        style={[Type.subheading, styles.input, { color: t.text }]}
      />
      <Text style={[Type.body, { color: t.textTertiary }]}>{suffix}</Text>
    </View>
  );
}

function StepButton({ icon, onPress }: { icon: 'add' | 'remove'; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityLabel={icon === 'add' ? '가구원 늘리기' : '가구원 줄이기'}
      style={({ pressed }) => [styles.stepBtn, { backgroundColor: t.card, opacity: pressed ? 0.7 : 1 }]}>
      <Ionicons name={icon} size={18} color={t.text} />
    </Pressable>
  );
}

function Toggle({
  label,
  desc,
  value,
  onChange,
  last,
}: {
  label: string;
  desc?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}) {
  const t = useTheme();
  return (
    <View
      style={[styles.toggle, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border }]}>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[Type.subheading, { color: t.text }]}>{label}</Text>
        {desc ? <Text style={[Type.caption, { color: t.textTertiary }]}>{desc}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: t.text, false: t.border }}
        thumbColor="#FFFFFF"
        // 웹: 켜졌을 때 손잡이 기본색(초록)을 흰색으로
        {...({ activeThumbColor: '#FFFFFF' } as object)}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 2, paddingHorizontal: Spacing.page, paddingBottom: Spacing.lg },
  section: { gap: Spacing.md, paddingHorizontal: Spacing.page, paddingBottom: Spacing.md },
  toggles: {
    marginHorizontal: Spacing.page,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 2,
  },
  twoCol: { flexDirection: 'row', gap: Spacing.md },
  field: { gap: 5 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    height: 44,
  },
  input: { flex: 1, minWidth: 0, height: '100%' }, // minWidth 0: 단위(만원)가 칸 밖으로 밀리지 않게
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.md,
    height: 44,
    paddingHorizontal: 6,
  },
  stepBtn: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  toggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 14,
  },
  resultHead: { gap: 6, paddingHorizontal: Spacing.page, paddingTop: Spacing.xxl, paddingBottom: Spacing.lg },
  groupTitle: { paddingHorizontal: Spacing.page, paddingTop: Spacing.xl },
  hair: { height: StyleSheet.hairlineWidth, marginHorizontal: Spacing.page },
  result: { gap: 5, paddingHorizontal: Spacing.page, paddingVertical: Spacing.lg },
  resultTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  reasonRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  disclaimer: { gap: Spacing.md, paddingHorizontal: Spacing.page, paddingTop: Spacing.sm, paddingBottom: Spacing.xxl },
});
