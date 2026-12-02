import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Radius, Spacing, Type } from '@/constants/theme';
import { Mascot, type MascotPose } from '@/components/mascot';
import { useTheme } from '@/hooks/use-theme';
import { STATUS_LABEL, type NoticeStatus } from '@/lib/date';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** 버튼을 눌렀을 때 살짝 작아지는 피드백 */
export function pressScale(pressed: boolean): ViewStyle {
  return { transform: [{ scale: pressed ? 0.97 : 1 }] };
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
  count,
  floating,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  count?: number;
  /** 지도 위처럼 배경 위에 떠 있을 때: 흰 바탕 + 그림자 */
  floating?: boolean;
  /** (이전 호환용, 지금은 기본이 회색) */
  onCard?: boolean;
}) {
  const t = useTheme();
  const idleBg = floating ? t.card : t.fill;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: selected ? t.text : idleBg },
        floating && styles.floating,
        pressScale(pressed),
      ]}>
      {icon ? <Ionicons name={icon} size={15} color={selected ? t.background : t.textSecondary} /> : null}
      <Text style={[Type.captionStrong, { color: selected ? t.background : t.textSecondary }]}>{label}</Text>
      {count ? (
        <View style={[styles.chipCount, { backgroundColor: t.brand }]}>
          <Text style={[Type.tiny, { color: t.onBrand }]}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/** 여러 개 중 하나를 고르는 칸 나눔 버튼 */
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
    open: [t.accent, t.onAccent],
    upcoming: [t.upcomingSoft, t.upcoming],
    closed: [t.closedSoft, t.closed],
  }[status];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[Type.tiny, { color: fg }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

export function Tag({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'neutral' }) {
  const t = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: tone === 'primary' ? t.primarySoft : t.fill }]}>
      <Text style={[Type.tiny, { color: tone === 'primary' ? t.primary : t.textTertiary }]}>{label}</Text>
    </View>
  );
}

/** 옅은 회색 박스 (흰 화면 위에서 정보를 묶을 때) */
export function Card({ style, ...props }: ViewProps) {
  const t = useTheme();
  return <View style={[styles.card, { backgroundColor: t.subtle }, style]} {...props} />;
}

/** 구역을 나누는 굵은 회색 띠 */
export function Divider({ thin }: { thin?: boolean }) {
  const t = useTheme();
  return thin ? (
    <View style={[styles.thin, { backgroundColor: t.border }]} />
  ) : (
    <View style={[styles.thick, { backgroundColor: t.divider }]} />
  );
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

/** 한 줄짜리 목록 항목: 왼쪽 아이콘 · 제목/설명 · 오른쪽(값 또는 화살표) */
export function ListRow({
  icon,
  iconColor,
  iconBg,
  title,
  description,
  right,
  onPress,
  chevron = Boolean(onPress),
  compact,
}: {
  /** 줄 높이를 줄인 목록 (MY 메뉴처럼 여러 줄이 이어질 때) */
  compact?: boolean;
  icon?: IconName;
  iconColor?: string;
  iconBg?: string;
  title: string;
  description?: string;
  right?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
}) {
  const t = useTheme();
  const content = (
    <>
      {icon ? (
        <View style={[styles.rowIcon, compact && styles.rowIconCompact, { backgroundColor: iconBg ?? t.fill }]}>
          <Ionicons name={icon} size={compact ? 17 : 20} color={iconColor ?? t.textSecondary} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[Type.bodyStrong, { color: t.text }]}>{title}</Text>
        {description ? <Text style={[Type.caption, { color: t.textTertiary }]}>{description}</Text> : null}
      </View>
      {right}
      {chevron ? <Ionicons name="chevron-forward" size={18} color={t.textTertiary} /> : null}
    </>
  );
  const rowStyle = [styles.row, compact && styles.rowCompact];
  if (!onPress) return <View style={rowStyle}>{content}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [...rowStyle, pressed && { backgroundColor: t.pressed }]}>
      {content}
    </Pressable>
  );
}

/** 왼쪽 이름 · 오른쪽 값 (상세 정보 표) */
export function InfoRow({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={styles.info}>
      <Text style={[Type.body, { color: t.textTertiary }]}>{label}</Text>
      <Text style={[Type.bodyStrong, styles.infoValue, { color: t.text }]}>{value}</Text>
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
  variant?: 'filled' | 'soft' | 'gray';
}) {
  const t = useTheme();
  const colors = {
    filled: { bg: t.brand, bgPressed: t.brandPressed, fg: t.onBrand },
    soft: { bg: t.primarySoft, bgPressed: t.primarySoft, fg: t.primary },
    gray: { bg: t.fill, bgPressed: t.pressed, fg: t.textSecondary },
  }[variant];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? colors.bgPressed : colors.bg },
        pressScale(pressed),
        style,
      ]}>
      {icon ? <Ionicons name={icon} size={19} color={colors.fg} /> : null}
      <Text style={[Type.subheading, { color: colors.fg }]}>{label}</Text>
    </Pressable>
  );
}

/** 화면 맨 아래 고정 버튼 영역 */
export function BottomCTA({ children }: { children: ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.cta, { backgroundColor: t.background, paddingBottom: insets.bottom + 12 }]}>{children}</View>
  );
}

export function EmptyState({
  emoji = '📭',
  mascot,
  title,
  description,
}: {
  emoji?: string;
  /** 캐릭터 포즈 (있으면 이모지 대신) */
  mascot?: MascotPose;
  title: string;
  description?: string;
  icon?: IconName;
}) {
  const t = useTheme();
  return (
    <View style={styles.empty}>
      {mascot ? <Mascot pose={mascot} width={150} /> : <Text style={styles.emoji}>{emoji}</Text>}
      <Text style={[Type.subheading, { color: t.text }]}>{title}</Text>
      {description ? (
        <Text style={[Type.body, { color: t.textTertiary, textAlign: 'center' }]}>{description}</Text>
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
  floating: {
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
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
  segmentItem: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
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
  card: { borderRadius: Radius.lg, padding: Spacing.xl },
  thick: { height: 12 },
  thin: { height: StyleSheet.hairlineWidth, marginHorizontal: Spacing.page },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.page,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.page,
    paddingVertical: 14,
  },
  rowIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  rowCompact: { paddingVertical: 9, gap: Spacing.md },
  rowIconCompact: { width: 34, height: 34, borderRadius: 17 },
  info: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.page,
    paddingVertical: 8,
  },
  infoValue: { flexShrink: 1, textAlign: 'right' },
  button: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cta: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.page - 4,
    paddingTop: 10,
  },
  empty: { alignItems: 'center', paddingVertical: 64, paddingHorizontal: Spacing.page, gap: 8 },
  emoji: { fontSize: 44, marginBottom: 6 },
  skRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginLeft: Spacing.page,
    paddingRight: Spacing.page,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});

/** 불러오는 중 자리 표시 (회색 상자) */
export function Skeleton({
  width,
  height,
  radius = 8,
  style,
}: {
  width: number | `${number}%`;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return <View style={[{ width, height, borderRadius: radius, backgroundColor: t.fill }, style]} />;
}

/** 목록 한 줄 모양의 자리 표시 */
export function RowSkeleton() {
  const t = useTheme();
  return (
    <View style={[styles.skRow, { borderBottomColor: t.border }]}>
      <View style={{ flex: 1, gap: 6 }}>
        <Skeleton width={90} height={12} />
        <Skeleton width="80%" height={16} />
        <Skeleton width="60%" height={12} />
      </View>
      <Skeleton width={40} height={18} />
    </View>
  );
}
