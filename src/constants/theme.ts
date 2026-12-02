import { Platform, type TextStyle } from 'react-native';

/** 글자색은 흰/옅은 회색 배경에서 대비 4.5:1 이상 (WCAG AA) — 바꿀 때 대비를 다시 확인하세요 */
/**
 * 색 체계 — 차콜과 파랑 두 계열만 써요.
 * · 차콜: 글자, 아이콘, 선택된 칩, 회색 배경(같은 계열의 옅은 톤)
 * · 파랑: 큰 버튼, '접수중', 링크·D-day 같은 강조 글자, 스위치
 * 예외로 빨강은 '마감 임박'과 경고·하트에만 써요.
 * (primary·brand·open 같은 이름은 화면 코드 호환용 — 값은 위 두 계열로 맞춤)
 * 글자색은 흰 바탕 대비 4.5:1 이상.
 */
const CHARCOAL = '#1F2125';
const BLUE = '#2563D9';
export const Colors = {
  light: {
    text: CHARCOAL,
    textSecondary: '#4A4E55',
    textTertiary: '#666B73',
    background: '#FFFFFF',
    card: '#FFFFFF',
    subtle: '#F8F9FA',
    fill: '#F1F3F5',
    divider: '#F1F3F5',
    pressed: '#F1F3F5',
    border: '#E3E6EA',
    brand: BLUE, // 큰 버튼 (흰 글자)
    brandPressed: '#1D50B5',
    brandSoft: '#EAF1FF',
    onBrand: '#FFFFFF',
    primary: BLUE, // 강조 글자
    primaryPressed: '#1D50B5',
    primarySoft: '#EAF1FF',
    onPrimary: '#FFFFFF',
    open: BLUE,
    openSoft: '#EAF1FF',
    upcoming: '#4A4E55',
    upcomingSoft: '#F1F3F5',
    closed: '#666B73',
    closedSoft: '#F1F3F5',
    danger: '#D33B3B',
    dangerSoft: '#FDECEC',
    tabBar: '#FFFFFF',
    band: '#EAF2FF', // 홈 상단 연한 파랑 띠
  },
  dark: {
    text: '#F1F3F5',
    textSecondary: '#B3B8C0',
    textTertiary: '#9399A2',
    background: '#17181B',
    card: '#17181B',
    subtle: '#1F2024',
    fill: '#2A2C31',
    divider: '#0F1012',
    pressed: '#232428',
    border: '#2A2C31',
    brand: '#6FA6FF',
    brandPressed: '#5794FA',
    brandSoft: '#1C2A44',
    onBrand: '#0E1726',
    primary: '#6FA6FF',
    primaryPressed: '#5794FA',
    primarySoft: '#1C2A44',
    onPrimary: '#0E1726',
    open: '#6FA6FF',
    openSoft: '#1C2A44',
    upcoming: '#B3B8C0',
    upcomingSoft: '#2A2C31',
    closed: '#9399A2',
    closedSoft: '#232428',
    danger: '#FF6B6B',
    dangerSoft: '#3D1E1E',
    tabBar: '#17181B',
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
