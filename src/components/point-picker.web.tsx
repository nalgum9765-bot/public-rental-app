import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Point = { latitude: number; longitude: number };

/** 웹은 지도를 지원하지 않아 안내만 (아래 목록에서 고르기) */
export function PointPicker(_: { value: Point | null; onChange: (p: Point) => void; focusKey: number }) {
  const t = useTheme();
  return (
    <View style={[StyleSheet.absoluteFill, styles.box, { backgroundColor: t.subtle }]}>
      <Ionicons name="map-outline" size={22} color={t.textTertiary} />
      <Text style={[Type.caption, { color: t.textSecondary, textAlign: 'center' }]}>
        휴대폰 앱에서는 지도를 눌러 위치를 고를 수 있어요{'\n'}웹에서는 아래 목록에서 골라주세요
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ box: { alignItems: 'center', justifyContent: 'center', gap: 6, padding: Spacing.lg } });
