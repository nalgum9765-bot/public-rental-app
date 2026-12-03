/**
 * LH 청약플러스 공고 상세 페이지에서 단지 대표 이미지(조감도)를 고르는 부분.
 *
 * 공고 페이지 HTML 안에 이미지 목록이 들어 있어요 (2026-12-03 확인):
 *   list.push({ cmnAhflSn : "26393524", cmnPhyAhflNm : "....jpg", ahflDesc : "단지조감도", ... })
 * 이미지 파일은 https://apply.lh.or.kr/lhapply/lhFile.do?fileid=<cmnAhflSn> 로 받아요.
 * 이 파일은 서버(API 라우트) 전용이에요.
 */
export const LH_PAGE = 'https://apply.lh.or.kr/lhapply/apply/wt/wrtanc/selectWrtancInfo.do';
export const LH_FILE = 'https://apply.lh.or.kr/lhapply/lhFile.do';

export type LhImage = { sn: string; desc: string };

/** 공고 페이지 HTML → 이미지 목록 (순서 유지, 중복 제거) */
export function parseLhImages(html: string): LhImage[] {
  const re = /cmnAhflSn\s*:\s*"(\d+)"[\s\S]{0,300}?ahflDesc\s*:\s*"([^"]*)"/g;
  const seen = new Set<string>();
  const out: LhImage[] = [];
  for (const m of html.matchAll(re)) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    out.push({ sn: m[1], desc: m[2].trim() });
  }
  return out;
}

/** 대표 이미지로 쓸 만한 순서 (작은 숫자가 우선). 도면·지도류는 제외(null) */
export function imageRank(name: string): number | null {
  const n = name.replace(/\s/g, '');
  if (/배치도|평면도|교통|위치도|동호|토지이용|단면|안내도/.test(n)) return null;
  if (/단지조감도/.test(n)) return 0;
  if (/조감도|투시도|전경|외관|사진/.test(n)) return /지역/.test(n) ? 2 : 1;
  return null;
}

/**
 * 대표 이미지 후보 고르기
 *  · primary: 설명으로 '조감도·투시도·전경' 등이 확인된 것 중 가장 알맞은 것
 *  · fallback: '지역조감도'처럼 단지보다 넓은 그림 (primary 가 없을 때만)
 *  · unlabeled: 설명이 빈 이미지 (파일 이름을 확인해 봐야 함, 최대 4개)
 */
export function pickCandidates(images: LhImage[]): {
  primary: LhImage | null;
  fallback: LhImage | null;
  unlabeled: LhImage[];
} {
  const ranked = images
    .map((img) => ({ img, rank: img.desc ? imageRank(img.desc) : null }))
    .filter((x): x is { img: LhImage; rank: number } => x.rank !== null)
    .sort((a, b) => a.rank - b.rank);
  const primary = ranked.find((x) => x.rank <= 1)?.img ?? null;
  const fallback = ranked.find((x) => x.rank === 2)?.img ?? null;
  return { primary, fallback, unlabeled: images.filter((i) => !i.desc).slice(0, 4) };
}

/** 공고 페이지 주소 (숫자 값만 허용 — 다른 주소로 요청을 보내지 못하게) */
export function lhPageUrl(ref: { panId: string; ccr: string; upp: string; ais: string }): string | null {
  const ok = Object.values(ref).every((v) => /^\d{1,20}$/.test(v));
  if (!ok) return null;
  const q = new URLSearchParams({
    panId: ref.panId,
    ccrCnntSysDsCd: ref.ccr,
    uppAisTpCd: ref.upp,
    aisTpCd: ref.ais,
  });
  return `${LH_PAGE}?${q}`;
}

/** 첨부 파일 이름(Content-Disposition)에서 파일명 꺼내기 */
export function fileNameFrom(disposition: string | null): string {
  const m = disposition?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  if (!m) return '';
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return m[1];
  }
}
