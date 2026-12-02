import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { PointPicker } from '@/components/point-picker';
import { BottomCTA, Chip, PrimaryButton } from '@/components/ui';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { useMy } from '@/context/my';
import { useToast } from '@/context/toast';
import { PLACES } from '@/data/places';
import { useTheme } from '@/hooks/use-theme';

const NAMES = ['집', '회사', '학교'];
/** 받침에 따라 '으로'/'로' (ㄹ 받침은 '로') */
const withRo = (w: string) => {
  const c = w.charCodeAt(w.length - 1) - 0xac00;
  const final = c >= 0 && c <= 11171 ? c % 28 : 0;
  return `${w}${final === 0 || final === 8 ? '로' : '으로'}`;
};
type Loc = { latitude: number; longitude: number; area: string };

/** 출퇴근·통학 기준 장소: 내가 정한 이름 + 위치(지도에서 누르거나 역 목록에서 고르기) */
export default function PlaceScreen() {
  const t = useTheme();
  const toast = useToast();
  const { place, setPlace } = useMy();
  const [name, setName] = useState(place?.name ?? '');
  const [loc, setLoc] = useState<Loc | null>(place ? { ...place } : null);
  const [focusKey, setFocusKey] = useState(0);
  const [q, setQ] = useState('');
  const list = PLACES.filter((p) => !q.trim() || `${p.name} ${p.area}`.includes(q.trim())).slice(0, q.trim() ? 20 : 8);
  const label = name.trim() || '기준 장소';

  const save = () => {
    if (!loc) return toast.show('위치를 골라주세요');
    setPlace({ name: label, ...loc });
    toast.show(`${label}까지 걸리는 시간을 보여드릴게요`);
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={[Type.body, { color: t.textSecondary }]}>
          장소 이름과 위치를 정하면, 매물마다 그곳까지 대중교통 예상 시간을 보여드려요.
        </Text>

        {/* 이름 */}
        <View style={{ gap: Spacing.sm }}>
          <Text style={[Type.bodyStrong, { color: t.text }]}>장소 이름</Text>
          <View style={styles.row}>
            {NAMES.map((n) => (
              <Chip key={n} label={n} selected={name === n} onPress={() => setName(n)} />
            ))}
          </View>
          <TextInput
            value={name}
            onChangeText={(v) => setName(v.slice(0, 8))}
            placeholder="직접 입력 (예: 본가, 학원)"
            placeholderTextColor={t.textTertiary}
            style={[styles.input, { backgroundColor: t.fill, color: t.text }]}
            accessibilityLabel="장소 이름"
          />
        </View>

        {/* 위치 */}
        <View style={{ gap: Spacing.sm }}>
          <Text style={[Type.bodyStrong, { color: t.text }]}>위치</Text>
          <View style={[styles.map, { borderColor: t.border }]}>
            <PointPicker
              value={loc}
              onChange={(p) => setLoc({ ...p, area: '지도에서 고른 위치' })}
              focusKey={focusKey}
            />
          </View>
          <Text style={[Type.captionStrong, { color: loc ? t.primary : t.textTertiary }]}>
            {loc ? `📍 ${loc.area}` : '아직 위치를 고르지 않았어요'}
          </Text>
          <View style={[styles.search, { backgroundColor: t.fill }]}>
            <Ionicons name="search" size={16} color={t.textTertiary} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="가까운 역·지역으로 찾기 (예: 강남, 판교)"
              placeholderTextColor={t.textTertiary}
              style={[styles.searchInput, { color: t.text }]}
              accessibilityLabel="역 검색"
            />
          </View>
          {list.map((p) => {
            const on = loc?.area === p.name;
            return (
              <Pressable
                key={p.name}
                onPress={() => {
                  setLoc({ latitude: p.latitude, longitude: p.longitude, area: p.name });
                  setFocusKey((k) => k + 1);
                }}
                style={({ pressed }) => [styles.item, { borderBottomColor: t.border }, pressed && { backgroundColor: t.pressed }]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}>
                <Ionicons name="train-outline" size={16} color={on ? t.primary : t.textTertiary} />
                <Text style={[on ? Type.bodyStrong : Type.body, { color: on ? t.primary : t.text, flex: 1 }]}>
                  {p.name}
                </Text>
                <Text style={[Type.caption, { color: t.textTertiary }]}>{p.area}</Text>
              </Pressable>
            );
          })}
        </View>

        {place ? (
          <Pressable
            onPress={() => {
              setPlace(null);
              toast.show('기준 장소를 지웠어요');
              router.back();
            }}
            style={styles.clear}
            accessibilityRole="button">
            <Text style={[Type.captionStrong, { color: t.textTertiary }]}>기준 장소 지우기</Text>
          </Pressable>
        ) : null}
        <Text style={[Type.caption, { color: t.textTertiary }]}>
          예상 시간은 직선거리로 어림한 값이에요(걷기·환승 포함 대략치). 실제 경로는 지도 앱에서 확인하세요.
        </Text>
      </ScrollView>
      <BottomCTA>
        <PrimaryButton label={loc ? `${withRo(label)} 저장` : '위치를 골라주세요'} onPress={save} style={{ flex: 1 }} />
      </BottomCTA>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: Spacing.page, gap: Spacing.xl, paddingBottom: 120 },
  row: { flexDirection: 'row', gap: 6 },
  input: { height: 44, borderRadius: Radius.md, paddingHorizontal: 12, fontFamily: Font.medium, fontSize: 14 },
  map: { height: 200, borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, borderRadius: Radius.md, paddingHorizontal: 12 },
  searchInput: { flex: 1, fontFamily: Font.medium, fontSize: 14, padding: 0 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 46,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  clear: { alignSelf: 'center', padding: Spacing.sm },
});
