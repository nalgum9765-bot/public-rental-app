import type { Notice } from '@/data/notices';
import { daysUntil, parseDate, type NoticeStatus, noticeStatus } from '@/lib/date';

export const STATUS_ORDER: NoticeStatus[] = ['open', 'upcoming', 'closed'];

/** 접수중(마감 임박 순) → 접수예정(시작 빠른 순) → 마감(최근 마감 순) */
export function sortNotices(list: Notice[]): Notice[] {
  return [...list].sort((a, b) => {
    const sa = STATUS_ORDER.indexOf(noticeStatus(a));
    const sb = STATUS_ORDER.indexOf(noticeStatus(b));
    if (sa !== sb) return sa - sb;
    if (sa === 0) return parseDate(a.applyEnd).getTime() - parseDate(b.applyEnd).getTime();
    // 접수예정: 시작일을 아는 것 먼저(시작 빠른 순), 모르는 것(LH '공고중')은 마감 빠른 순
    if (sa === 1) {
      const ka = a.phase ? a.applyEnd : a.applyStart;
      const kb = b.phase ? b.applyEnd : b.applyStart;
      return Number(Boolean(a.phase)) - Number(Boolean(b.phase)) || parseDate(ka).getTime() - parseDate(kb).getTime();
    }
    return parseDate(b.applyEnd).getTime() - parseDate(a.applyEnd).getTime();
  });
}

export const isClosingSoon = (n: Notice) =>
  noticeStatus(n) === 'open' && daysUntil(n.applyEnd) <= 3;
