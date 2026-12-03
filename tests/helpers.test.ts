/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { documentsFor } from '../src/data/documents';
import { SAMPLE_NOTICES } from '../src/data/notices';
import { distanceKm, estimateMinutes, PLACES } from '../src/data/places';
import { noticeSchedule } from '../src/lib/schedule';

const byName = (n: string) => PLACES.find((p) => p.name === n)!;

test('서울역~강남역 직선거리는 약 8km, 예상 시간은 5분 단위', () => {
  const km = distanceKm(byName('서울역'), byName('강남역'));
  assert.ok(km > 7 && km < 9, `km=${km}`);
  const min = estimateMinutes(km);
  assert.equal(min % 5, 0);
  assert.ok(min >= 30 && min <= 40, `min=${min}`);
});

test('공고 일정은 날짜 순서이고 샘플에는 서류 제출·계약이 있다', () => {
  for (const n of SAMPLE_NOTICES) {
    const ev = noticeSchedule(n);
    const dates = ev.map((e) => e.date);
    assert.deepEqual(dates, [...dates].sort());
    assert.ok(ev.some((e) => e.key === 'docs'));
    if (n.winnerDate) assert.ok(ev.some((e) => e.key === 'contract'));
  }
});

test('서류 목록: 대상별 서류 추가, 중복 없음', () => {
  const newlywed = SAMPLE_NOTICES.find((n) => n.targets.some((t) => t.includes('신혼')))!;
  const docs = documentsFor(newlywed);
  assert.ok(docs.some((d) => d.id === 'marriage'));
  assert.equal(new Set(docs.map((d) => d.id)).size, docs.length);
  assert.ok(docs.some((d) => d.id === 'resident')); // 공통 서류
});
