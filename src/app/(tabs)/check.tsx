import { useMemo, useRef, useState } from 'react';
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

import { NoticeCard } from '@/components/notice-card';
import { Card, Chip, SectionTitle } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useNotices } from '@/context/notices';
import { useProfile } from '@/context/profile';
import { useToast } from '@/context/toast';
import { useTheme } from '@/hooks/use-theme';
import { getStatus } from '@/lib/date';
import {
  baseIncome,
  checkEligibility,
  incomeRatio,
  type EligibilityResult,
  type MaritalStatus,
  type Profile,
  type Verdict,
} from '@/lib/eligibility';

const MARITAL: { value: MaritalStatus; label: string }[] = [
  { value: 'single', label: '미혼' },
  { value: 'newlywed', label: '신혼(혼인 7년 이내)' },
  { value: 'married', label: '기혼(7년 초과)' },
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

  const matching = useMemo(() => {
    if (!results) return [];
    const ok = new Set(results.filter((r) => r.verdict !== 'ineligible').map((r) => r.type));
    return notices.filter((n) => ok.has(n.type) && getStatus(n.applyStart, n.applyEnd) !== 'closed');
  }, [results, notices]);

  const verdictColor = (v: Verdict) =>
    v === 'eligible' ? [t.openSoft, t.open] : v === 'maybe' ? [t.upcomingSoft, t.upcoming] : [t.closedSoft, t.closed];

  return (
    <ScrollView
      ref={scrollRef}
      style={{ backgroundColor: t.background }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Text style={[styles.lead, { color: t.textSecondary }]}>
        몇 가지 정보만 입력하면 지원 가능한 공공임대 유형을 알려드려요. 입력값은 기기 밖으로 전송되지 않아요.
      </Text>

      <Card style={styles.form}>
        <Field label="나이 (만)">
          <NumberInput value={form.age} onChange={(v) => set('age', v)} suffix="세" />
        </Field>

        <Field label="가구원 수" hint="본인 포함 세대구성원">
          <View style={styles.stepper}>
            <StepButton label="−" onPress={() => set('householdSize', Math.max(1, form.householdSize - 1))} />
            <Text style={[styles.stepValue, { color: t.text }]}>{form.householdSize}인</Text>
            <StepButton label="+" onPress={() => set('householdSize', Math.min(6, form.householdSize + 1))} />
          </View>
        </Field>

        <Field
          label="가구 월평균 소득"
          hint={`${form.householdSize}인 가구 기준소득 100% ≈ ${baseIncome(form.householdSize)}만원 · 현재 약 ${incomeRatio(profile)}%`}>
          <NumberInput value={form.monthlyIncome} onChange={(v) => set('monthlyIncome', v)} suffix="만원" />
        </Field>

        <Field label="총자산" hint="부동산·금융자산 등 합계 − 부채">
          <NumberInput value={form.totalAssets} onChange={(v) => set('totalAssets', v)} suffix="만원" />
        </Field>

        <Field label="자동차가액">
          <NumberInput value={form.carValue} onChange={(v) => set('carValue', v)} suffix="만원" />
        </Field>

        <Field label="혼인 상태">
          <View style={styles.wrapRow}>
            {MARITAL.map((m) => (
              <Chip
                key={m.value}
                label={m.label}
                selected={form.marital === m.value}
                onPress={() => set('marital', m.value)}
              />
            ))}
          </View>
        </Field>

        <Toggle label="무주택 세대구성원이에요" value={form.homeless} onChange={(v) => set('homeless', v)} />
        <Toggle label="대학생(재학·입학예정)이에요" value={form.isStudent} onChange={(v) => set('isStudent', v)} />
        <Toggle label="생계·의료급여 수급자예요" value={form.isRecipient} onChange={(v) => set('isRecipient', v)} />

        <Pressable
          style={({ pressed }) => [styles.submit, { backgroundColor: t.primary, opacity: pressed ? 0.85 : 1 }]}
          onPress={() => {
            setResults(checkEligibility(profile));
            saveProfile(profile);
            setTimeout(() => scrollRef.current?.scrollTo({ y: resultsY.current - 8, animated: true }), 100);
          }}>
          <Text style={styles.submitText}>진단하기</Text>
        </Pressable>
      </Card>

      {results ? (
        <View style={styles.results} onLayout={(e) => (resultsY.current = e.nativeEvent.layout.y)}>
          <SectionTitle>진단 결과</SectionTitle>
          {results.map((r) => {
            const [bg, fg] = verdictColor(r.verdict);
            return (
              <Card key={r.type} style={styles.resultCard}>
                <View style={styles.resultHead}>
                  <Text style={[styles.resultType, { color: t.text }]}>
                    {r.type}
                    {r.track ? <Text style={{ color: t.textSecondary, fontWeight: '500' }}> · {r.track}</Text> : null}
                  </Text>
                  <View style={[styles.verdict, { backgroundColor: bg }]}>
                    <Text style={[styles.verdictText, { color: fg }]}>{VERDICT_LABEL[r.verdict]}</Text>
                  </View>
                </View>
                {r.reasons.map((reason) => (
                  <Text key={reason} style={[styles.reason, { color: t.textSecondary }]}>
                    {reason}
                  </Text>
                ))}
              </Card>
            );
          })}

          <Text style={[styles.disclaimer, { color: t.textSecondary }]}>
            ※ 간이 진단이며 기준값은 예시 근사치입니다. 실제 자격은 공고문과 LH·SH 청약센터에서 반드시 확인하세요.
            {'\n'}※ 입력한 정보는 이 기기에만 저장되고, 모집공고 탭의 &apos;나에게 맞는 공고&apos; 필터에 쓰여요.
          </Text>
          <Pressable
            hitSlop={8}
            onPress={() => {
              clearProfile();
              setForm(DEFAULT_FORM);
              setResults(null);
              toast.show('저장된 진단 정보를 지웠어요');
            }}>
            <Text style={[styles.clear, { color: t.textSecondary }]}>저장된 진단 정보 지우기</Text>
          </Pressable>

          {matching.length > 0 ? (
            <View style={styles.results}>
              <SectionTitle>{`나에게 맞는 공고 ${matching.length}건`}</SectionTitle>
              {matching.map((n) => (
                <NoticeCard key={n.id} notice={n} />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: t.text }]}>{label}</Text>
      {children}
      {hint ? <Text style={[styles.hint, { color: t.textSecondary }]}>{hint}</Text> : null}
    </View>
  );
}

function NumberInput({ value, onChange, suffix }: { value: string; onChange: (v: string) => void; suffix: string }) {
  const t = useTheme();
  return (
    <View style={[styles.inputWrap, { borderColor: t.border, backgroundColor: t.background }]}>
      <TextInput
        value={value}
        onChangeText={(v) => onChange(v.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        style={[styles.input, { color: t.text }]}
      />
      <Text style={{ color: t.textSecondary }}>{suffix}</Text>
    </View>
  );
}

function StepButton({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.stepBtn, { borderColor: t.border }]} hitSlop={6}>
      <Text style={[styles.stepBtnText, { color: t.primary }]}>{label}</Text>
    </Pressable>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const t = useTheme();
  return (
    <View style={styles.toggle}>
      <Text style={[styles.label, { color: t.text }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: t.primary }} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: 48 },
  lead: { fontSize: 14, lineHeight: 20 },
  form: { gap: Spacing.lg },
  field: { gap: 6 },
  label: { fontSize: 15, fontWeight: '600' },
  hint: { fontSize: 12 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    height: 44,
  },
  input: { flex: 1, fontSize: 16, height: '100%' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  stepBtn: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontSize: 20, fontWeight: '700' },
  stepValue: { fontSize: 17, fontWeight: '700', minWidth: 36, textAlign: 'center' },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  toggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  submit: { height: 52, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  results: { gap: Spacing.md },
  resultCard: { gap: 4 },
  resultHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  resultType: { fontSize: 16, fontWeight: '800' },
  verdict: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  verdictText: { fontSize: 13, fontWeight: '800' },
  reason: { fontSize: 13, lineHeight: 19 },
  disclaimer: { fontSize: 12, lineHeight: 18 },
  clear: { fontSize: 13, textDecorationLine: 'underline' },
});
