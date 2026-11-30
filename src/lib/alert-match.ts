/** 새 공고 알림 조건 판정 (순수 함수 — 테스트 가능하도록 저장소/알림 코드와 분리) */
import type { HousingType, Notice, Region } from '@/data/notices';
import { getStatus } from '@/lib/date';

export type AlertFilter = { regions: Region[]; types: HousingType[] };

export function matchesAlert(notice: Notice, s: AlertFilter): boolean {
  return (
    getStatus(notice.applyStart, notice.applyEnd) !== 'closed' &&
    (s.regions.length === 0 || (s.regions as string[]).includes(notice.region)) &&
    (s.types.length === 0 || s.types.includes(notice.type))
  );
}

/** 순수 함수: 이전에 본 ID 목록과 비교해 조건에 맞는 새 공고를 고름 */
export function findNewMatches(notices: Notice[], seenIds: string[], s: AlertFilter): Notice[] {
  const seen = new Set(seenIds);
  return notices.filter((n) => !seen.has(n.id) && matchesAlert(n, s));
}

export function describeAlert(newOnes: Notice[]): { title: string; body: string } {
  const first = newOnes[0];
  const name = first.title.replace('[샘플] ', '');
  return {
    title: `새 임대주택 공고 ${newOnes.length}건 🏠`,
    body: newOnes.length === 1 ? `${first.region} · ${first.type} — ${name}` : `${name} 외 ${newOnes.length - 1}건`,
  };
}
