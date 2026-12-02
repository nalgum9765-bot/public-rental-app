import { Platform, type TextStyle } from 'react-native';

/** 글자색은 흰/옅은 회색 배경에서 대비 4.5:1 이상 (WCAG AA) — 바꿀 때 대비를 다시 확인하세요 */
/**
 * 색 체계 — 차콜 + 메인색(딥틸) + 연두 포인트. 메인색은 아래 MAIN 네 줄만 바꾸면 전체가 바뀌어요.
 * · 차콜: 글자, 아이콘, 회색 배경(같은 계열의 옅은 톤)
 * · 메인색(MAIN): 큰 버튼(흰 글자), 강조 글자·숫자, 지역 버튼, 스위치
 * · 연두(LIME): 작은 포인트에만 — '접수중' 배지, 지도 핀. 넓은 면에는 쓰지 않아요
 * 예외로 빨강은 '마감 임박'과 경고·하트에만 써요.
 * (primary·brand·open 같은 이름은 화면 코드 호환용)
 */
const CHARCOAL = '#1F2125';
const MAIN = '#12706B'; // 딥틸
const MAIN_DARK = '#5FC9BE';
const MAIN_SOFT = '#E6F3F2';
const MAIN_SOFT_DARK = '#173230';
const LIME = '#8BD450';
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
    brand: MAIN, // 큰 버튼 (흰 글자)
    brandPressed: MAIN,
    brandSoft: MAIN_SOFT,
    onBrand: '#FFFFFF',
    primary: MAIN, // 강조 글자
    primaryPressed: MAIN,
    primarySoft: MAIN_SOFT,
    onPrimary: '#FFFFFF',
    accent: LIME, // 연두 포인트 (위 글자는 차콜)
    onAccent: CHARCOAL,
    open: MAIN,
    openSoft: MAIN_SOFT,
    upcoming: '#4A4E55',
    upcomingSoft: '#F1F3F5',
    closed: '#666B73',
    closedSoft: '#F1F3F5',
    danger: '#D33B3B',
    dangerSoft: '#FDECEC',
    tabBar: '#FFFFFF',
    band: '#F3F4F6',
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
    brand: MAIN_DARK,
    brandPressed: MAIN_DARK,
    brandSoft: MAIN_SOFT_DARK,
    onBrand: '#111418',
    primary: MAIN_DARK,
    primaryPressed: MAIN_DARK,
    primarySoft: MAIN_SOFT_DARK,
    onPrimary: '#111418',
    accent: '#9BE05C',
    onAccent: '#16210E',
    open: MAIN_DARK,
    openSoft: MAIN_SOFT_DARK,
    upcoming: '#B3B8C0',
    upcomingSoft: '#2A2C31',
    closed: '#9399A2',
    closedSoft: '#232428',
    danger: '#FF6B6B',
    dangerSoft: '#3D1E1E',
    tabBar: '#17181B',
    band: '#202125',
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
