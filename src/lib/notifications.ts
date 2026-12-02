import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import type { Notice } from '@/data/notices';
import { parseDate } from '@/lib/date';

const CHANNEL_ID = 'deadline';
const REMIND_HOUR = 9; // 마감 전날 오전 9시

export const notificationsSupported = Platform.OS !== 'web';

export function configureNotifications() {
  if (!notificationsSupported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: '접수 마감 알림',
      importance: AndroidImportance.HIGH,
    });
  }
}

export async function ensurePermission(): Promise<boolean> {
  if (!notificationsSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

/** 접수 마감 전날(또는 접수 시작 당일) 오전 알림을 예약. 예약할 시점이 이미 지났으면 null */
export async function scheduleDeadlineReminder(notice: Notice): Promise<string | null> {
  if (!notificationsSupported) return null;

  const end = parseDate(notice.applyEnd);
  const remindAt = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1, REMIND_HOUR);
  if (remindAt.getTime() <= Date.now()) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: '내일 접수 마감 ⏰',
      body: `${notice.title.replace('[샘플] ', '')} 신청이 내일 마감됩니다.`,
      data: { noticeId: notice.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: remindAt,
      channelId: CHANNEL_ID,
    },
  });
}

export async function cancelReminder(id: string) {
  if (!notificationsSupported) return;
  await Notifications.cancelScheduledNotificationAsync(id);
}

export type PermissionState = 'granted' | 'undetermined' | 'denied' | 'unsupported';

/** 현재 알림 권한 상태 (팝업 없이 확인만) */
export async function getPermissionState(): Promise<PermissionState> {
  if (!notificationsSupported) return 'unsupported';
  const p = await Notifications.getPermissionsAsync();
  if (p.granted) return 'granted';
  return p.canAskAgain ? 'undetermined' : 'denied';
}

/** 일정 당일 오전 9시 알림 (서류 제출·발표·계약 등). 이미 지난 시각이면 null */
export async function scheduleEventReminder(
  notice: Notice,
  event: { key: string; label: string; date: string; remindText: string },
): Promise<string | null> {
  if (!notificationsSupported) return null;
  const d = parseDate(event.date);
  const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), REMIND_HOUR);
  if (at.getTime() <= Date.now()) return null;
  return Notifications.scheduleNotificationAsync({
    content: {
      title: `${event.label} 📅`,
      body: `${notice.title.replace('[샘플] ', '')} · ${event.remindText}`,
      data: { noticeId: notice.id },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID },
  });
}
