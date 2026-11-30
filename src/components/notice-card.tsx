import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, StatusBadge, Tag } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';
import { useToast } from '@/context/toast';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { dDayLabel, formatDate, getStatus } from '@/lib/date';

export function formatMoney(range: [number, number]): string {
  const fmt = (v: number) =>
    v >= 10000 ? `${(v / 10000).toFixed(v % 10000 === 0 ? 0 : 1)}억` : `${v.toLocaleString()}만`;
  if (range[0] === range[1]) return `${fmt(range[0])}원`;
  return `${fmt(range[0])}~${fmt(range[1])}원`;
}

export function NoticeCard({ notice }: { notice: Notice }) {
  const t = useTheme();
  const { isFavorite, toggle } = useFavorites();
  const toast = useToast();
  const status = getStatus(notice.applyStart, notice.applyEnd);
  const saved = isFavorite(notice.id);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/notice/[id]', params: { id: notice.id } })}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.badges}>
            <StatusBadge status={status} />
            <Tag label={notice.type} />
            <Text style={[styles.provider, { color: t.textSecondary }]}>{notice.provider}</Text>
          </View>
          <Pressable
            hitSlop={12}
            accessibilityLabel={saved ? '관심공고 해제' : '관심공고 저장'}
            onPress={async () => toast.show(await toggle(notice))}>
            <Ionicons name={saved ? 'heart' : 'heart-outline'} size={22} color={saved ? t.danger : t.textSecondary} />
          </Pressable>
        </View>

        <Text style={[styles.title, { color: t.text }]} numberOfLines={2}>
          {notice.title}
        </Text>
        <Text style={[styles.meta, { color: t.textSecondary }]} numberOfLines={1}>
          {notice.address}
          {notice.units ? ` · ${notice.units.toLocaleString()}호` : ''}
        </Text>

        <View style={[styles.footer, { borderTopColor: t.border }]}>
          <Text style={[styles.meta, { color: t.textSecondary }]}>
            접수 {formatDate(notice.applyStart)} ~ {formatDate(notice.applyEnd)}
          </Text>
          <Text
            style={[
              styles.dday,
              { color: status === 'open' ? t.primary : status === 'upcoming' ? t.upcoming : t.closed },
            ]}>
            {dDayLabel(notice.applyStart, notice.applyEnd)}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badges: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  provider: { fontSize: 12, fontWeight: '600' },
  title: { fontSize: 16, fontWeight: '700', lineHeight: 22, marginTop: 4 },
  meta: { fontSize: 13 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.sm,
    marginTop: Spacing.xs,
  },
  dday: { fontSize: 13, fontWeight: '800' },
});
