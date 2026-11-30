import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

/** 알림을 눌러 앱이 열리면 해당 공고 상세로 이동 (앱이 꺼져 있던 경우 포함) */
export function NotificationRouter() {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const noticeId = response.notification.request.content.data?.noticeId;
    if (typeof noticeId === 'string') {
      router.push({ pathname: '/notice/[id]', params: { id: noticeId } });
    }
    // 같은 알림으로 다시 이동하지 않도록 처리 완료 표시
    Notifications.clearLastNotificationResponse();
  }, [response]);

  return null;
}
