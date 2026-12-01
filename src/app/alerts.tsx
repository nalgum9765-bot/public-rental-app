import { useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Card, Chip, PrimaryButton } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useNotices } from '@/context/notices';
import { useToast } from '@/context/toast';
import { HOUSING_TYPES, REGIONS, type HousingType, type Region } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { setBackgroundCheck } from '@/lib/background';
import {
  DEFAULT_ALERT_SETTINGS,
  loadAlertSettings,
  markAllSeen,
  matchesAlert,
  saveAlertSettings,
  type AlertSettings,
} from '@/lib/new-notice-alerts';
import { ensurePermission, notificationsSupported } from '@/lib/notifications';

function toggleIn<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export default function AlertsScreen() {
  const t = useTheme();
  const toast = useToast();
  const { notices, source, refresh } = useNotices();
  const [settings, setSettings] = useState<AlertSettings>(DEFAULT_ALERT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadAlertSettings().then((s) => {
      setSettings(s);
      setLoaded(true);
    });
  }, []);

  const update = async (next: AlertSettings) => {
    setSettings(next);
    await saveAlertSettings(next);
  };

  const setEnabled = async (enabled: boolean) => {
    if (enabled) {
      if (!(await ensurePermission())) {
        toast.show('알림 권한을 허용해야 새 공고 알림을 받을 수 있어요');
        return;
      }
      // 지금 있는 공고는 '이미 본 것'으로 처리 → 이후 새로 올라온 공고만 알림
      await markAllSeen(notices);
    }
    await update({ ...settings, enabled });
    await setBackgroundCheck(enabled).catch(() => {});
    toast.show(enabled ? '새 공고 알림을 켰어요' : '새 공고 알림을 껐어요');
  };

  const currentMatches = notices.filter((n) => matchesAlert(n, settings)).length;

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Card style={styles.row}>
        <View style={[styles.icon, { backgroundColor: settings.enabled ? t.primary : t.fill }]}>
          <Ionicons name="notifications" size={20} color={settings.enabled ? t.onPrimary : t.textTertiary} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[Type.subheading, { color: t.text }]}>새 공고 알림 받기</Text>
          <Text style={[Type.caption, { color: t.textTertiary }]}>아래 조건의 공고가 새로 올라오면 알려드려요</Text>
        </View>
        <Switch
          value={settings.enabled}
          disabled={!loaded || !notificationsSupported}
          onValueChange={setEnabled}
          trackColor={{ true: t.primary, false: t.border }}
        />
      </Card>

      {!notificationsSupported ? (
        <Text style={[Type.caption, styles.pad, { color: t.upcoming }]}>
          웹에서는 알림을 받을 수 없어요. 휴대폰 앱에서 설정해 주세요.
        </Text>
      ) : null}

      <Card style={styles.section}>
        <View>
          <Text style={[Type.heading, { color: t.text }]}>관심 지역</Text>
          <Text style={[Type.caption, { color: t.textTertiary }]}>선택하지 않으면 전국</Text>
        </View>
        <View style={styles.chips}>
          {REGIONS.map((r: Region) => (
            <Chip
              key={r}
              label={r}
              onCard
              selected={settings.regions.includes(r)}
              onPress={() => update({ ...settings, regions: toggleIn(settings.regions, r) })}
            />
          ))}
        </View>
      </Card>

      <Card style={styles.section}>
        <View>
          <Text style={[Type.heading, { color: t.text }]}>관심 유형</Text>
          <Text style={[Type.caption, { color: t.textTertiary }]}>선택하지 않으면 모든 유형</Text>
        </View>
        <View style={styles.chips}>
          {HOUSING_TYPES.map((h: HousingType) => (
            <Chip
              key={h}
              label={h}
              onCard
              selected={settings.types.includes(h)}
              onPress={() => update({ ...settings, types: toggleIn(settings.types, h) })}
            />
          ))}
        </View>
      </Card>

      <View style={[styles.matchBox, { backgroundColor: t.primarySoft }]}>
        <Text style={[Type.body, { color: t.primary }]}>
          지금 이 조건에 맞는 진행 중 공고 <Text style={{ fontFamily: Font.bold }}>{currentMatches}건</Text>
        </Text>
      </View>

      <PrimaryButton
        label="지금 새 공고 확인하기"
        variant="soft"
        icon="refresh"
        onPress={async () => {
          const found = await refresh();
          toast.show(found > 0 ? `새 공고 ${found}건을 찾았어요` : '새로 올라온 공고가 없어요');
        }}
      />

      <View style={[styles.pad, { gap: 4 }]}>
        <Text style={[Type.caption, { color: t.textTertiary }]}>
          · 앱을 열 때, 목록을 당겨 새로고침할 때, 그리고 백그라운드에서 몇 시간마다(휴대폰이 정한 주기) 확인해요.
        </Text>
        <Text style={[Type.caption, { color: t.textTertiary }]}>
          · 백그라운드 확인은 Expo Go에서는 동작하지 않고 개발 빌드/스토어 앱에서 동작해요.
        </Text>
        {source !== 'api' ? (
          <Text style={[Type.caption, { color: t.textTertiary }]}>
            · 지금은 샘플 데이터라 새 공고가 생기지 않아요. 실제 API를 연동하면 동작해요.
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: 48 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  section: { gap: Spacing.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  matchBox: { padding: Spacing.lg, borderRadius: Radius.lg },
  pad: { paddingHorizontal: Spacing.xs },
});
