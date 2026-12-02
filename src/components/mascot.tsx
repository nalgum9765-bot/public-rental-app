import { Image } from 'expo-image';
import type { StyleProp, ImageStyle } from 'react-native';

/** 앱 캐릭터 '집'의 포즈들 (assets/images/mascot, 원본 시트는 design/mascot-sheet.png) */
const POSES = {
  wave: require('@/assets/images/mascot/wave.png'),
  search: require('@/assets/images/mascot/search.png'),
  checklist: require('@/assets/images/mascot/checklist.png'),
  laptop: require('@/assets/images/mascot/laptop.png'),
  support: require('@/assets/images/mascot/support.png'),
  starry: require('@/assets/images/mascot/starry.png'),
  love: require('@/assets/images/mascot/love.png'),
  question: require('@/assets/images/mascot/question.png'),
  shield: require('@/assets/images/mascot/shield.png'),
  binoculars: require('@/assets/images/mascot/binoculars.png'),
  sleep: require('@/assets/images/mascot/sleep.png'),
  moving: require('@/assets/images/mascot/moving.png'),
  idea: require('@/assets/images/mascot/idea.png'),
  calendar: require('@/assets/images/mascot/calendar.png'),
  dance: require('@/assets/images/mascot/dance.png'),
  umbrella: require('@/assets/images/mascot/umbrella.png'),
  travel: require('@/assets/images/mascot/travel.png'),
  cozy: require('@/assets/images/mascot/cozy.png'),
  cat: require('@/assets/images/mascot/cat.png'),
  blueprint: require('@/assets/images/mascot/blueprint.png'),
} as const;
export type MascotPose = keyof typeof POSES;

/** 캐릭터 그림. width만 주면 비율(320:250)에 맞춰 높이가 정해져요 */
export function Mascot({ pose, width = 160, style }: { pose: MascotPose; width?: number; style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={POSES[pose]}
      style={[{ width, height: Math.round((width * 250) / 320) }, style]}
      contentFit="contain"
      accessibilityIgnoresInvertColors
      accessible={false}
    />
  );
}
