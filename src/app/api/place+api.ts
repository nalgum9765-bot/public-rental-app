/**
 * GET /api/place?q=검색어&region=경북 — 카카오 장소 검색으로 단지 위치 찾기.
 * 서버 환경변수 KAKAO_REST_API_KEY 필요 (카카오 REST API 키, 서버 전용).
 * 결과: { latitude, longitude, name, address } / 못 찾으면 404. CDN 7일 캐시.
 */
const WEEK = 60 * 60 * 24 * 7;
const headers = (s: number) => ({
  'Cache-Control': `public, max-age=${s}, s-maxage=${s}`,
  'Access-Control-Allow-Origin': '*',
});

type KakaoDoc = { place_name: string; category_name: string; address_name: string; road_address_name: string; x: string; y: string };

export async function GET(request: Request) {
  const key = process.env.KAKAO_REST_API_KEY?.trim();
  if (!key) {
    const why = process.env.KAKAO_REST_API_KEY === undefined ? '설정되지 않았어요' : '값이 비어 있어요';
    return Response.json({ error: `KAKAO_REST_API_KEY ${why}` }, { status: 503 });
  }
  // 실제 키는 영문·숫자 32자 (설명 글자를 잘못 넣은 경우 알려주기)
  if (!/^[0-9a-f]{32}$/i.test(key)) {
    return Response.json({ error: 'KAKAO_REST_API_KEY 형식이 이상해요 (영문·숫자 32자여야 해요)' }, { status: 503 });
  }
  const p = new URL(request.url).searchParams;
  const mode = p.get('mode') === 'address' ? 'address' : 'keyword';
  const q = (p.get('q') ?? '').slice(0, mode === 'address' ? 120 : 40).trim();
  const region = (p.get('region') ?? '').slice(0, 10).trim();
  if (q.length < 2) return Response.json({ error: 'q 가 필요합니다' }, { status: 400 });

  if (mode === 'address') {
    // '경상북도 구미시 검성로 115(황상동,…)' → 괄호 앞까지로 주소 검색
    const addr = q.replace(/\(.*$/, '').trim();
    const r = await fetch(`https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(addr)}`, {
      headers: { Authorization: `KakaoAK ${key}` },
    });
    const doc = r.ok ? ((await r.json()) as { documents?: { x: string; y: string; address_name: string }[] }).documents?.[0] : undefined;
    if (doc) {
      return Response.json(
        { latitude: Number(doc.y), longitude: Number(doc.x), name: q.match(/\(([^)]*)\)/)?.[1]?.split(',').pop() ?? '', address: addr },
        { headers: headers(WEEK) },
      );
    }
  }
  const query = region && region !== '기타' ? `${region} ${q}` : q;
  const res = await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?size=15&query=${encodeURIComponent(query)}`, {
    headers: { Authorization: `KakaoAK ${key}` },
  });
  if (!res.ok) {
    return Response.json({ error: `카카오 API 오류 (HTTP ${res.status})` }, { status: 502, headers: headers(60) });
  }
  const docs = ((await res.json()) as { documents?: KakaoDoc[] }).documents ?? [];
  // 아파트·주거시설을 먼저, 없으면 첫 결과
  const doc = docs.find((d) => /아파트|주거시설|주택/.test(d.category_name)) ?? docs[0];
  if (!doc) return Response.json({ error: 'not found' }, { status: 404, headers: headers(WEEK) });
  return Response.json(
    {
      latitude: Number(doc.y),
      longitude: Number(doc.x),
      name: doc.place_name,
      address: doc.road_address_name || doc.address_name,
    },
    { headers: headers(WEEK) },
  );
}
