/**
 * 백그라운드에서 주기적으로 새 공고를 확인하는 작업.
 * defineTask 는 앱 시작 시 전역 범위에서 실행되어야 하므로 루트 _layout 에서 import 합니다.
 */
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

import { fetchNotices } from '@/data/api';
import { checkNewNotices } from '@/lib/new-notice-alerts';

export const NEW_NOTICE_TASK = 'check-new-notices';
const INTERVAL_MINUTES = 6 * 60; // 최소 6시간 간격 (실제 주기는 OS 가 결정)

const supported = Platform.OS !== 'web';

if (supported) {
  TaskManager.defineTask(NEW_NOTICE_TASK, async () => {
    try {
      const { notices, source } = await fetchNotices();
      // 샘플 데이터는 바뀌지 않으므로 실제 API 결과일 때만 비교
      if (source === 'api') await checkNewNotices(notices);
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });
}

export async function setBackgroundCheck(enabled: boolean) {
  if (!supported) return;
  const registered = await TaskManager.isTaskRegisteredAsync(NEW_NOTICE_TASK);
  if (enabled && !registered) {
    const status = await BackgroundTask.getStatusAsync();
    if (status === BackgroundTask.BackgroundTaskStatus.Available) {
      await BackgroundTask.registerTaskAsync(NEW_NOTICE_TASK, { minimumInterval: INTERVAL_MINUTES });
    }
  } else if (!enabled && registered) {
    await BackgroundTask.unregisterTaskAsync(NEW_NOTICE_TASK);
  }
}
