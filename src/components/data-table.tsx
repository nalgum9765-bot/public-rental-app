import { StyleSheet, Text, View } from 'react-native';

import { Radius, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type Cell = string | number | { text: string; color?: string; sub?: string };

/** 회색 머리줄 + 작은 글씨 칸 표 (flex: 칸 너비 비율, left: 왼쪽 정렬할 칸 번호) */
export function Table({
  head,
  rows,
  flex: flexes,
  left = [],
}: {
  head: string[];
  rows: Cell[][];
  flex?: number[];
  left?: number[];
}) {
  const t = useTheme();
  const flex = (i: number) => flexes?.[i] ?? 1;
  const align = (i: number) => ({ textAlign: left.includes(i) ? ('left' as const) : ('center' as const) });
  return (
    <View style={[styles.table, { borderColor: t.border }]}>
      <View style={[styles.tr, { backgroundColor: t.subtle }]}>
        {head.map((h, i) => (
          <Text key={h} style={[Type.captionStrong, styles.td, align(i), { flex: flex(i), color: t.textSecondary }]}>
            {h}
          </Text>
        ))}
      </View>
      {rows.map((r, ri) => (
        <View key={ri} style={[styles.tr, { borderTopColor: t.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
          {r.map((c, i) => {
            const obj = typeof c === 'object' ? c : null;
            return (
              <View key={i} style={[styles.cell, { flex: flex(i) }]}>
                <Text style={[i === 0 ? Type.captionStrong : Type.caption, align(i), { color: obj?.color ?? t.text }]}>
                  {obj ? obj.text : (c as string | number)}
                </Text>
                {obj?.sub ? <Text style={[Type.tiny, align(i), { color: t.textTertiary }]}>{obj.sub}</Text> : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** 왼쪽 회색 칸에 항목 이름, 오른쪽에 값. 한 줄에 두 쌍까지 (예: 세대수 | 준공일) */
export function KVGrid({ rows }: { rows: [string, string, string?, string?][] }) {
  const t = useTheme();
  return (
    <View style={[styles.table, { borderColor: t.border }]}>
      {rows.map((r, ri) => (
        <View
          key={ri}
          style={[styles.tr, ri > 0 && { borderTopColor: t.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
          {[0, 2].map((o) =>
            r[o] === undefined ? null : (
              <View key={o} style={styles.pair}>
                <Text style={[Type.caption, styles.k, { backgroundColor: t.subtle, color: t.textSecondary }]}>
                  {r[o]}
                </Text>
                <Text style={[Type.caption, styles.v, { color: t.text }]}>{r[o + 1]}</Text>
              </View>
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  table: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.sm, overflow: 'hidden' },
  tr: { flexDirection: 'row', alignItems: 'stretch' },
  td: { paddingVertical: 9, paddingHorizontal: 4 },
  cell: { paddingVertical: 8, paddingHorizontal: 4, justifyContent: 'center' },
  pair: { flex: 1, flexDirection: 'row' },
  k: { width: 68, paddingVertical: 9, paddingHorizontal: 8, textAlign: 'center' },
  v: { flex: 1, paddingVertical: 9, paddingHorizontal: 10 },
});
