import { StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

type Point = { latitude: number; longitude: number };
const SEOUL: Point = { latitude: 37.5665, longitude: 126.978 };

/**
 * 지도를 눌러 위치 한 곳을 고르는 작은 지도.
 * focusKey 가 바뀌면(목록에서 고른 경우) 그 위치로 지도를 다시 맞춤.
 */
export function PointPicker({
  value,
  onChange,
  focusKey,
}: {
  value: Point | null;
  onChange: (p: Point) => void;
  focusKey: number;
}) {
  const center = value ?? SEOUL;
  return (
    <MapView
      key={focusKey}
      style={StyleSheet.absoluteFill}
      initialRegion={{ ...center, latitudeDelta: value ? 0.03 : 0.25, longitudeDelta: value ? 0.03 : 0.25 }}
      onPress={(e) => onChange(e.nativeEvent.coordinate)}
      toolbarEnabled={false}>
      {value ? <Marker coordinate={value} /> : null}
    </MapView>
  );
}
