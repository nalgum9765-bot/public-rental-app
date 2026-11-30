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

export function NoticeMap({ notices }: { notices: Notice[] }) {
  const t = useTheme();
  const pinColor = { open: t.open, upcoming: t.upcoming, closed: t.closed };

  return (
    <MapView style={StyleSheet.absoluteFill} initialRegion={KOREA_REGION} showsUserLocation={false}>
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
