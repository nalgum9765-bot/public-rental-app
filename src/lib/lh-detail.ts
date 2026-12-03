/**
 * LH 청약플러스 공고 상세 페이지 HTML → 공급일정·단지·주택형 정보. (서버 전용)
 *
 * 2026-12-03 실제 페이지로 확인한 구조:
 *  · 공급일정: <label id="sta_acpDt"> 2026.12.14 ~ 2026.12.15 </label> (접수), sta_pprAcpDt(서류접수),
 *    sta_pzwrDt(당첨자 발표), sta_ctrtDt(계약)
 *  · 단지: <div id="wrtancSbdTab0"> <h4 class="tit2">단지명</h4> … <li>소재지 : 주소</li> <li>전용면적(㎡) : 36.55~46.9</li>
 *    <li>총 세대수 : 377</li> <li>난방방식 : …</li> <li>입주예정월 : 2020.12</li> … 주택형 표(thead/tbody)
 *  매입임대처럼 단지가 없는 공고는 complexes 가 빈 배열이에요.
 */
export type LhUnit = {
  type: string;
  exclusive?: number;
  households?: number; // 단지 전체 세대수
  supply?: number; // 이번 공급(예비자 포함)
  deposit?: number; // 만원 (표에 금액이 있을 때만)
  rent?: number; // 만원
};
export type LhComplex = {
  name: string;
  address?: string;
  areaMin?: number;
  areaMax?: number;
  households?: number;
  heating?: string;
  moveIn?: string; // 'YYYY-MM'
  units: LhUnit[];
};
export type LhDetail = {
  schedule: {
    apply?: [string, string];
    docs?: [string, string];
    docsNotice?: string; // 서류제출대상자 발표일
    winner?: string;
    contract?: [string, string];
  };
  complexes: LhComplex[];
};

const strip = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
const ymd = (s: string) => {
  const m = s.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/);
  return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : undefined;
};
const range = (s?: string): [string, string] | undefined => {
  if (!s) return undefined;
  const parts = s.split('~').map((x) => ymd(x));
  if (parts[0] && parts[1]) return [parts[0], parts[1]];
  if (parts[0]) return [parts[0], parts[0]];
  return undefined;
};
const num = (s?: string) => {
  const v = Number((s ?? '').replace(/[^\d.]/g, ''));
  return s && /\d/.test(s) && Number.isFinite(v) ? v : undefined;
};
/** 원 → 만원 (금액 칸이 '공고문 확인' 이면 undefined) */
const won = (s?: string) => {
  const v = num(s);
  return v === undefined ? undefined : Math.round(v / 10000);
};

function label(html: string, id: string) {
  const m = html.match(new RegExp(`<label id="${id}"[^>]*>([\\s\\S]*?)</label>`));
  return m ? strip(m[1]) : undefined;
}

function parseTable(block: string): LhUnit[] {
  const table = block.match(/<table[\s\S]*?<\/table>/)?.[0];
  if (!table) return [];
  const heads = [...(table.match(/<thead[\s\S]*?<\/thead>/)?.[0] ?? '').matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(
    (m) => strip(m[1]),
  );
  const col = (re: RegExp) => heads.findIndex((h) => re.test(h));
  const ci = {
    type: col(/^주택형$/),
    exclusive: col(/전용면적/),
    households: heads.findIndex((h) => h === '세대수'),
    supply: col(/금회공급/),
    deposit: col(/임대보증금/),
    rent: col(/월임대료/),
  };
  if (ci.type < 0) return [];
  const body = table.match(/<tbody[\s\S]*?<\/tbody>/)?.[0] ?? '';
  return [...body.matchAll(/<tr[\s\S]*?<\/tr>/g)]
    .map((tr) => [...tr[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((m) => strip(m[1])))
    .filter((cells) => cells.length >= 3 && cells[ci.type])
    .map((c) => ({
      type: c[ci.type].replace(/\s+/g, ''),
      exclusive: num(c[ci.exclusive]),
      households: ci.households >= 0 ? num(c[ci.households]) : undefined,
      supply: ci.supply >= 0 ? num(c[ci.supply]) : undefined,
      deposit: ci.deposit >= 0 ? won(c[ci.deposit]) : undefined,
      rent: ci.rent >= 0 ? won(c[ci.rent]) : undefined,
    }));
}

export function parseLhDetail(html: string): LhDetail {
  const schedule: LhDetail['schedule'] = {
    apply: range(label(html, 'sta_acpDt')),
    docs: range(label(html, 'sta_pprAcpDt')),
    winner: ymd(label(html, 'sta_pzwrDt') ?? ''),
    contract: range(label(html, 'sta_ctrtDt')),
  };
  const notice = html.match(/서류제출대상자\s*발표일<\/span>\s*:\s*<label[^>]*>([\s\S]*?)<\/label>/)?.[1];
  if (notice) schedule.docsNotice = ymd(notice);

  const complexes: LhComplex[] = html
    .split(/<div id="wrtancSbdTab\d+"/)
    .slice(1)
    .map((block) => {
      const end = block.search(/<div id="wrtancSbdTab\d+"|<h3 class="tit1">/);
      const b = end > 0 ? block.slice(0, end) : block;
      const li = (key: string) => {
        const m = b.match(new RegExp(`<li[^>]*>\\s*${key}\\s*:([\\s\\S]*?)</li>`));
        return m ? strip(m[1]) : undefined;
      };
      const area = li('전용면적\\(㎡\\)')?.split('~');
      const moveIn = li('입주예정월')?.match(/(\d{4})\.(\d{1,2})/);
      return {
        name: strip(b.match(/<h4[^>]*>([\s\S]*?)<\/h4>/)?.[1] ?? ''),
        // '서울특별시 마포구 성암로 28(성산동,가좌행복주택) 일원 서울가좌 행복주택' → 괄호까지만
        address: li('소재지')?.replace(/\s+일원.*$/, '').trim() || undefined,
        areaMin: num(area?.[0]),
        areaMax: num(area?.[1]),
        households: num(li('총 세대수')),
        heating: li('난방방식') || undefined,
        moveIn: moveIn ? `${moveIn[1]}-${moveIn[2].padStart(2, '0')}` : undefined,
        units: parseTable(b),
      };
    })
    .filter((c) => c.name);
  return { schedule, complexes };
}
