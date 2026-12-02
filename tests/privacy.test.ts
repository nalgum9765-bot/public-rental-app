/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { maskPersonal } from '../src/lib/privacy';

test('전화번호·주민번호·이메일·계좌번호를 가린다', () => {
  assert.equal(maskPersonal('연락 010-1234-5678 주세요').text, '연락 *** 주세요');
  assert.equal(maskPersonal('01012345678').text, '***');
  assert.equal(maskPersonal('900101-1234567').text, '***');
  assert.equal(maskPersonal('메일 a.b@test.com').text, '메일 ***');
  assert.equal(maskPersonal('계좌 110-123-456789').text, '계좌 ***');
});

test('보통 문장과 금액·연도는 그대로 둔다', () => {
  const r = maskPersonal('보증금 2,800만원이고 2025년 공고예요. 소득 70% 이하');
  assert.equal(r.masked, false);
});
