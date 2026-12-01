import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ensurePermission, getPermissionState, type PermissionState } from '@/lib/notifications';

const LATER_KEY = 'notif:later'; // '나중에'를 누른 시각
const LATER_DAYS = 7;

type PermissionContextValue = {
  state: PermissionState;
  /** 마감 알림을 예약해도 되는지. 아직 안 물어봤으면 앱 설명 화면 → 시스템 팝업 순서로 물어봄 */
  askForReminders: () => Promise<boolean>;
  /** '알림 켜기' 버튼: 다시 물을 수 있으면 시스템 팝업, 아니면 휴대폰 설정 화면 */
  enable: () => Promise<boolean>;
};

const PermissionContext = createContext<PermissionContextValue | null>(null);

export function PermissionProvider({ children }: { children: ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<PermissionState>('unsupported');
  const [prompting, setPrompting] = useState(false);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const refresh = useCallback(async () => {
    const next = await getPermissionState().catch(() => 'unsupported' as const);
    setState(next);
    return next;
  }, []);

  // 설정 앱에서 권한을 바꾸고 돌아오면 다시 확인
  useEffect(() => {
    getPermissionState()
      .then(setState)
      .catch(() => {});
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => sub.remove();
  }, [refresh]);

  const askForReminders = useCallback(async () => {
    const current = await refresh();
    if (current === 'granted') return true;
    if (current !== 'undetermined') return false;
    const later = Number(await AsyncStorage.getItem(LATER_KEY).catch(() => null)) || 0;
    if (Date.now() - later < LATER_DAYS * 86400000) return false;
    setPrompting(true);
    return new Promise<boolean>((resolve) => (resolver.current = resolve));
  }, [refresh]);

  const answer = useCallback(
    async (yes: boolean) => {
      setPrompting(false);
      let ok = false;
      if (yes) {
        ok = await ensurePermission().catch(() => false);
        await refresh();
      } else {
        AsyncStorage.setItem(LATER_KEY, String(Date.now())).catch(() => {});
      }
      resolver.current?.(ok);
      resolver.current = null;
    },
    [refresh],
  );

  const enable = useCallback(async () => {
    const current = await refresh();
    if (current === 'granted') return true;
    if (current === 'undetermined') {
      const ok = await ensurePermission().catch(() => false);
      await refresh();
      return ok;
    }
    if (current === 'denied') Linking.openSettings().catch(() => {});
    return false;
  }, [refresh]);

  const value = useMemo(() => ({ state, askForReminders, enable }), [state, askForReminders, enable]);

  return (
    <PermissionContext value={value}>
      {children}
      <Modal visible={prompting} transparent animationType="fade" onRequestClose={() => answer(false)}>
        <Pressable style={styles.backdrop} onPress={() => answer(false)} accessibilityLabel="나중에" />
        <View style={[styles.sheet, { backgroundColor: t.card, paddingBottom: insets.bottom + Spacing.lg }]}>
          <Text style={styles.emoji}>🔔</Text>
          <Text style={[Type.title, { color: t.text }]}>마감 전날 알려드릴까요?</Text>
          <Text style={[Type.body, { color: t.textSecondary, marginTop: 6 }]}>
            저장한 공고의 접수 마감 하루 전 오전 9시에 알림을 보내드려요. 휴대폰 설정에서 언제든 끌 수 있어요.
          </Text>
          <View style={styles.row}>
            <PrimaryButton label="나중에" variant="gray" onPress={() => answer(false)} style={{ flex: 1 }} />
            <PrimaryButton label="알림 받기" onPress={() => answer(true)} style={{ flex: 2 }} />
          </View>
        </View>
      </Modal>
    </PermissionContext>
  );
}

export function usePermission() {
  const ctx = use(PermissionContext);
  if (!ctx) throw new Error('usePermission must be used inside PermissionProvider');
  return ctx;
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  emoji: { fontSize: 36, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xl },
});
