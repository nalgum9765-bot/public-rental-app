import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

/**
 * 캐릭터 그림체에 맞춘 아이콘: 굵고 둥근 먹선 + (선택 시) 크림색 채움.
 * 하단 탭과 홈 상단(종·검색)에 써요.
 */
export type LineIconName = 'home' | 'notices' | 'saved' | 'my' | 'bell' | 'search' | 'map';

export function LineIcon({
  name,
  size = 24,
  filled = false,
  color,
}: {
  name: LineIconName;
  size?: number;
  filled?: boolean;
  color?: string;
}) {
  const t = useTheme();
  const ink = color ?? t.text;
  const fill = filled ? t.band : 'none';
  const p = { stroke: ink, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' ? (
        <>
          <Path d="M4 11.5 12 4.5l8 7V20H4z" {...p} fill={fill} />
          <Path d="M10 20v-5h4v5" {...p} />
        </>
      ) : name === 'notices' ? (
        <>
          <Rect x={5} y={3.5} width={14} height={17} rx={3} {...p} fill={fill} />
          <Path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" {...p} />
        </>
      ) : name === 'saved' ? (
        <Path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" {...p} fill={fill} />
      ) : name === 'my' ? (
        <>
          <Circle cx={12} cy={8.5} r={3.8} {...p} fill={fill} />
          <Path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" {...p} fill={fill} />
        </>
      ) : name === 'map' ? (
        <>
          <Path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" {...p} fill={fill} />
          <Circle cx={12} cy={10} r={2.3} {...p} />
        </>
      ) : name === 'search' ? (
        <>
          <Circle cx={11} cy={11} r={6.5} {...p} />
          <Path d="M16 16l4 4" {...p} />
        </>
      ) : (
        <>
          {/* 종: 크림 채움 + 캐릭터의 노란 반짝이 */}
          <Path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" {...p} fill={t.band} />
          <Path d="M10 20.5a2 2 0 0 0 4 0M12 3v2" {...p} />
          <Path d="M20.5 5.5l1.2-1.2M21.5 8.6h1.6" {...p} stroke="#F5B914" />
        </>
      )}
    </Svg>
  );
}
