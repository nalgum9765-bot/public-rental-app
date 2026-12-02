import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing, Type } from '@/constants/theme';
import type { Complex } from '@/data/complexes';
import { useTheme } from '@/hooks/use-theme';

/** 웹은 지도를 지원하지 않아 번호와 위치를 목록으로 대신 보여줌 */
export function ListingMap({ complexes }: { noticeId: string; complexes: Complex[]; interactive?: boolean }) {
  const t = useTheme();
  return (
    <View style={[StyleSheet.absoluteFill, styles.box, { backgroundColor: t.subtle }]}>
      <Ionicons name="map-outline" size={22} color={t.textTertiary} />
      <Text style={[Type.caption, { color: t.textSecondary, textAlign: 'center' }]}>
        지도는 휴대폰 앱에서 보여요{'\n'}
        {complexes.map((c, i) => `${i + 1} ${c.district}`).join(' · ')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', gap: 6, padding: Spacing.lg },
});
