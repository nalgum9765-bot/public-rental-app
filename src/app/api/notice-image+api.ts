/**
 * GET /api/notice-image?panId=&ccr=&upp=&ais= — LH 공고의 대표 이미지(단지 조감도)를 대신 받아 전달.
 *
 * LH 청약플러스 공고 페이지에서 이미지 목록을 읽어 조감도를 고르고, 이미지를 그대로 돌려줘요.
 * CDN에 하루 캐시해서 LH 서버에는 공고당 하루 한 번 정도만 요청이 가요.
 * 이미지가 없으면 404 (앱은 건물 그림을 대신 보여줘요).
 */
import { fileNameFrom, imageRank, LH_FILE, lhPageUrl, parseLhImages, pickCandidates } from '@/lib/lh-images';

const DAY = 60 * 60 * 24;
const UA = 'Mozilla/5.0 (compatible; public-rental-app)';
const cacheHeaders = (seconds: number) => ({
  'Cache-Control': `public, max-age=${seconds}, s-maxage=${seconds}`,
  'Access-Control-Allow-Origin': '*',
});

const notFound = (why: string) =>
  new Response(why, { status: 404, headers: { ...cacheHeaders(DAY / 2), 'Content-Type': 'text/plain; charset=utf-8' } });

function contentType(name: string) {
  return /\.png$/i.test(name) ? 'image/png' : /\.gif$/i.test(name) ? 'image/gif' : 'image/jpeg';
}

async function fetchFile(sn: string) {
  const res = await fetch(`${LH_FILE}?fileid=${sn}`, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;
  const name = fileNameFrom(res.headers.get('content-disposition'));
  return { res, name };
}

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
    const html = await (await fetch(page, { headers: { 'User-Agent': UA } })).text();
    const { primary, fallback, unlabeled } = pickCandidates(parseLhImages(html));

    // 1) 설명이 '조감도' 등인 이미지 → 2) 설명 없는 이미지는 파일 이름으로 확인 → 3) 지역조감도
    const tries: { sn: string; check: boolean }[] = [
      ...(primary ? [{ sn: primary.sn, check: false }] : []),
      ...unlabeled.map((i) => ({ sn: i.sn, check: true })),
      ...(fallback ? [{ sn: fallback.sn, check: false }] : []),
    ];
    for (const t of tries) {
      const file = await fetchFile(t.sn);
      if (!file) continue;
      if (t.check) {
        const rank = imageRank(file.name);
        if (rank === null || rank > 1) {
          await file.res.body?.cancel();
          continue;
        }
      }
      return new Response(file.res.body, {
        headers: { ...cacheHeaders(DAY), 'Content-Type': contentType(file.name) },
      });
    }
    return notFound('no image');
  } catch {
    return new Response('LH 페이지를 불러오지 못했어요', { status: 502, headers: cacheHeaders(60) });
  }
}
