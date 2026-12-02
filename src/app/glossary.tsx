import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { GLOSSARY } from '@/data/glossary';
import { useTheme } from '@/hooks/use-theme';

/** 공공임대 용어 풀이 (검색 가능) */
export default function GlossaryScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const list = GLOSSARY.filter((g) => !q.trim() || `${g.term} ${g.short} ${g.more ?? ''}`.includes(q.trim()));

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}
      keyboardShouldPersistTaps="handled"
      data={list}
      keyExtractor={(g) => g.term}
      ListHeaderComponent={
        <View style={styles.head}>
          <View style={[styles.search, { backgroundColor: t.fill }]}>
            <Ionicons name="search" size={16} color={t.textTertiary} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="용어 검색 (예: 소득, 면적)"
              placeholderTextColor={t.textTertiary}
              style={[styles.input, { color: t.text }]}
              accessibilityLabel="용어 검색"
            />
          </View>
          <Text style={[Type.caption, { color: t.textTertiary }]}>
            쉽게 풀어 쓴 설명이에요. 정확한 기준은 공고문을 확인하세요.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={[styles.item, { borderBottomColor: t.border }]}>
          <Text style={[Type.subheading, { color: t.text }]}>{item.term}</Text>
          <Text style={[Type.body, { color: t.text }]}>{item.short}</Text>
          {item.more ? <Text style={[Type.caption, { color: t.textSecondary }]}>{item.more}</Text> : null}
        </View>
      )}
      ListEmptyComponent={<EmptyState mascot="question" title="찾는 용어가 없어요" />}
    />
  );
}

const styles = StyleSheet.create({
  head: { padding: Spacing.page, gap: Spacing.sm },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, borderRadius: Radius.md, paddingHorizontal: 12 },
  input: { flex: 1, fontFamily: Font.medium, fontSize: 14, padding: 0 },
  item: {
    gap: 4,
    marginLeft: Spacing.page,
    paddingRight: Spacing.page,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
