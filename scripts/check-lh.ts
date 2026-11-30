/**
 * 실제 LH API 응답 확인용: DATA_GO_KR_SERVICE_KEY=<키> npm run check:lh
 * 원본 응답 앞부분과 변환 결과를 출력합니다. 필드명이 다르면 src/lib/lh.ts 를 고치세요.
 */
import { buildLhUrl, extractItems, parseLhResponse } from '@/lib/lh';

async function main() {
  const key = process.env.DATA_GO_KR_SERVICE_KEY;
  if (!key) throw new Error('DATA_GO_KR_SERVICE_KEY 환경변수를 설정하세요.');
  const res = await fetch(buildLhUrl(key, { size: 20 }));
  const text = await res.text();
  console.log(`HTTP ${res.status}\n--- 원본 (앞 1500자) ---\n${text.slice(0, 1500)}\n`);
  const body = JSON.parse(text);
  const items = extractItems(body);
  console.log(`dsList 항목 ${items.length}개, 첫 항목 필드: ${Object.keys(items[0] ?? {}).join(', ')}`);
  const notices = parseLhResponse(body);
  console.log(`앱 공고로 변환 ${notices.length}개`);
  console.table(notices.slice(0, 10).map((n) => ({ 유형: n.type, 지역: n.region, 마감: n.applyEnd, 제목: n.title })));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
