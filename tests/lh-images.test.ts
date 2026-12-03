/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { fileNameFrom, imageRank, lhPageUrl, parseLhImages, pickCandidates } from '@/lib/lh-images';

const html = readFileSync(new URL('./fixtures/lh-page-images.html', import.meta.url), 'utf8');

test('실제 LH 공고 페이지에서 이미지 목록을 읽는다', () => {
  const imgs = parseLhImages(html);
  assert.ok(imgs.length >= 6);
  assert.deepEqual(imgs[1], { sn: '26393524', desc: '단지조감도' });
});

test('대표 이미지는 단지조감도, 배치도·교통망도는 제외', () => {
  const { primary } = pickCandidates(parseLhImages(html));
  assert.equal(primary?.sn, '26393524');
  assert.equal(imageRank('단지배치도'), null);
  assert.equal(imageRank('교통망도'), null);
  assert.equal(imageRank('동호배치도.JPG'), null);
  assert.equal(imageRank('단지조감도.jpg'), 0);
  assert.equal(imageRank('지역조감도'), 2);
});

test('설명이 없으면 파일명 확인 후보로', () => {
  const r = pickCandidates([
    { sn: '1', desc: '' },
    { sn: '2', desc: '지역조감도' },
  ]);
  assert.equal(r.primary, null);
  assert.equal(r.fallback?.sn, '2');
  assert.deepEqual(r.unlabeled.map((i) => i.sn), ['1']);
});

test('공고 페이지 주소는 숫자 값만 허용', () => {
  assert.ok(lhPageUrl({ panId: '2015122300021145', ccr: '03', upp: '06', ais: '10' })?.includes('panId=2015122300021145'));
  assert.equal(lhPageUrl({ panId: '1&x=http://evil', ccr: '03', upp: '06', ais: '10' }), null);
});

test('첨부 파일명 읽기', () => {
  assert.equal(fileNameFrom('attachment;filename="단지조감도.jpg"'), '단지조감도.jpg');
  assert.equal(fileNameFrom(null), '');
});
