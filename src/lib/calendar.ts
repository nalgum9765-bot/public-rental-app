import { createEventInCalendarAsync } from 'expo-calendar/legacy';

import { displayTitle, type Notice } from '@/data/notices';
import { parseDate } from '@/lib/date';
import type { ScheduleEvent } from '@/lib/schedule';

/** 휴대폰 기본 캘린더의 '일정 추가' 화면을 띄움 (권한 없이 사용자가 직접 저장) */
export async function addToCalendar(notice: Notice, e: ScheduleEvent): Promise<'saved' | 'canceled' | 'failed'> {
  const start = parseDate(e.date);
  const last = parseDate(e.end ?? e.date);
  try {
    const r = await createEventInCalendarAsync({
      title: `${e.label} · ${displayTitle(notice)}`,
      startDate: start,
      endDate: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1),
      allDay: true,
      notes: `${notice.provider} ${notice.type}\n${notice.url}`,
      url: notice.url,
    });
    return r.action === 'saved' || r.action === 'done' ? 'saved' : 'canceled';
  } catch {
    return 'failed';
  }
}
