import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import type { Notice } from '@/data/notices';
import { useTheme } from '@/hooks/use-theme';
import { getStatus } from '@/lib/date';

// 대한민국 전체가 보이는 초기 영역
const KOREA_REGION = {
  latitude: 36.4,
  longitude: 127.8,
  latitudeDelta: 5.2,
  longitudeDelta: 4.2,
};

/** 표시할 공고들이 다 들어오는 지도 영역 */
function fitRegion(notices: Notice[]) {
  const pts = notices.filter((n) => n.latitude !== undefined && n.longitude !== undefined);
  if (!pts.length) return KOREA_REGION;
  const lats = pts.map((n) => n.latitude!);
  const lngs = pts.map((n) => n.longitude!);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(0.12, (maxLat - minLat) * 1.6),
    longitudeDelta: Math.max(0.12, (maxLng - minLng) * 1.6),
  };
}

export function NoticeMap({ notices, fit }: { notices: Notice[]; fit?: boolean }) {
  const t = useTheme();
  const pinColor = { open: t.accent, upcoming: t.textSecondary, closed: t.closed };

  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={fit ? fitRegion(notices) : KOREA_REGION}
      showsUserLocation={false}>
      {notices.map((n) =>
        n.latitude === undefined || n.longitude === undefined ? null : (
          <Marker
            key={n.id}
            coordinate={{ latitude: n.latitude, longitude: n.longitude }}
            title={n.title.replace('[샘플] ', '')}
            description={`${n.type}${n.units ? ` · ${n.units}호` : ''} · 눌러서 상세보기`}
            pinColor={pinColor[getStatus(n.applyStart, n.applyEnd)]}
            onCalloutPress={() => router.push({ pathname: '/notice/[id]', params: { id: n.id } })}
          />
        ),
      )}
    </MapView>
  );
}
