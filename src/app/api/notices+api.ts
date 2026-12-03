/**
 * GET /api/notices — 공공데이터포털 인증키를 서버에만 두고 LH 공고를 대신 가져오는 프록시.
 *
 * 서버 환경변수 DATA_GO_KR_SERVICE_KEY 가 필요합니다 (.env 또는 EAS Hosting 환경변수).
 * EXPO_PUBLIC_ 접두사를 붙이지 마세요 — 붙이면 앱 번들에 키가 포함됩니다.
 */
import { buildLhUrl, extractItems, LH_CATEGORIES, parseLhResponse, totalCount } from '@/lib/lh';

const CACHE_SECONDS = 600;
const PAGE_SIZE = 100;
const MAX_PAGES = 5; // 최근 3개월 임대 공고는 보통 200건 안팎

export async function GET() {
  const key = process.env.DATA_GO_KR_SERVICE_KEY;
  if (!key) {
    return Response.json({ error: 'DATA_GO_KR_SERVICE_KEY 가 설정되지 않았습니다.' }, { status: 503 });
  }

  try {
    // LH_API_URL: 테스트용 모의 서버 주소 (보통은 비워 둠)
    const endpoint = process.env.LH_API_URL || undefined;
    // 분류별로 페이지를 이어 받되, 두 분류는 동시에 (응답 시간 단축)
    const fetchCategory = async (category: string): Promise<unknown[] | Response> => {
      const got: unknown[] = [];
      for (let page = 1; page <= MAX_PAGES; page++) {
        const res = await fetch(buildLhUrl(key, { endpoint, page, size: PAGE_SIZE, category }));
        const text = await res.text();
        if (!res.ok) {
          if (page > 1) break; // 뒷 페이지 실패는 받은 만큼만 사용
          return Response.json(
            { error: `LH API 오류 (HTTP ${res.status})`, detail: text.slice(0, 300) },
            { status: 502 },
          );
        }
        let body: unknown;
        try {
          body = JSON.parse(text);
        } catch {
          if (page > 1) break;
          // 키 오류 등은 XML 로 오는 경우가 있음
          return Response.json(
            { error: 'LH API 응답이 JSON 이 아닙니다.', detail: text.slice(0, 300) },
            { status: 502 },
          );
        }
        const pageItems = extractItems(body);
        got.push(...pageItems);
        if (pageItems.length < PAGE_SIZE || got.length >= totalCount(body)) break;
      }
      return got;
    };
    const results = await Promise.all(LH_CATEGORIES.map(fetchCategory));
    const lists = results.filter((r): r is unknown[] => Array.isArray(r));
    // 모든 분류가 실패했을 때만 오류로 (하나라도 되면 받은 만큼 보여줌)
    if (!lists.length) return results[0] as Response;
    const items = lists.flat();
    return Response.json(
      { notices: parseLhResponse([{ dsList: items }]), fetchedAt: new Date().toISOString() },
      // CDN 에만 캐시 (브라우저 캐시는 새로고침·새 공고 확인을 막으므로 사용하지 않음)
      {
        headers: {
          'Cache-Control': `public, max-age=0, s-maxage=${CACHE_SECONDS}`,
          // 공개 공고 정보라 다른 주소(로컬 개발 웹 등)에서 불러도 되게 허용
          'Access-Control-Allow-Origin': '*',
        },
      },
    );
  } catch (e) {
    return Response.json({ error: 'LH API 호출 실패', detail: String(e) }, { status: 502 });
  }
}
