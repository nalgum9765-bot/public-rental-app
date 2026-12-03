import { useEffect, useState } from 'react';

import { fetchNoticePlace } from '@/data/api';
import type { Notice } from '@/data/notices';
import { placeQuery } from '@/lib/place-query';

type Coords = { latitude: number; longitude: number };
const cache = new Map<string, Coords | null>(); // 앱이 켜져 있는 동안 공고별 결과 기억

/**
 * 좌표가 없는 실제 공고의 위치를 카카오 장소 검색으로 채워요 (한 번에 6개씩).
 * 결과: 공고 id → 좌표 (못 찾은 공고는 빠짐)
 */
export function useNoticePlaces(notices: Notice[]): Record<string, Coords> {
  const [found, setFound] = useState<Record<string, Coords>>({});
  const todo = notices.filter((n) => n.latitude === undefined && n.lhRef && !cache.has(n.id));
  const key = todo.map((n) => n.id).join(',');

  useEffect(() => {
    if (!key) return;
    let alive = true;
    const queue = notices.filter((n) => key.split(',').includes(n.id));
    const worker = async () => {
      for (let n = queue.shift(); n; n = queue.shift()) {
        const q = placeQuery(n.title);
        const p = q ? await fetchNoticePlace(q, n.region) : null;
        cache.set(n.id, p ? { latitude: p.latitude, longitude: p.longitude } : null);
        if (p && alive) {
          const id = n.id;
          setFound((prev) => ({ ...prev, [id]: { latitude: p.latitude, longitude: p.longitude } }));
        }
      }
    };
    Promise.all(Array.from({ length: 6 }, worker)).catch(() => {});
    return () => {
      alive = false;
    };
    // key 가 바뀔 때만 (notices 배열 자체는 매번 새로 만들어져요)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // 이전에 찾아둔 결과도 함께
  const out: Record<string, Coords> = { ...found };
  for (const n of notices) {
    const c = cache.get(n.id);
    if (c) out[n.id] = c;
  }
  return out;
}

const complexCache = new Map<string, Coords | null>();

/** 실제 공고 단지들의 주소 → 좌표 (지도·로드뷰용). 좌표를 채운 단지 목록을 돌려줘요 */
export function useComplexCoords<T extends { id: string; address: string; latitude?: number; longitude?: number }>(
  complexes: T[] | undefined,
): T[] | undefined {
  const [, bump] = useState(0);
  const todo = (complexes ?? []).filter((c) => c.latitude === undefined && c.address && !complexCache.has(c.id));
  const key = todo.map((c) => c.id).join(',');
  useEffect(() => {
    if (!key) return;
    let alive = true;
    Promise.all(
      todo.map(async (c) => {
        const p = await fetchNoticePlace(c.address, '', 'address');
        complexCache.set(c.id, p ? { latitude: p.latitude, longitude: p.longitude } : null);
      }),
    ).then(() => alive && bump((x) => x + 1));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return complexes?.map((c) => {
    const p = complexCache.get(c.id);
    return p && c.latitude === undefined ? { ...c, ...p } : c;
  });
}
