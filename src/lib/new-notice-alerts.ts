/**
 * 관심 지역·유형에 새 공고가 올라오면 알려주는 기능.
 *
 * 동작: 공고를 불러올 때마다(앱 실행·새로고침·백그라운드 작업) 이전에 본 공고 ID 와 비교해
 * 새로 생긴 공고 중 조건에 맞는 것이 있으면 로컬 알림을 띄웁니다. 서버 푸시 없이 동작하는 대신
 * 백그라운드 실행 주기는 OS 가 정합니다 (iOS 는 하루 몇 번 수준일 수 있음).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

import type { HousingType, Notice, Region } from '@/data/notices';
import { describeAlert, findNewMatches } from '@/lib/alert-match';
import { notificationsSupported } from '@/lib/notifications';

export { describeAlert, findNewMatches, matchesAlert } from '@/lib/alert-match';

const SETTINGS_KEY = 'alerts:settings:v1';
const SEEN_KEY = 'alerts:seen:v1';

export type AlertSettings = {
  enabled: boolean;
  regions: Region[]; // 비어 있으면 전국
  types: HousingType[]; // 비어 있으면 모든 유형
};

export const DEFAULT_ALERT_SETTINGS: AlertSettings = { enabled: false, regions: [], types: [] };

export async function loadAlertSettings(): Promise<AlertSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_ALERT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_ALERT_SETTINGS;
  } catch {
    return DEFAULT_ALERT_SETTINGS;
  }
}

export async function saveAlertSettings(settings: AlertSettings) {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/** 현재 공고 전체를 '이미 본 것'으로 기록 (알림을 켤 때 기존 공고로 알림 폭탄이 오지 않게) */
export async function markAllSeen(notices: Notice[]) {
  await AsyncStorage.setItem(SEEN_KEY, JSON.stringify(notices.map((n) => n.id)));
}

/** 새 공고를 확인하고 있으면 알림. 처음 실행이면 기준점만 저장. 새로 찾은 공고를 반환 */
export async function checkNewNotices(notices: Notice[]): Promise<Notice[]> {
  const settings = await loadAlertSettings();
  if (!settings.enabled || notices.length === 0) return [];

  const raw = await AsyncStorage.getItem(SEEN_KEY);
  if (raw === null) {
    await markAllSeen(notices);
    return [];
  }

  const seenIds: string[] = JSON.parse(raw);
  const newOnes = findNewMatches(notices, seenIds, settings);
  // 본 목록은 계속 누적 (최근 500개만 유지)
  const merged = Array.from(new Set([...seenIds, ...notices.map((n) => n.id)])).slice(-500);
  await AsyncStorage.setItem(SEEN_KEY, JSON.stringify(merged));

  if (newOnes.length > 0 && notificationsSupported) {
    const perm = await Notifications.getPermissionsAsync();
    if (perm.granted) {
      await Notifications.scheduleNotificationAsync({
        content: { ...describeAlert(newOnes), data: { noticeId: newOnes[0].id } },
        trigger: null, // 즉시
      });
    }
  }
  return newOnes;
}
