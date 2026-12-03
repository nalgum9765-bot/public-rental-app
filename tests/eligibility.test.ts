/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  baseIncomeWon,
  checkEligibility,
  incomeRatio,
  medianIncomeWon,
  medianRatio,
  type Profile,
} from '../src/lib/eligibility';

const youth: Profile = {
  age: 29,
  householdSize: 1,
  monthlyIncome: 280,
  totalAssets: 5000,
  carValue: 0,
  homeless: true,
  marital: 'single',
  isStudent: false,
  isRecipient: false,
};
const find = (p: Profile, type: string) => checkEligibility(p).find((r) => r.type === type)!;

test('2026년 기준값: 도시근로자·중위소득', () => {
  assert.equal(baseIncomeWon(1), 3_813_363);
  assert.equal(baseIncomeWon(4), 8_802_202);
  assert.equal(baseIncomeWon(7), 9_906_263 + 579_278); // 7인 이상 1인당 가산
  assert.equal(medianIncomeWon(4), 6_494_738);
  assert.equal(medianIncomeWon(9), medianIncomeWon(7));
});

test('소득 비율은 도시근로자·중위소득 기준을 각각 쓴다', () => {
  assert.equal(incomeRatio(youth), 73); // 280만 / 381만
  assert.equal(medianRatio(youth), 109); // 280만 / 256만
});

test('29세 미혼 무주택 청년은 행복주택(청년)·통합공공임대 신청 가능', () => {
  const happy = find(youth, '행복주택');
  assert.equal(happy.verdict, 'eligible');
  assert.equal(happy.track, '청년');
  assert.equal(find(youth, '통합공공임대').verdict, 'eligible'); // 1인 중위소득 170% 이하
});

test('통합공공임대는 기준 중위소득으로 판정 (도시근로자 기준이면 통과했을 소득도 탈락)', () => {
  // 1인 월 450만: 도시근로자 118%(150%+20% 안), 중위소득 175%(170% 초과)
  const r = find({ ...youth, monthlyIncome: 450 }, '통합공공임대');
  assert.equal(r.verdict, 'ineligible');
  assert.ok(r.reasons.some((x) => x.includes('기준 중위소득')));
});

test('청년 자산 2억 5,100만 초과면 행복주택 청년 탈락', () => {
  assert.equal(find({ ...youth, totalAssets: 25200 }, '행복주택').verdict, 'ineligible');
  assert.equal(find({ ...youth, totalAssets: 25100 }, '행복주택').verdict, 'eligible');
});

test('대학생 트랙은 자동차가 있으면 탈락', () => {
  const student: Profile = { ...youth, age: 21, isStudent: true, marital: 'married' };
  assert.equal(find(student, '행복주택').verdict, 'eligible');
  assert.equal(find({ ...student, carValue: 900 }, '행복주택').verdict, 'ineligible');
});

test('자동차 기준 4,542만원', () => {
  assert.equal(find({ ...youth, carValue: 4542 }, '국민임대').verdict, 'eligible');
  assert.equal(find({ ...youth, carValue: 4600 }, '국민임대').verdict, 'ineligible');
});

test('유주택이면 모두 탈락', () => {
  assert.ok(checkEligibility({ ...youth, homeless: false }).every((r) => r.verdict === 'ineligible'));
});

test('금액 표기: 만원 → 억 단위', async () => {
  const { manwon } = await import('../src/lib/eligibility');
  assert.equal(manwon(34500), '3억 4,500만원');
  assert.equal(manwon(10800), '1억 800만원');
  assert.equal(manwon(20000), '2억원');
  assert.equal(manwon(4542), '4,542만원');
});
