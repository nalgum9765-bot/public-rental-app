import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { fetchNotices, type NoticeSource } from '@/data/api';
import type { Notice } from '@/data/notices';
import { checkNewNotices } from '@/lib/new-notice-alerts';

type NoticesContextValue = {
  notices: Notice[];
  source: NoticeSource | null;
  error?: string;
  loading: boolean;
  /** 다시 불러오고 새 공고 알림 확인. 새로 발견한 관심 조건 공고 수 반환 */
  refresh: () => Promise<number>;
  getById: (id: string) => Notice | undefined;
};

const NoticesContext = createContext<NoticesContextValue | null>(null);

export function NoticesProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [source, setSource] = useState<NoticeSource | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await fetchNotices();
    setNotices(result.notices);
    setSource(result.source);
    setError(result.error);
    setLoading(false);
    if (result.source !== 'api') return 0;
    const found = await checkNewNotices(result.notices).catch(() => []);
    return found.length;
  }, []);

  useEffect(() => {
    // 마운트 시 1회 로드 (외부 데이터 구독)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const value = useMemo<NoticesContextValue>(
    () => ({
      notices,
      source,
      error,
      loading,
      refresh,
      getById: (id) => notices.find((n) => n.id === id),
    }),
    [notices, source, error, loading, refresh],
  );

  return <NoticesContext value={value}>{children}</NoticesContext>;
}

export function useNotices() {
  const ctx = use(NoticesContext);
  if (!ctx) throw new Error('useNotices must be used inside NoticesProvider');
  return ctx;
}
