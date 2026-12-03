/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { parseLhDetail } from '@/lib/lh-detail';

const page = (id: string) => readFileSync(new URL(`./fixtures/lh-detail-${id}.html`, import.meta.url), 'utf8');

test('행복주택: 공급일정·단지·주택형', () => {
  const d = parseLhDetail(page('2015122300021145'));
  assert.deepEqual(d.schedule.apply, ['2026-12-14', '2026-12-15']);
  assert.deepEqual(d.schedule.docs, ['2026-12-22', '2026-12-24']);
  assert.equal(d.schedule.winner, '2027-03-31');
  assert.equal(d.complexes.length, 2);
  const c = d.complexes[0];
  assert.equal(c.name, '서울가좌역 행복주택');
  assert.equal(c.address, '서울특별시 마포구 성암로 28(성산동,가좌행복주택)');
  assert.equal(c.households, 362);
  assert.equal(c.moveIn, '2020-12');
  assert.deepEqual(c.units[0], { type: '16형(대학생)', exclusive: 16.19, households: undefined, supply: 100, deposit: undefined, rent: undefined });
});

test('국민임대: 단지 5곳, 세대수·금회공급 열 구분', () => {
  const d = parseLhDetail(page('2015122300021008'));
  assert.equal(d.schedule.docsNotice, '2026-12-23');
  assert.equal(d.complexes.length, 5);
  assert.equal(d.complexes[0].units[0].households, 198);
  assert.equal(d.complexes[0].units[0].supply, 20);
});

test('영구임대: 계약기간 비어 있으면 없음', () => {
  const d = parseLhDetail(page('2015122300021165'));
  assert.deepEqual(d.schedule.apply, ['2026-12-14', '2026-12-18']);
  assert.equal(d.schedule.contract, undefined);
  assert.equal(d.complexes[0].address, '경상북도 구미시 검성로 115(황상동,황상3주공아파트)');
});

test('빈 페이지는 빈 결과', () => {
  assert.deepEqual(parseLhDetail('<html></html>'), { schedule: { apply: undefined, docs: undefined, winner: undefined, contract: undefined }, complexes: [] });
});
