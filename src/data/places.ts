/** 출퇴근 기준 장소로 고를 수 있는 주요 역·업무지구 (좌표는 대략값) */
export type Place = { name: string; area: string; latitude: number; longitude: number };

export const PLACES: Place[] = [
  { name: '서울역', area: '서울', latitude: 37.5547, longitude: 126.9707 },
  { name: '시청·광화문', area: '서울', latitude: 37.5704, longitude: 126.9768 },
  { name: '종로3가', area: '서울', latitude: 37.5715, longitude: 126.9918 },
  { name: '강남역', area: '서울', latitude: 37.4979, longitude: 127.0276 },
  { name: '삼성역', area: '서울', latitude: 37.5088, longitude: 127.0631 },
  { name: '잠실역', area: '서울', latitude: 37.5133, longitude: 127.1001 },
  { name: '여의도', area: '서울', latitude: 37.5216, longitude: 126.9243 },
  { name: '마곡나루', area: '서울', latitude: 37.5667, longitude: 126.8272 },
  { name: '구로디지털단지', area: '서울', latitude: 37.4853, longitude: 126.9015 },
  { name: '가산디지털단지', area: '서울', latitude: 37.4815, longitude: 126.8826 },
  { name: '홍대입구', area: '서울', latitude: 37.5572, longitude: 126.9245 },
  { name: '신촌', area: '서울', latitude: 37.5551, longitude: 126.9368 },
  { name: '건대입구', area: '서울', latitude: 37.5404, longitude: 127.0692 },
  { name: '왕십리', area: '서울', latitude: 37.5612, longitude: 127.0371 },
  { name: '노원역', area: '서울', latitude: 37.6551, longitude: 127.0613 },
  { name: '상암 DMC', area: '서울', latitude: 37.5776, longitude: 126.8996 },
  { name: '판교역', area: '경기', latitude: 37.3948, longitude: 127.1112 },
  { name: '수원역', area: '경기', latitude: 37.2659, longitude: 126.9999 },
  { name: '광교중앙', area: '경기', latitude: 37.2884, longitude: 127.0514 },
  { name: '동탄역', area: '경기', latitude: 37.2003, longitude: 127.0955 },
  { name: '일산 정발산', area: '경기', latitude: 37.6597, longitude: 126.7731 },
  { name: '부천역', area: '경기', latitude: 37.4840, longitude: 126.7827 },
  { name: '안양 범계', area: '경기', latitude: 37.3897, longitude: 126.9507 },
  { name: '하남 미사', area: '경기', latitude: 37.5630, longitude: 127.1930 },
  { name: '의정부역', area: '경기', latitude: 37.7386, longitude: 127.0459 },
  { name: '인천시청', area: '인천', latitude: 37.4572, longitude: 126.7020 },
  { name: '송도', area: '인천', latitude: 37.3925, longitude: 126.6392 },
  { name: '부평역', area: '인천', latitude: 37.4895, longitude: 126.7245 },
  { name: '부산 서면', area: '부산', latitude: 35.1578, longitude: 129.0600 },
  { name: '부산역', area: '부산', latitude: 35.1151, longitude: 129.0421 },
  { name: '해운대', area: '부산', latitude: 35.1631, longitude: 129.1635 },
  { name: '대구 동대구역', area: '대구', latitude: 35.8793, longitude: 128.6286 },
  { name: '대구 반월당', area: '대구', latitude: 35.8656, longitude: 128.5932 },
  { name: '대전 둔산(시청)', area: '대전', latitude: 36.3504, longitude: 127.3845 },
  { name: '대전역', area: '대전', latitude: 36.3325, longitude: 127.4342 },
  { name: '광주 상무지구', area: '광주', latitude: 35.1526, longitude: 126.8517 },
  { name: '세종 정부청사', area: '세종', latitude: 36.5040, longitude: 127.2650 },
];

/** 두 좌표 사이 직선거리 (km) */
export function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * 대중교통 소요 시간 대략 추정 (분). 실제 길찾기가 아니라 직선거리 기반 어림값이에요:
 * 걷기·환승 10분 + 실제 경로는 직선의 약 1.3배, 평균 시속 약 25km.
 */
export function estimateMinutes(km: number) {
  return Math.round((10 + ((km * 1.3) / 25) * 60) / 5) * 5;
}
