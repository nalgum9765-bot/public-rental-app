/** 카카오 로드뷰 (웹: iframe) */
export function RoadviewFrame({ uri }: { uri: string }) {
  return (
    <iframe
      src={uri}
      title="카카오 로드뷰"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
      loading="lazy"
    />
  );
}
