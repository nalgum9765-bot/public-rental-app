import { useEffect, useState } from 'react';

import { fetchNoticeDetail, mergeNoticeDetail } from '@/data/api';
import type { Notice } from '@/data/notices';
import type { LhDetail } from '@/lib/lh-detail';

const cache = new Map<string, LhDetail | null>();

/** 공고 상세 화면용: LH 페이지에서 일정·단지·주택형을 받아 공고에 채워 넣어요 */
export function useNoticeDetail(notice: Notice | undefined): { notice: Notice | undefined; loading: boolean } {
  const id = notice?.id;
  const [detail, setDetail] = useState<LhDetail | null | undefined>(id ? cache.get(id) : undefined);
  useEffect(() => {
    if (!notice?.lhRef || cache.has(notice.id)) return;
    let alive = true;
    fetchNoticeDetail(notice).then((d) => {
      cache.set(notice.id, d);
      if (alive) setDetail(d);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  const d = id ? (cache.get(id) ?? detail) : undefined;
  return {
    notice: notice && d ? mergeNoticeDetail(notice, d) : notice,
    loading: Boolean(notice?.lhRef) && d === undefined && !cache.has(notice!.id),
  };
}
