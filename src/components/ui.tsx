import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { Radius, Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, type NoticeStatus } from '@/lib/date';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** 눌렀을 때 살짝 작아지는 공통 버튼 피드백 */
export function pressScale(pressed: boolean): ViewStyle {
  return { transform: [{ scale: pressed ? 0.98 : 1 }], opacity: pressed ? 0.9 : 1 };
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
  count,
  onCard,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  count?: number;
  /** 흰 카드 위에 놓일 때: 선택 안 된 칩을 회색으로 */
  onCard?: boolean;
}) {
  const t = useTheme();
  const idleBg = onCard ? t.fill : t.card;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, { backgroundColor: selected ? t.text : idleBg }, pressScale(pressed)]}>
      {icon ? <Ionicons name={icon} size={15} color={selected ? t.background : t.textSecondary} /> : null}
      <Text style={[Type.captionStrong, { color: selected ? t.background : t.textSecondary }]}>{label}</Text>
      {count ? (
        <View style={[styles.chipCount, { backgroundColor: t.primary }]}>
          <Text style={[Type.tiny, { color: t.onPrimary }]}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/** 여러 개 중 하나를 고르는 칸 나눔 버튼 (iOS 세그먼트 스타일) */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={[styles.segment, { backgroundColor: t.fill }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[styles.segmentItem, active && [styles.segmentActive, { backgroundColor: t.card }]]}>
            <Text style={[Type.captionStrong, { color: active ? t.text : t.textTertiary }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatusBadge({ status }: { status: NoticeStatus }) {
  const t = useTheme();
  const [bg, fg] = {
    open: [t.openSoft, t.open],
    upcoming: [t.upcomingSoft, t.upcoming],
    closed: [t.closedSoft, t.closed],
  }[status];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      {status === 'open' ? <View style={[styles.dot, { backgroundColor: fg }]} /> : null}
      <Text style={[Type.tiny, { color: fg }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

export function Tag({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'neutral' }) {
  const t = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: tone === 'primary' ? t.primarySoft : t.fill }]}>
      <Text style={[Type.tiny, { color: tone === 'primary' ? t.primary : t.textSecondary }]}>{label}</Text>
    </View>
  );
}

export function Card({ style, ...props }: ViewProps) {
  const t = useTheme();
  return <View style={[styles.card, { backgroundColor: t.card }, style]} {...props} />;
}

export function SectionTitle({ children, right }: { children: string; right?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.sectionRow}>
      <Text style={[Type.heading, { color: t.text }]}>{children}</Text>
      {right}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  icon,
  style,
  variant = 'filled',
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  variant?: 'filled' | 'soft';
}) {
  const t = useTheme();
  const filled = variant === 'filled';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: filled ? (pressed ? t.primaryPressed : t.primary) : t.primarySoft },
        pressScale(pressed),
        style,
      ]}>
      {icon ? <Ionicons name={icon} size={18} color={filled ? t.onPrimary : t.primary} /> : null}
      <Text style={[Type.subheading, { color: filled ? t.onPrimary : t.primary }]}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({
  icon = 'file-tray-outline',
  title,
  description,
}: {
  icon?: IconName;
  title: string;
  description?: string;
}) {
  const t = useTheme();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: t.fill }]}>
        <Ionicons name={icon} size={28} color={t.textTertiary} />
      </View>
      <Text style={[Type.subheading, { color: t.text }]}>{title}</Text>
      {description ? (
        <Text style={[Type.caption, { color: t.textTertiary, textAlign: 'center' }]}>{description}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: Radius.pill,
  },
  chipCount: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  segment: { flexDirection: 'row', borderRadius: Radius.md, padding: 3 },
  segmentItem: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  segmentActive: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    height: 22,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  dot: { width: 5, height: 5, borderRadius: 3 },
  card: { borderRadius: Radius.lg, padding: Spacing.xl },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  button: {
    height: 54,
    borderRadius: Radius.md,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { alignItems: 'center', paddingVertical: 56, paddingHorizontal: Spacing.xl, gap: 8 },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
});
