import { Platform, type TextStyle } from 'react-native';

/** 글자색은 흰/옅은 회색 배경에서 대비 4.5:1 이상 (WCAG AA) — 바꿀 때 대비를 다시 확인하세요 */
export const Colors = {
  light: {
    text: '#191F28',
    textSecondary: '#4E5968',
    textTertiary: '#646E7B',
    background: '#FFFFFF',
    card: '#FFFFFF',
    subtle: '#F9FAFB', // 아주 옅은 박스
    fill: '#F2F4F6', // 입력창·칩·회색 버튼
    divider: '#F2F4F6', // 구역을 나누는 굵은 띠
    pressed: '#F2F4F6', // 행을 눌렀을 때
    border: '#E5E8EB',
    primary: '#1B64DA',
    primaryPressed: '#1550B8',
    primarySoft: '#E8F3FF',
    onPrimary: '#FFFFFF',
    open: '#007A46',
    openSoft: '#E4F7EE',
    upcoming: '#A85A00',
    upcomingSoft: '#FFF3E0',
    closed: '#646E7B',
    closedSoft: '#F2F4F6',
    danger: '#D12836',
    dangerSoft: '#FEECEE',
    tabBar: '#FFFFFF',
    band: '#EAF2FF', // 홈 상단 색 띠
  },
  dark: {
    text: '#F2F4F6',
    textSecondary: '#B0B8C1',
    textTertiary: '#959EA9',
    background: '#17171C',
    card: '#17171C',
    subtle: '#1E1E24',
    fill: '#2C2C35',
    divider: '#101013',
    pressed: '#222229',
    border: '#2C2C35',
    primary: '#64A6FF',
    primaryPressed: '#4B96FF',
    primarySoft: '#1A2B45',
    onPrimary: '#0D1726',
    open: '#2FCB86',
    openSoft: '#123526',
    upcoming: '#FFA53D',
    upcomingSoft: '#3A2911',
    closed: '#959EA9',
    closedSoft: '#26262C',
    danger: '#FF6370',
    dangerSoft: '#3A1D21',
    tabBar: '#17171C',
    band: '#17243B',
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

/**
 * 글자 스타일 단계 (한글은 자간을 살짝 좁히면 더 단정해 보임)
 * ⚠️ 디자인 규칙: 지금 크기가 상한이에요. 정보가 많은 앱이라 이보다 키우지 않아요 (2026-12 결정).
 *    본문 14 / 설명 12 / 제목 15~22. 강조가 필요하면 크기 대신 굵기·색으로.
 */
const BaseType = {
  display: { fontFamily: Font.bold, fontSize: 22, lineHeight: 30, letterSpacing: -0.6 },
  title: { fontFamily: Font.bold, fontSize: 19, lineHeight: 27, letterSpacing: -0.5 },
  heading: { fontFamily: Font.bold, fontSize: 17, lineHeight: 24, letterSpacing: -0.4 },
  subheading: { fontFamily: Font.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.3 },
  body: { fontFamily: Font.medium, fontSize: 14, lineHeight: 20, letterSpacing: -0.2 },
  bodyStrong: { fontFamily: Font.semibold, fontSize: 14, lineHeight: 20, letterSpacing: -0.2 },
  caption: { fontFamily: Font.medium, fontSize: 12, lineHeight: 17, letterSpacing: -0.1 },
  captionStrong: { fontFamily: Font.semibold, fontSize: 12, lineHeight: 17, letterSpacing: -0.1 },
  tiny: { fontFamily: Font.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0 },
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
  page: 20, // 화면 좌우 여백
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;
