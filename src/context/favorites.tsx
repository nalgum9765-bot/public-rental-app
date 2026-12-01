import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { usePermission } from '@/context/permission';
import type { Notice } from '@/data/notices';
import { getStatus } from '@/lib/date';
import { cancelReminder, notificationsSupported, scheduleDeadlineReminder } from '@/lib/notifications';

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
  /** 알림을 켠 뒤, 알림 없이 저장된 공고들에 마감 알림을 예약. 예약한 개수 반환 */
  rescheduleMissing: () => Promise<number>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [map, setMap] = useState<FavoriteMap>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setMap(JSON.parse(raw)))
      .catch(() => {});
  }, []);

  const { askForReminders } = usePermission();
  /** 항상 최신 목록 기준으로 바꾸고 저장 (알림 팝업을 기다리는 사이 다른 변경이 있어도 안전) */
  const update = useCallback((fn: (prev: FavoriteMap) => FavoriteMap) => {
    setMap((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const toggle = useCallback(
    async (notice: Notice) => {
      if (notice.id in map) {
        const reminderId = map[notice.id].reminderId;
        if (reminderId) await cancelReminder(reminderId).catch(() => {});
        update(({ [notice.id]: _removed, ...rest }) => rest);
        return '관심공고에서 삭제했어요';
      }

      // 먼저 저장(하트가 바로 채워지게) → 그다음 알림 여부를 묻고 예약
      update((prev) => ({ ...prev, [notice.id]: { notice, reminderId: null } }));
      if (!notificationsSupported) return '관심공고에 저장했어요';
      try {
        if (await askForReminders()) {
          const reminderId = await scheduleDeadlineReminder(notice);
          update((prev) => (prev[notice.id] ? { ...prev, [notice.id]: { notice, reminderId } } : prev));
          return reminderId
            ? '저장했어요 · 마감 전날 오전 9시에 알려드릴게요'
            : '저장했어요 · 마감이 너무 가까워 알림은 없어요';
        }
        return '저장했어요 · 알림은 꺼져 있어요 (관심공고 탭에서 켤 수 있어요)';
      } catch {
        return '관심공고에 저장했어요';
      }
    },
    [map, update, askForReminders],
  );

  const rescheduleMissing = useCallback(async () => {
    const scheduled: Record<string, string> = {};
    for (const [id, f] of Object.entries(map)) {
      if (f.reminderId || getStatus(f.notice.applyStart, f.notice.applyEnd) === 'closed') continue;
      const reminderId = await scheduleDeadlineReminder(f.notice).catch(() => null);
      if (reminderId) scheduled[id] = reminderId;
    }
    const count = Object.keys(scheduled).length;
    if (count) {
      update((prev) => {
        const next = { ...prev };
        for (const [id, rid] of Object.entries(scheduled)) if (next[id]) next[id] = { ...next[id], reminderId: rid };
        return next;
      });
    }
    return count;
  }, [map, update]);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      ids: Object.keys(map),
      saved: Object.values(map).map((f) => f.notice),
      isFavorite: (id) => id in map,
      hasReminder: (id) => Boolean(map[id]?.reminderId),
      toggle,
      rescheduleMissing,
    }),
    [map, toggle, rescheduleMissing],
  );

  return <FavoritesContext value={value}>{children}</FavoritesContext>;
}

export function useFavorites() {
  const ctx = use(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside FavoritesProvider');
  return ctx;
}
