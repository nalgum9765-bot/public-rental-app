/// <reference types="node" />
/**
 * LH 응답 변환·새 공고 판정 테스트.
 * 주의: fixtures/lh-response.json 은 공개 예제를 바탕으로 '예상한' 응답 형태입니다.
 * 실제 키로 `npm run check:lh` 를 돌려 형태가 다르면 fixture 와 src/lib/lh.ts 를 함께 고치세요.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { findNewMatches, describeAlert } from '@/lib/alert-match';
import { daysFromToday } from '@/lib/date';
import { buildLhUrl, normalizeDate, parseLhResponse, toHousingType, toRegion } from '@/lib/lh';

function fixture() {
  const raw = readFileSync(new URL('./fixtures/lh-response.json', import.meta.url), 'utf8')
    .replaceAll('__START__', daysFromToday(-1).replaceAll('-', '.'))
    .replaceAll('__END__', daysFromToday(7).replaceAll('-', '.'));
  return JSON.parse(raw);
}

test('날짜 형식 정규화', () => {
  assert.equal(normalizeDate('2026.12.01'), '2026-12-01');
  assert.equal(normalizeDate('20261201'), '2026-12-01');
  assert.equal(normalizeDate('2026-12-01'), '2026-12-01');
  assert.equal(normalizeDate(''), null);
  assert.equal(normalizeDate(undefined), null);
});

test('유형·지역 매핑', () => {
  assert.equal(toHousingType('행복주택'), '행복주택');
  assert.equal(toHousingType('청년매입임대'), '매입임대');
  assert.equal(toHousingType('장기전세'), '장기전세');
  assert.equal(toHousingType('신혼부부전세임대'), '전세임대');
  assert.equal(toHousingType('통합공공임대'), '통합공공임대');
  assert.equal(toHousingType('공공분양'), null);
  assert.equal(toRegion('서울특별시'), '서울');
  assert.equal(toRegion('경기도'), '경기');
  assert.equal(toRegion('강원특별자치도'), '강원');
});

test('응답 → 공고 변환 (분양·날짜 누락은 제외)', () => {
  const notices = parseLhResponse(fixture());
  assert.equal(notices.length, 2);
  const [a, b] = notices;
  assert.equal(a.id, 'lh-2015122300019001');
  assert.equal(a.type, '행복주택');
  assert.equal(a.region, '경기');
  assert.equal(a.applyEnd, daysFromToday(7));
  assert.equal(a.url, 'https://apply.lh.or.kr/test1');
  assert.equal(b.type, '매입임대');
  assert.equal(b.rawType, '청년매입임대');
});

test('이상한 응답도 예외 없이 빈 목록', () => {
  assert.deepEqual(parseLhResponse(null), []);
  assert.deepEqual(parseLhResponse({ error: 'x' }), []);
  assert.deepEqual(parseLhResponse([{ dsList: 'nope' }]), []);
});

test('요청 URL', () => {
  const url = buildLhUrl('KEY%2B1', { endpoint: 'http://mock/lh' });
  assert.ok(url.startsWith('http://mock/lh?serviceKey=KEY%2B1&'), 'Encoding 키는 다시 인코딩하지 않음');
  assert.match(url, /UPP_AIS_TP_CD=06/);
  assert.match(url, /PAN_ST_DT=\d{8}&PAN_ED_DT=\d{8}/);
});

test('새 공고 판정: 본 적 없는 + 조건 일치만', () => {
  const notices = parseLhResponse(fixture());
  const all = { regions: [], types: [] };
  assert.equal(findNewMatches(notices, [], all).length, 2);
  assert.equal(findNewMatches(notices, ['lh-2015122300019001'], all).length, 1);
  assert.equal(findNewMatches(notices, [], { regions: ['서울'], types: [] }).length, 1);
  assert.equal(findNewMatches(notices, [], { regions: [], types: ['국민임대'] }).length, 0);
  const closed = { ...notices[0], id: 'old', applyStart: daysFromToday(-10), applyEnd: daysFromToday(-2) };
  assert.equal(findNewMatches([closed], [], all).length, 0, '마감된 공고는 알리지 않음');
});

test('알림 문구', () => {
  const notices = parseLhResponse(fixture());
  assert.equal(describeAlert(notices.slice(0, 1)).body, '경기 · 행복주택 — [테스트] 수원당수 행복주택 입주자 모집');
  assert.equal(describeAlert(notices).title, '새 임대주택 공고 2건 🏠');
});

test('실제 응답 형태(2026-12-03 확인) 변환', async () => {
  const { totalCount } = await import('@/lib/lh');
  const real = JSON.parse(readFileSync(new URL('./fixtures/lh-real.json', import.meta.url), 'utf8'));
  const notices = parseLhResponse(real);
  assert.equal(notices.length, 3);
  assert.equal(totalCount(real), 174);
  const [gumi, seoul, naju] = notices;
  assert.equal(gumi.type, '영구임대');
  assert.equal(gumi.region, '경북');
  assert.equal(gumi.applyEnd, '2026-12-18');
  assert.equal(seoul.type, '행복주택');
  assert.equal(seoul.region, '서울');
  assert.equal(seoul.url, 'https://apply.lh.or.kr/mob?panId=2015122300021145'); // 모바일 링크 우선
  assert.equal(naju.region, '전남'); // '전남광주통합특별시' + 나주
  assert.equal(naju.url, 'https://apply.lh.or.kr/pc?panId=2015122300021159'); // 모바일 없으면 PC
});

test('지역 이름 맞추기 (17개 시·도, 바뀐 이름, 전국 공고)', () => {
  assert.equal(toRegion('경상북도'), '경북');
  assert.equal(toRegion('전북특별자치도'), '전북');
  assert.equal(toRegion('강원특별자치도'), '강원');
  assert.equal(toRegion('제주특별자치도'), '제주');
  assert.equal(toRegion('대구광역시 외'), '대구');
  assert.equal(toRegion('전남광주통합특별시', '나주용산1 영구임대주택'), '전남');
  assert.equal(toRegion('전남광주통합특별시', '광주선운 3블록 10년 공공임대'), '광주');
  assert.equal(toRegion('전국', '[서울지역본부] 고령자 매입임대주택 예비입주자 모집공고'), '서울');
  assert.equal(toRegion('전국', '[정정공고][경기북부] 매입임대 모집'), '경기');
  assert.equal(toRegion('전국', '경남 거창군 신원면 다자녀 매입임대주택'), '경남');
  assert.equal(toRegion('전국', '장애인 자립특화형 주택 모집공고'), '기타');
});

test('공공임대(10년·50년)는 받고, 가정어린이집 모집은 뺀다', () => {
  assert.equal(toHousingType('공공임대'), '공공임대');
  assert.equal(toHousingType('가정어린이집'), null);
});

test('요청 URL: 분류 코드', () => {
  assert.match(buildLhUrl('K', { category: '13' }), /UPP_AIS_TP_CD=13/);
});

test('제목 날짜 꼬리표 정리', async () => {
  const { cleanTitle } = await import('@/data/notices');
  assert.equal(cleanTitle('서울가좌,휘경 행복주택 예비입주자 모집공고(2026.11.30)'), '서울가좌,휘경 행복주택 예비입주자 모집공고');
  assert.equal(cleanTitle('나주용산1 영구임대주택 예비입주자 모집 (입주자모집공고일 : 2026.11.30.)'), '나주용산1 영구임대주택 예비입주자 모집');
  assert.equal(cleanTitle('남해창선 고령자복지주택(영구) 입주자 모집 공고(2026.12.02.공고일)'), '남해창선 고령자복지주택(영구) 입주자 모집 공고');
  assert.equal(cleanTitle('제천장락1 50년공공임대주택 예비입주자 모집 공고[2026.11.09]'), '제천장락1 50년공공임대주택 예비입주자 모집 공고');
  assert.equal(cleanTitle("('26.11.16.) 고창무장 국민임대 예비입주자 모집"), '고창무장 국민임대 예비입주자 모집');
  assert.equal(cleanTitle('구미황상3 영구임대주택 예비입주자 모집'), '구미황상3 영구임대주택 예비입주자 모집');
});

test('카드용 제목·지역·특징', async () => {
  const { cardTitle, shortArea, noticeTags } = await import('@/data/notices');
  const base = { id: 'x', provider: 'LH', type: '국민임대', region: '전북', address: '전북특별자치도', announceDate: '2026-11-16', applyStart: '2026-11-16', applyEnd: '2026-12-03', targets: [], url: '', lhRef: { panId: '1', ccr: '03', upp: '06', ais: '07' } } as const;
  const n = { ...base, title: "('26.11.16.) 고창무장, 고창황산, 김제검산3, 김제교동, 김제대검산, 순창경천 국민임대 예비입주자 모집" };
  assert.equal(cardTitle(n as never), '고창무장 외 5곳 국민임대 예비입주자 모집');
  assert.equal(shortArea(n as never), '전북');
  assert.deepEqual(noticeTags({ ...base, title: '[정정공고]수원당수 1, 2단지 행복주택 입주자격완화 동호지정 입주자 모집' } as never), ['정정', '자격 완화']);
  assert.deepEqual(noticeTags({ ...base, title: '구미황상3 영구임대주택 예비입주자 모집' } as never), ['예비입주자']);
});

test('LH 공고중 → 접수예정, 제목의 대상 추출', async () => {
  const { toNotice, targetsFromTitle } = await import('@/lib/lh');
  const { noticeStatus } = await import('@/lib/date');
  const n = toNotice({ PAN_ID: '1', PAN_NM: '고령자 매입임대 예비입주자 모집', AIS_TP_CD_NM: '매입임대', CNP_CD_NM: '서울특별시', PAN_SS: '공고중', PAN_NT_ST_DT: '2026.12.01', CLSG_DT: '2099.12.31' })!;
  assert.equal(n.phase, 'announced');
  assert.equal(noticeStatus(n), 'upcoming');
  assert.deepEqual(targetsFromTitle('2026년 3차 신혼·신생아 매입임대'), ['신혼부부·신생아']);
});

test('괄호 안 쉼표는 줄이지 않음', async () => {
  const { cardTitle } = await import('@/data/notices');
  const t = '경북서부지역(구미시, 김천시, 의성군) 국민임대 예비입주자 모집';
  assert.equal(cardTitle({ title: t } as never), t);
});
