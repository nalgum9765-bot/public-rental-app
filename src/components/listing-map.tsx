import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { Type } from '@/constants/theme';
import type { Complex } from '@/data/complexes';
import { useTheme } from '@/hooks/use-theme';

/** 단지들이 다 들어오는 영역 */
function regionOf(complexes: Complex[]) {
  const pts = complexes.filter((c) => c.latitude !== undefined && c.longitude !== undefined);
  if (!pts.length) return undefined;
  const lats = pts.map((c) => c.latitude!);
  const lngs = pts.map((c) => c.longitude!);
  return {
    latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
    longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
    latitudeDelta: Math.max(0.015, (Math.max(...lats) - Math.min(...lats)) * 1.8),
    longitudeDelta: Math.max(0.015, (Math.max(...lngs) - Math.min(...lngs)) * 1.8),
  };
}

/** 공고 매물 위치를 번호 핀으로 (목록의 번호와 같음) */
export function ListingMap({
  noticeId,
  complexes,
  interactive = false,
}: {
  noticeId: string;
  complexes: Complex[];
  interactive?: boolean;
}) {
  const t = useTheme();
  const region = regionOf(complexes);
  if (!region) return null;
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={region}
      scrollEnabled={interactive}
      zoomEnabled={interactive}
      rotateEnabled={false}
      pitchEnabled={false}>
      {complexes.map((c, i) =>
        c.latitude === undefined || c.longitude === undefined ? null : (
          <Marker
            key={c.id}
            coordinate={{ latitude: c.latitude, longitude: c.longitude }}
            title={c.name}
            description="눌러서 단지 정보 보기"
            onCalloutPress={() =>
              router.push({ pathname: '/complex/[noticeId]/[complexId]', params: { noticeId, complexId: c.id } })
            }>
            <View style={[styles.pin, { backgroundColor: t.card, borderColor: t.primary }]}>
              <Text style={[Type.captionStrong, { color: t.primary }]}>{i + 1}</Text>
            </View>
          </Marker>
        ),
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  pin: {
    minWidth: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
});
