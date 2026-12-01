import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip, PrimaryButton } from '@/components/ui';
import { Radius, Spacing, Type } from '@/constants/theme';
import { HOUSING_TYPES, REGIONS, type HousingType, type Region } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';

export type ListFilter = { region: Region | null; type: HousingType | null };

/** 지역·유형 필터를 고르는 아래에서 올라오는 시트 */
export function FilterSheet({
  visible,
  value,
  onClose,
  onApply,
  regionOnly,
}: {
  visible: boolean;
  /** 홈: 지역만 고름 */
  regionOnly?: boolean;
  value: ListFilter;
  onClose: () => void;
  onApply: (v: ListFilter) => void;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<ListFilter>(value);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} onShow={() => setDraft(value)}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="닫기" />
      <View style={[styles.sheet, { backgroundColor: t.card, paddingBottom: insets.bottom + Spacing.lg }]}>
        <View style={[styles.handle, { backgroundColor: t.border }]} />
        <View style={styles.headRow}>
          <Text style={[Type.title, { color: t.text }]}>{regionOnly ? '지역 선택' : '지역·유형 선택'}</Text>
          <Pressable hitSlop={10} onPress={() => setDraft({ region: null, type: null })}>
            <Text style={[Type.captionStrong, { color: t.textTertiary }]}>초기화</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ gap: Spacing.xl }} showsVerticalScrollIndicator={false}>
          <View style={styles.group}>
            <Text style={[Type.bodyStrong, { color: t.text }]}>지역</Text>
            <View style={styles.wrap}>
              <SheetChip label="전국" selected={!draft.region} onPress={() => setDraft({ ...draft, region: null })} />
              {REGIONS.map((r) => (
                <SheetChip
                  key={r}
                  label={r}
                  selected={draft.region === r}
                  onPress={() => setDraft({ ...draft, region: draft.region === r ? null : r })}
                />
              ))}
            </View>
          </View>
          {regionOnly ? null : (
            <View style={styles.group}>
              <Text style={[Type.bodyStrong, { color: t.text }]}>주택 유형</Text>
              <View style={styles.wrap}>
                <SheetChip label="전체" selected={!draft.type} onPress={() => setDraft({ ...draft, type: null })} />
                {HOUSING_TYPES.map((h) => (
                  <SheetChip
                    key={h}
                    label={h}
                    selected={draft.type === h}
                    onPress={() => setDraft({ ...draft, type: draft.type === h ? null : h })}
                  />
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        <PrimaryButton label="적용하기" onPress={() => onApply(draft)} style={{ marginTop: Spacing.xl }} />
      </View>
    </Modal>
  );
}

function SheetChip(props: { label: string; selected: boolean; onPress: () => void }) {
  return <Chip {...props} onCard />;
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '85%',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: Spacing.lg },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xl },
  group: { gap: Spacing.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
});
