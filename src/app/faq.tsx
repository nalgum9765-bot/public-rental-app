import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '@/components/mascot';
import { Radius, Spacing, Type } from '@/constants/theme';
import { FAQ } from '@/data/faq';
import { useTheme } from '@/hooks/use-theme';

/** 자주 묻는 질문: 묶음별 질문을 누르면 답이 펼쳐져요. 맨 아래 용어 풀이 */
export default function FaqScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ScrollView
      style={{ backgroundColor: t.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}>
      <View style={styles.head}>
        <Mascot pose="idea" width={110} />
        <Text style={[Type.body, { color: t.textSecondary, flex: 1 }]}>
          공공임대 신청하면서 많이 궁금해하는 것들을 모았어요.
        </Text>
      </View>
      {FAQ.map((g) => (
        <View key={g.title} style={styles.group}>
          <Text style={[Type.heading, styles.groupTitle, { color: t.text }]}>{g.title}</Text>
          {g.items.map((f) => {
            const on = open === f.q;
            return (
              <View key={f.q} style={[styles.item, { borderBottomColor: t.border }]}>
                <Pressable
                  onPress={() => setOpen(on ? null : f.q)}
                  style={styles.q}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: on }}>
                  <Text style={[Type.subheading, { color: t.text, flex: 1 }]}>{f.q}</Text>
                  <Ionicons name={on ? 'chevron-up' : 'chevron-down'} size={16} color={t.textTertiary} />
                </Pressable>
                {on ? <Text style={[Type.body, styles.a, { color: t.textSecondary }]}>{f.a}</Text> : null}
              </View>
            );
          })}
        </View>
      ))}
      <Pressable
        onPress={() => router.push('/glossary')}
        style={[styles.glossary, { backgroundColor: t.fill }]}
        accessibilityRole="button">
        <Ionicons name="book-outline" size={18} color={t.text} />
        <View style={{ flex: 1 }}>
          <Text style={[Type.bodyStrong, { color: t.text }]}>용어 풀이</Text>
          <Text style={[Type.caption, { color: t.textSecondary }]}>전용면적, 도시근로자 월평균소득, 상호전환…</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={t.textTertiary} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.page },
  group: { paddingTop: Spacing.md },
  groupTitle: { paddingHorizontal: Spacing.page, paddingBottom: Spacing.xs },
  item: { marginLeft: Spacing.page, paddingRight: Spacing.page, borderBottomWidth: StyleSheet.hairlineWidth },
  q: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: 14 },
  a: { paddingBottom: 14, lineHeight: 22 },
  glossary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    margin: Spacing.page,
    marginTop: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: Radius.md,
  },
});
