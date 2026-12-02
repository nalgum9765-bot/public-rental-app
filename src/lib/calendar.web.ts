import { displayTitle, type Notice } from '@/data/notices';
import { parseDate, toDateString } from '@/lib/date';
import type { ScheduleEvent } from '@/lib/schedule';

const ymd = (d: Date) => toDateString(d).replaceAll('-', '');
const esc = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

/** 웹: .ics 파일을 내려받아 캘린더 앱에서 열 수 있게 함 */
export async function addToCalendar(notice: Notice, e: ScheduleEvent): Promise<'saved' | 'canceled' | 'failed'> {
  try {
    const last = parseDate(e.end ?? e.date);
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//public-rental-app//KO',
      'BEGIN:VEVENT',
      `UID:${notice.id}-${e.key}@public-rental-app`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;VALUE=DATE:${ymd(parseDate(e.date))}`,
      `DTEND;VALUE=DATE:${ymd(new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1))}`,
      `SUMMARY:${esc(`${e.label} · ${displayTitle(notice)}`)}`,
      `DESCRIPTION:${esc(`${notice.provider} ${notice.type}\n${notice.url}`)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `${notice.id}-${e.key}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return 'saved';
  } catch {
    return 'failed';
  }
}
