import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Radius, Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** 아래에서 올라오는 시트 (바깥을 누르면 닫힘) */
export function Sheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="닫기" />
      <View style={[styles.sheet, { backgroundColor: t.card, paddingBottom: insets.bottom + Spacing.md }]}>
        <View style={[styles.handle, { backgroundColor: t.border }]} />
        {title ? <Text style={[Type.heading, styles.title, { color: t.text }]}>{title}</Text> : null}
        {children}
      </View>
    </Modal>
  );
}

/** 여러 선택지 중 하나를 고르는 아래 시트 (정렬, 지역 등) */
export function ChoiceSheet<T extends string>({
  visible,
  title,
  options,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: { value: T; label: string }[];
  value: T;
  onSelect: (v: T) => void;
  onClose: () => void;
}) {
  const t = useTheme();
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              onPress={() => {
                onSelect(o.value);
                onClose();
              }}
              style={({ pressed }) => [styles.option, pressed && { backgroundColor: t.pressed }]}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}>
              <Text style={[on ? Type.bodyStrong : Type.body, { color: on ? t.primary : t.text }]}>{o.label}</Text>
              {on ? <Ionicons name="checkmark" size={18} color={t.primary} /> : null}
            </Pressable>
          );
        })}
    </Sheet>
  );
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
    paddingTop: Spacing.sm,
  },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: Spacing.md },
  title: { paddingHorizontal: Spacing.page, marginBottom: Spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.page,
    height: 48,
  },
});
