import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Notice } from '@/data/notices';
import {
  cancelReminder,
  ensurePermission,
  notificationsSupported,
  scheduleDeadlineReminder,
} from '@/lib/notifications';

const STORAGE_KEY = 'favorites:v2';

/** noticeId → 저장 당시 공고 + 예약된 알림 id (API 목록에서 사라져도 보이도록 공고를 함께 저장) */
type FavoriteMap = Record<string, { notice: Notice; reminderId: string | null }>;

type FavoritesContextValue = {
  ids: string[];
  saved: Notice[];
  isFavorite: (id: string) => boolean;
  hasReminder: (id: string) => boolean;
  /** 저장/해제 토글. 저장 시 마감 알림 예약을 시도하고 결과 메시지를 돌려줌 */
  toggle: (notice: Notice) => Promise<string>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [map, setMap] = useState<FavoriteMap>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setMap(JSON.parse(raw)))
      .catch(() => {});
  }, []);

  const persist = useCallback((next: FavoriteMap) => {
    setMap(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const toggle = useCallback(
    async (notice: Notice) => {
      if (notice.id in map) {
        const reminderId = map[notice.id].reminderId;
        if (reminderId) await cancelReminder(reminderId).catch(() => {});
        const { [notice.id]: _removed, ...rest } = map;
        persist(rest);
        return '관심공고에서 삭제했어요';
      }

      let reminderId: string | null = null;
      let message = '관심공고에 저장했어요';
      try {
        if (!notificationsSupported) {
          // 웹: 알림 미지원 → 저장만
        } else if (await ensurePermission()) {
          reminderId = await scheduleDeadlineReminder(notice);
          if (reminderId) message += ' · 마감 전날 오전 9시에 알려드릴게요';
        } else {
          message += ' (알림 권한이 없어 마감 알림은 꺼져 있어요)';
        }
      } catch {
        // 알림 실패해도 저장은 유지
      }
      persist({ ...map, [notice.id]: { notice, reminderId } });
      return message;
    },
    [map, persist],
  );

  const value = useMemo<FavoritesContextValue>(
    () => ({
      ids: Object.keys(map),
      saved: Object.values(map).map((f) => f.notice),
      isFavorite: (id) => id in map,
      hasReminder: (id) => Boolean(map[id]?.reminderId),
      toggle,
    }),
    [map, toggle],
  );

  return <FavoritesContext value={value}>{children}</FavoritesContext>;
}

export function useFavorites() {
  const ctx = use(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside FavoritesProvider');
  return ctx;
}
