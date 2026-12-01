import { Platform, type TextStyle } from 'react-native';

export const Colors = {
  light: {
    text: '#191F28',
    textSecondary: '#4E5968',
    textTertiary: '#8B95A1',
    background: '#F2F4F6',
    card: '#FFFFFF',
    fill: '#F2F4F6', // 입력창·비활성 칩 배경
    border: '#E5E8EB',
    primary: '#3182F6',
    primaryPressed: '#1B64DA',
    primarySoft: '#E8F3FF',
    onPrimary: '#FFFFFF',
    open: '#00A661',
    openSoft: '#E4F7EE',
    upcoming: '#F58A00',
    upcomingSoft: '#FFF3E0',
    closed: '#8B95A1',
    closedSoft: '#F2F4F6',
    danger: '#F04452',
    dangerSoft: '#FEECEE',
    tabBar: '#FFFFFF',
  },
  dark: {
    text: '#F2F4F6',
    textSecondary: '#B0B8C1',
    textTertiary: '#7E8792',
    background: '#101013',
    card: '#1C1C21',
    fill: '#2A2A31',
    border: '#2C2C34',
    primary: '#4B96FF',
    primaryPressed: '#2F7DEB',
    primarySoft: '#1A2B45',
    onPrimary: '#FFFFFF',
    open: '#2FCB86',
    openSoft: '#123526',
    upcoming: '#FFA53D',
    upcomingSoft: '#3A2911',
    closed: '#7E8792',
    closedSoft: '#26262C',
    danger: '#FF6370',
    dangerSoft: '#3A1D21',
    tabBar: '#16161A',
  },
} as const;

export type Palette = (typeof Colors)['light'] | (typeof Colors)['dark'];

/** Pretendard: 굵기마다 파일이 달라서 fontWeight 대신 fontFamily 로 굵기를 고름 */
export const Font = {
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semibold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
} as const;

export const FontFiles = {
  [Font.regular]: require('@/assets/fonts/Pretendard-Regular.otf'),
  [Font.medium]: require('@/assets/fonts/Pretendard-Medium.otf'),
  [Font.semibold]: require('@/assets/fonts/Pretendard-SemiBold.otf'),
  [Font.bold]: require('@/assets/fonts/Pretendard-Bold.otf'),
};

/** 웹에서 한글이 글자 단위로 줄바꿈('모\n집')되지 않고 단어 단위로 넘어가게 함 */
const keepAll = (Platform.OS === 'web' ? { wordBreak: 'keep-all' } : {}) as TextStyle;

/** 글자 스타일 단계 (한글은 자간을 살짝 좁히면 더 단정해 보임) */
const BaseType = {
  display: { fontFamily: Font.bold, fontSize: 28, lineHeight: 37, letterSpacing: -0.8 },
  title: { fontFamily: Font.bold, fontSize: 22, lineHeight: 30, letterSpacing: -0.6 },
  heading: { fontFamily: Font.bold, fontSize: 18, lineHeight: 25, letterSpacing: -0.4 },
  subheading: { fontFamily: Font.semibold, fontSize: 16, lineHeight: 23, letterSpacing: -0.3 },
  body: { fontFamily: Font.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.2 },
  bodyStrong: { fontFamily: Font.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.2 },
  caption: { fontFamily: Font.medium, fontSize: 13, lineHeight: 18, letterSpacing: -0.1 },
  captionStrong: { fontFamily: Font.semibold, fontSize: 13, lineHeight: 18, letterSpacing: -0.1 },
  tiny: { fontFamily: Font.semibold, fontSize: 11, lineHeight: 15, letterSpacing: 0 },
} satisfies Record<string, TextStyle>;

export const Type = Object.fromEntries(Object.entries(BaseType).map(([k, v]) => [k, { ...v, ...keepAll }])) as Record<
  keyof typeof BaseType,
  TextStyle
>;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;
