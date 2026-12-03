import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Segmented } from '@/components/ui';
import { TermInfo } from '@/components/term-info';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const num = (s: string) => Number(s.replace(/[^\d.]/g, '')) || 0;
const man = (v: number) => {
  const r = Math.round(v);
  return r >= 10000
    ? `${Math.floor(r / 10000)}억 ${r % 10000 ? `${(r % 10000).toLocaleString()}만` : ''}`.trim()
    : `${r.toLocaleString()}만`;
};
const QUICK = [500, 1000, 2000, 3000];

/**
 * 보증금↔월세 전환 계산기.
 * 보증금을 올리면: 월세 감소 = 올린 금액 × 전환이율 ÷ 12
 * 보증금을 내리면: 월세 증가 = 내린 금액 × 전환이율 ÷ 12
 */
export default function CalcScreen() {
  const params = useLocalSearchParams<{ deposit?: string; rent?: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [deposit, setDeposit] = useState(params.deposit ?? '5000');
  const [rent, setRent] = useState(params.rent ?? '20');
  const [dir, setDir] = useState<'up' | 'down'>('up');
  const [amount, setAmount] = useState('1000');
  const [rateUp, setRateUp] = useState('6');
  const [rateDown, setRateDown] = useState('2.5');

  const D = num(deposit);
  const R = num(rent);
  const A = Math.min(num(amount), dir === 'down' ? D : Infinity);
  const rate = num(dir === 'up' ? rateUp : rateDown);
  const monthly = (A * rate) / 100 / 12; // 만원
  const newDeposit = dir === 'up' ? D + A : D - A;
  const newRent = Math.max(0, dir === 'up' ? R - monthly : R + monthly);
  const overLimit = dir === 'up' && R > 0 && newRent < R * 0.4;

  const Field = ({
    label,
    value,
    onChange,
    unit,
    term,
  }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    unit: string;
    term?: string;
  }) => (
    <View style={styles.field}>
      <View style={styles.fieldLabel}>
        <Text style={[Type.captionStrong, { color: t.textSecondary }]}>{label}</Text>
        {term ? <TermInfo term={term} /> : null}
      </View>
      <View style={[styles.inputBox, { backgroundColor: t.fill }]}>
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType="decimal-pad"
          style={[styles.input, { color: t.text }]}
          accessibilityLabel={label}
          selectTextOnFocus
        />
        <Text style={[Type.body, { color: t.textTertiary }]}>{unit}</Text>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={{ backgroundColor: t.background }}
        contentContainerStyle={{ padding: Spacing.page, gap: Spacing.lg, paddingBottom: insets.bottom + Spacing.xxl }}
        keyboardShouldPersistTaps="handled">
        <View style={[styles.notice, { backgroundColor: t.fill }]}>
          <Text style={[Type.bodyStrong, { color: t.text }]}>먼저 공고문의 전환이율을 넣어 주세요</Text>
          <Text style={[Type.caption, { color: t.textSecondary }]}>
            아래 값은 예시예요. 공고문의 &apos;임대보증금 상호전환&apos; 항목에 적힌 비율과 한도로 바꿔 넣으세요. 실제
            금액은 천 원 단위 반올림 등으로 조금 다를 수 있어요.
          </Text>
        </View>
        <View style={{ gap: Spacing.sm }}>
          <View style={styles.fieldLabel}>
            <Text style={[Type.bodyStrong, { color: t.text }]}>전환이율 (연)</Text>
            <TermInfo term="상호전환" />
          </View>
          <View style={styles.two}>
            {Field({ label: '보증금 올릴 때', value: rateUp, onChange: setRateUp, unit: '%' })}
            {Field({ label: '보증금 내릴 때', value: rateDown, onChange: setRateDown, unit: '%' })}
          </View>
        </View>
        <Text style={[Type.caption, { color: t.textSecondary }]}>
          공고에 적힌 기본 보증금·월세를 넣고, 보증금을 얼마나 바꿀지 정해 보세요.
        </Text>
        <View style={styles.two}>
          {Field({ label: '기본 보증금', value: deposit, onChange: setDeposit, unit: '만원', term: '임대보증금' })}
          {Field({ label: '기본 월세', value: rent, onChange: setRent, unit: '만원', term: '월 임대료' })}
        </View>

        <Segmented
          options={[
            { value: 'up', label: '보증금 올리기 (월세↓)' },
            { value: 'down', label: '보증금 내리기 (월세↑)' },
          ]}
          value={dir}
          onChange={setDir}
        />
        {Field({ label: dir === 'up' ? '올릴 금액' : '내릴 금액', value: amount, onChange: setAmount, unit: '만원' })}
        <View style={styles.quick}>
          {QUICK.map((q) => (
            <Pressable
              key={q}
              onPress={() => setAmount(String(q))}
              style={[styles.quickBtn, { backgroundColor: num(amount) === q ? t.text : t.fill }]}>
              <Text style={[Type.captionStrong, { color: num(amount) === q ? t.background : t.textSecondary }]}>
                {man(q)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* 결과 */}
        <View style={[styles.result, { backgroundColor: t.subtle, borderColor: t.border, borderWidth: 1 }]}>
          <Text style={[Type.captionStrong, { color: t.primary }]}>바꾼 뒤</Text>
          <Text style={[styles.big, { color: t.text }]}>
            보증금 {man(newDeposit)}원 · 월세 {newRent.toFixed(1).replace(/\.0$/, '')}만원
          </Text>
          <Text style={[Type.bodyStrong, { color: dir === 'up' ? t.open : t.danger }]}>
            월 {dir === 'up' ? '−' : '+'}
            {monthly.toFixed(1).replace(/\.0$/, '')}만원 · 1년 {dir === 'up' ? '−' : '+'}
            {Math.round(monthly * 12).toLocaleString()}만원
          </Text>
          {overLimit ? (
            <Text style={[Type.caption, { color: t.upcoming }]}>
              ⚠ 월세를 많이 줄이는 전환은 공고에서 정한 한도를 넘을 수 있어요.
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  two: { flexDirection: 'row', gap: Spacing.sm },
  field: { flex: 1, gap: 6 },
  fieldLabel: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 46,
    gap: 4,
  },
  input: { flex: 1, fontFamily: Font.semibold, fontSize: 15, padding: 0, minWidth: 0 },
  quick: { flexDirection: 'row', gap: 6, marginTop: -Spacing.sm },
  quickBtn: { flex: 1, height: 32, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  result: { padding: Spacing.lg, borderRadius: Radius.lg, gap: 6 },
  notice: { padding: Spacing.md, borderRadius: Radius.md, gap: 4 },
  big: { fontFamily: Font.bold, fontSize: 19, lineHeight: 27, letterSpacing: -0.5 },
});
