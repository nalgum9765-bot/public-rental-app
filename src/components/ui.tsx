import { Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, type NoticeStatus } from '@/lib/date';

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? t.primary : t.card,
          borderColor: selected ? t.primary : t.border,
        },
      ]}>
      <Text style={[styles.chipText, { color: selected ? '#fff' : t.text }]}>{label}</Text>
    </Pressable>
  );
}

export function StatusBadge({ status }: { status: NoticeStatus }) {
  const t = useTheme();
  const colors = {
    open: [t.openSoft, t.open],
    upcoming: [t.upcomingSoft, t.upcoming],
    closed: [t.closedSoft, t.closed],
  }[status];
  return (
    <View style={[styles.badge, { backgroundColor: colors[0] }]}>
      <Text style={[styles.badgeText, { color: colors[1] }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

export function Tag({ label }: { label: string }) {
  const t = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: t.primarySoft }]}>
      <Text style={[styles.badgeText, { color: t.primary }]}>{label}</Text>
    </View>
  );
}

export function Card({ style, ...props }: ViewProps) {
  const t = useTheme();
  return (
    <View
      style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, style]}
      {...props}
    />
  );
}

export function SectionTitle({ children }: { children: string }) {
  const t = useTheme();
  return <Text style={[styles.sectionTitle, { color: t.text }]}>{children}</Text>;
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  const t = useTheme();
  return (
    <View style={styles.empty}>
      <Text style={[styles.emptyTitle, { color: t.text }]}>{title}</Text>
      {description ? (
        <Text style={[styles.emptyDesc, { color: t.textSecondary }]}>{description}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  chipText: { fontSize: 14, fontWeight: '600' },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 12, fontWeight: '700' },
  card: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.lg,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: Spacing.sm },
  empty: { alignItems: 'center', paddingVertical: 64, paddingHorizontal: Spacing.xl, gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptyDesc: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
