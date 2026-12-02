import { useMemo } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { HousingType } from '@/data/notices';
import { useColorScheme } from '@/hooks/use-color-scheme';

/** 모든 유형이 같은 색: 옅은 회색 하늘 + 차콜 포인트 (작은 나무만 연두). 유형은 카드의 태그로 구분 */
const TINT = { sky: '#ECEEF1', accent: '#3A3E45' };

function seeded(seed: string) {
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 11) || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const W = 160;
const H = 100;
const GROUND = 88;

type Block = { x: number; w: number; h: number; low: boolean };

/**
 * 공고 카드용 건물 일러스트.
 * 아파트형 유형은 고층 단지, 매입·전세임대는 낮은 빌라. 공고 id 로 배치가 조금씩 달라짐.
 */
export function BuildingArt({ seed, type }: { seed: string; type: HousingType }) {
  const dark = useColorScheme() === 'dark';
  const { sky, accent } = TINT;
  const low = type === '매입임대' || type === '전세임대';

  const { far, near, trees } = useMemo(() => {
    const rnd = seeded(seed);
    const farBlocks = Array.from({ length: 5 }, (_, i) => ({
      x: i * 34 - 6 + rnd() * 8,
      w: 22 + rnd() * 10,
      h: 30 + rnd() * 26,
    }));
    const count = low ? 3 : 2 + Math.round(rnd());
    const nearBlocks: Block[] = [];
    let x = 10 + rnd() * 8;
    for (let i = 0; i < count; i++) {
      const w = low ? 34 + rnd() * 8 : 30 + rnd() * 10;
      const h = low ? 26 + rnd() * 12 : 48 + rnd() * 30;
      nearBlocks.push({ x, w, h, low });
      x += w + (low ? 6 : 8) + rnd() * 6;
    }
    const treeList = Array.from({ length: 3 }, () => ({ x: 6 + rnd() * 148, r: 4 + rnd() * 3 }));
    return { far: farBlocks, near: nearBlocks, trees: treeList };
  }, [seed, low]);

  const skyTop = dark ? '#1F2228' : sky;
  const skyBottom = dark ? '#25282E' : '#FFFFFF';
  const farFill = dark ? '#2E3138' : sky;
  const facade = dark ? '#383C43' : '#FFFFFF';
  const windowFill = dark ? '#555B65' : '#DCE1E8';
  const ground = dark ? '#2A2D33' : '#ECEFF3';

  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
      <Defs>
        <LinearGradient id={`sky-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={skyTop} />
          <Stop offset="1" stopColor={skyBottom} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width={W} height={H} fill={`url(#sky-${seed})`} />
      {/* 먼 건물 */}
      <G opacity={dark ? 0.9 : 0.75}>
        {far.map((b, i) => (
          <Rect key={i} x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill={farFill} />
        ))}
      </G>
      {/* 가까운 건물 */}
      {near.map((b, i) => (
        <G key={i}>
          {b.low ? (
            <Path
              d={`M${b.x - 2} ${GROUND - b.h} L${b.x + b.w / 2} ${GROUND - b.h - 12} L${b.x + b.w + 2} ${GROUND - b.h} Z`}
              fill={accent}
              opacity={0.85}
            />
          ) : null}
          <Rect x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill={facade} />
          {/* 포인트 띠 */}
          <Rect x={b.x + b.w - 6} y={GROUND - b.h} width={6} height={b.h} fill={accent} opacity={0.8} />
          {/* 창문 */}
          {Array.from({ length: Math.floor((b.h - 8) / 9) }, (_, r) =>
            Array.from({ length: Math.floor((b.w - 10) / 8) }, (_, c) => (
              <Rect
                key={`${r}-${c}`}
                x={b.x + 4 + c * 8}
                y={GROUND - b.h + 5 + r * 9}
                width={4.5}
                height={4.5}
                rx={0.8}
                fill={windowFill}
              />
            )),
          )}
        </G>
      ))}
      {/* 땅과 나무 */}
      <Rect x="0" y={GROUND} width={W} height={H - GROUND} fill={ground} />
      {trees.map((tr, i) => (
        <G key={i}>
          <Rect x={tr.x - 0.8} y={GROUND - 4} width={1.6} height={5} fill={dark ? '#454950' : '#9AA0A8'} />
          <Circle cx={tr.x} cy={GROUND - 4 - tr.r} r={tr.r} fill={dark ? '#3E5530' : '#B9DE93'} />
        </G>
      ))}
    </Svg>
  );
}
