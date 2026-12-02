import { createContext, use, useCallback, useMemo, type ReactNode } from 'react';

import { usePermission } from '@/context/permission';
import type { Notice } from '@/data/notices';
import type { Place } from '@/data/places';
import { usePersisted } from '@/hooks/use-persisted';
import { cancelReminder, notificationsSupported, scheduleEventReminder } from '@/lib/notifications';
import type { ScheduleEvent } from '@/lib/schedule';

/** 내 신청 진행 단계 */
export const STAGES = {
  applied: { label: '신청 완료', emoji: '📝' },
  docs: { label: '서류 제출함', emoji: '📂' },
  reserve: { label: '예비 입주자', emoji: '⏳' },
  won: { label: '당첨', emoji: '🎉' },
  contracted: { label: '계약 완료', emoji: '🏠' },
  lost: { label: '미당첨', emoji: '🙁' },
} as const;
export type Stage = keyof typeof STAGES;

export type Application = { notice: Notice; stage: Stage; memo: string; updatedAt: number };

type MyContextValue = {
  // 서류 체크리스트: noticeId → 준비한 서류 id
  docsDone: (noticeId: string) => string[];
  toggleDoc: (noticeId: string, docId: string) => void;
  // 신청 기록
  applications: Application[];
  applicationOf: (noticeId: string) => Application | undefined;
  setApplication: (notice: Notice, stage: Stage | null, memo?: string) => void;
  // 일정 알림: `${noticeId}:${eventKey}` → 예약된 알림 id
  hasAlarm: (noticeId: string, key: string) => boolean;
  toggleAlarm: (notice: Notice, e: ScheduleEvent) => Promise<string>;
  // 출퇴근 기준 장소
  place: Place | null;
  setPlace: (p: Place | null) => void;
};

const MyContext = createContext<MyContextValue | null>(null);

/** 서류 체크·신청 기록·일정 알림·출퇴근 장소처럼 이 기기에만 저장되는 '내 정보' */
export function MyProvider({ children }: { children: ReactNode }) {
  const [docs, updateDocs] = usePersisted<Record<string, string[]>>('docs:v1', {});
  const [apps, updateApps] = usePersisted<Record<string, Application>>('applications:v1', {});
  const [alarms, updateAlarms] = usePersisted<Record<string, string>>('alarms:v1', {});
  const [place, updatePlace] = usePersisted<Place | null>('place:v1', null);
  const { askForReminders } = usePermission();

  const toggleDoc = useCallback(
    (noticeId: string, docId: string) =>
      updateDocs((prev) => {
        const cur = prev[noticeId] ?? [];
        return { ...prev, [noticeId]: cur.includes(docId) ? cur.filter((d) => d !== docId) : [...cur, docId] };
      }),
    [updateDocs],
  );

  const setApplication = useCallback(
    (notice: Notice, stage: Stage | null, memo?: string) =>
      updateApps((prev) => {
        if (!stage) {
          const { [notice.id]: _removed, ...rest } = prev;
          return rest;
        }
        return {
          ...prev,
          [notice.id]: { notice, stage, memo: memo ?? prev[notice.id]?.memo ?? '', updatedAt: Date.now() },
        };
      }),
    [updateApps],
  );

  const toggleAlarm = useCallback(
    async (notice: Notice, e: ScheduleEvent) => {
      const k = `${notice.id}:${e.key}`;
      if (alarms[k]) {
        await cancelReminder(alarms[k]).catch(() => {});
        updateAlarms(({ [k]: _removed, ...rest }) => rest);
        return `${e.label} 알림을 껐어요`;
      }
      if (!notificationsSupported) return '알림은 휴대폰 앱에서 받을 수 있어요';
      if (!(await askForReminders())) return '알림이 꺼져 있어요 (휴대폰 설정에서 켜주세요)';
      const id = await scheduleEventReminder(notice, e).catch(() => null);
      if (!id) return '이미 지난 일정이라 알림을 걸 수 없어요';
      updateAlarms((prev) => ({ ...prev, [k]: id }));
      return `${e.label} 당일 오전 9시에 알려드릴게요`;
    },
    [alarms, updateAlarms, askForReminders],
  );

  const value = useMemo<MyContextValue>(
    () => ({
      docsDone: (id) => docs[id] ?? [],
      toggleDoc,
      applications: Object.values(apps).sort((a, b) => b.updatedAt - a.updatedAt),
      applicationOf: (id) => apps[id],
      setApplication,
      hasAlarm: (id, key) => Boolean(alarms[`${id}:${key}`]),
      toggleAlarm,
      place,
      setPlace: (p) => updatePlace(() => p),
    }),
    [docs, toggleDoc, apps, setApplication, alarms, toggleAlarm, place, updatePlace],
  );
  return <MyContext value={value}>{children}</MyContext>;
}

export function useMy() {
  const ctx = use(MyContext);
  if (!ctx) throw new Error('useMy must be used inside MyProvider');
  return ctx;
}
