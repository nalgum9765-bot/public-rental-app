/**
 * GET /api/notice-detail?panId=&ccr=&upp=&ais= — LH 공고 페이지의 공급일정·단지·주택형 (CDN 6시간 캐시).
 */
import { parseLhDetail } from '@/lib/lh-detail';
import { lhPageUrl } from '@/lib/lh-images';

const CACHE = 60 * 60 * 6;

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const page = lhPageUrl({
    panId: q.get('panId') ?? '',
    ccr: q.get('ccr') ?? '',
    upp: q.get('upp') ?? '',
    ais: q.get('ais') ?? '',
  });
  if (!page) return new Response('bad request', { status: 400 });
  try {
    const res = await fetch(page, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; public-rental-app)' } });
    if (!res.ok) return Response.json({ error: `LH HTTP ${res.status}` }, { status: 502 });
    return Response.json(parseLhDetail(await res.text()), {
      headers: { 'Cache-Control': `public, max-age=600, s-maxage=${CACHE}`, 'Access-Control-Allow-Origin': '*' },
    });
  } catch {
    return Response.json({ error: 'LH 페이지를 불러오지 못했어요' }, { status: 502 });
  }
}
