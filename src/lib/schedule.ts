import { isSampleNotice, type Notice } from '@/data/notices';
import { daysUntil, parseDate } from '@/lib/date';

export type ScheduleEvent = {
  /** 알림·캘린더 구분용 (예: 'applyEnd') */
  key: 'announce' | 'applyStart' | 'applyEnd' | 'docs' | 'winner' | 'contract';
  label: string;
  /** 시작일 'YYYY-MM-DD' */
  date: string;
  /** 기간이면 마지막 날 */
  end?: string;
  /** 알림을 받을 수 있는 일정인지 (공고일은 이미 지난 일이라 제외) */
  remindable: boolean;
  /** 알림 문구 */
  remindText: string;
};

/** 공고 하나의 일정을 시간 순서로. 공고에 없는 일정은 빠짐 */
export function noticeSchedule(n: Notice): ScheduleEvent[] {
  const list: ScheduleEvent[] = [
    { key: 'announce', label: '공고일', date: n.announceDate, remindable: false, remindText: '' },
    // 목록 API만 있는 실제 공고는 시작일을 몰라서 빼고, 공고 페이지에서 시작일을 받으면 표시
    ...(isSampleNotice(n) || (n.lhRef && n.applyStart !== n.announceDate)
      ? [{ key: 'applyStart', label: '접수 시작', date: n.applyStart, remindable: true, remindText: '오늘 접수가 시작돼요' } as const]
      : []),
    { key: 'applyEnd', label: '접수 마감', date: n.applyEnd, remindable: true, remindText: '오늘 접수가 마감돼요' },
  ];
  if (n.docsStart)
    list.push({
      key: 'docs',
      label: '서류 제출',
      date: n.docsStart,
      end: n.docsEnd,
      remindable: true,
      remindText: '오늘부터 서류 제출 기간이에요 (서류 제출 대상자)',
    });
  if (n.winnerDate)
    list.push({ key: 'winner', label: '당첨자 발표', date: n.winnerDate, remindable: true, remindText: '오늘 당첨자가 발표돼요' });
  if (n.contractStart)
    list.push({
      key: 'contract',
      label: '계약',
      date: n.contractStart,
      end: n.contractEnd,
      remindable: true,
      remindText: '오늘부터 계약 기간이에요 (당첨자)',
    });
  return list.sort((a, b) => parseDate(a.date).getTime() - parseDate(b.date).getTime());
}

/** 아직 오지 않은 일정만 알림 가능 (당일 오전 9시 알림이므로 오늘까지) */
export const isUpcoming = (e: ScheduleEvent) => daysUntil(e.date) >= 0;
