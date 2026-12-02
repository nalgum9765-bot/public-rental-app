import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Sheet } from '@/components/choice-sheet';
import { Spacing, Type } from '@/constants/theme';
import { findTerm } from '@/data/glossary';
import { useTheme } from '@/hooks/use-theme';

/** 용어 옆의 ⓘ — 누르면 쉬운 설명이 아래에서 올라와요 */
export function TermInfo({ term, label, chip }: { term: string; label?: string; chip?: boolean }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const g = findTerm(term);
  if (!g) return label ? <Text style={[Type.caption, { color: t.textSecondary }]}>{label}</Text> : null;
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={6}
        style={[styles.row, chip && [styles.chip, { backgroundColor: t.fill }]]}
        accessibilityRole="button"
        accessibilityLabel={`${term} 뜻 보기`}>
        {label !== undefined || chip ? (
          <Text style={[chip ? Type.captionStrong : Type.caption, { color: t.textSecondary }]}>{label ?? term}</Text>
        ) : null}
        <Ionicons name="information-circle-outline" size={chip ? 14 : 13} color={t.textTertiary} />
      </Pressable>
      <Sheet visible={open} title={g.term} onClose={() => setOpen(false)}>
        <View style={styles.body}>
          <Text style={[Type.bodyStrong, { color: t.text }]}>{g.short}</Text>
          {g.more ? <Text style={[Type.body, { color: t.textSecondary }]}>{g.more}</Text> : null}
          <Pressable
            onPress={() => {
              setOpen(false);
              router.push('/glossary');
            }}
            style={styles.link}
            accessibilityRole="link">
            <Text style={[Type.captionStrong, { color: t.primary }]}>용어 풀이 전체 보기</Text>
            <Ionicons name="chevron-forward" size={13} color={t.primary} />
          </Pressable>
        </View>
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  chip: { paddingHorizontal: 9, height: 28, borderRadius: 14, gap: 3 },
  body: { paddingHorizontal: Spacing.page, gap: Spacing.sm, paddingBottom: Spacing.md },
  link: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingTop: Spacing.sm },
});
