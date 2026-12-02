import Ionicons from '@expo/vector-icons/Ionicons';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, Type } from '@/constants/theme';
import { useMy } from '@/context/my';
import { documentsFor } from '@/data/documents';
import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';

/** 신청 서류 체크리스트: 체크하면 이 기기에 저장, 발급처 버튼으로 바로 이동 */
export function DocsSection({ notice, header }: { notice: Notice; header: React.ReactNode }) {
  const t = useTheme();
  const { docsDone, toggleDoc } = useMy();
  const docs = documentsFor(notice);
  const done = docsDone(notice.id);
  const count = docs.filter((d) => done.includes(d.id)).length;
  const pct = Math.round((count / docs.length) * 100);

  return (
    <View style={{ paddingBottom: Spacing.xl }}>
      {header}
      <View style={[styles.progressRow, { paddingHorizontal: Spacing.page }]}>
        <Text style={[Type.captionStrong, { color: count === docs.length ? t.open : t.primary }]}>
          {count === docs.length ? '✓ 모두 준비했어요' : `${docs.length}개 중 ${count}개 준비`}
        </Text>
        <View style={[styles.bar, { backgroundColor: t.fill }]}>
          <View
            style={[styles.fill, { width: `${pct}%`, backgroundColor: count === docs.length ? t.open : t.primary }]}
          />
        </View>
      </View>
      {docs.map((d) => {
        const on = done.includes(d.id);
        return (
          <View key={d.id} style={[styles.row, { borderBottomColor: t.border }]}>
            <Pressable
              onPress={() => toggleDoc(notice.id, d.id)}
              style={styles.check}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${d.name} 준비 ${on ? '완료' : '전'}`}>
              <Ionicons
                name={on ? 'checkbox' : 'square-outline'}
                size={20}
                color={on ? t.primary : t.textTertiary}
              />
              <View style={{ flex: 1, gap: 1 }}>
                <Text
                  style={[
                    Type.bodyStrong,
                    { color: on ? t.textTertiary : t.text, textDecorationLine: on ? 'line-through' : 'none' },
                  ]}>
                  {d.name}
                </Text>
                <Text style={[Type.caption, { color: t.textTertiary }]}>{d.note}</Text>
              </View>
            </Pressable>
            {d.source.url ? (
              <Pressable
                onPress={() => WebBrowser.openBrowserAsync(d.source.url)}
                style={[styles.src, { borderColor: t.border }]}
                accessibilityRole="link"
                accessibilityLabel={`${d.source.name}에서 ${d.name} 발급`}>
                <Text style={[Type.tiny, { color: t.textSecondary }]}>{d.source.name}</Text>
                <Ionicons name="open-outline" size={11} color={t.textTertiary} />
              </Pressable>
            ) : (
              <Text style={[Type.tiny, { color: t.textTertiary }]}>{d.source.name}</Text>
            )}
          </View>
        );
      })}
      <Text style={[Type.caption, styles.note, { color: t.textTertiary }]}>
        자주 요구되는 서류를 정리했어요. 실제 제출 서류와 발급 기준일(보통 공고일 이후 발급분)은 공고문이 우선이에요.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingBottom: Spacing.xs },
  bar: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginLeft: Spacing.page,
    paddingRight: Spacing.page,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  check: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: 11 },
  src: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 8,
    height: 26,
  },
  note: { paddingHorizontal: Spacing.page, paddingTop: Spacing.md },
});
