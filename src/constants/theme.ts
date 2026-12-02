import { Platform, type TextStyle } from 'react-native';

/** 글자색은 흰/옅은 회색 배경에서 대비 4.5:1 이상 (WCAG AA) — 바꿀 때 대비를 다시 확인하세요 */
/**
 * 색 체계 — 블랙 · 화이트 · 회색이 기본, 캐릭터 색은 살짝만.
 * · 블랙: 글자, 큰 버튼(흰 글자), '접수중' 배지, 선택
 * · 회색: 보조 글자, 칩, 입력창, 구분선, '접수예정·마감'
 * · 캐릭터 색: 크림(몸통) → 홈 띠·그림 바탕, 코랄(하트) → 마감 임박·하트·경고
 * (primary·brand·accent 같은 이름은 화면 코드 호환용)
 */
const BLACK = '#161616';
const CREAM = '#FBF6EC'; // 캐릭터 몸통
const CORAL = '#C8433A'; // 캐릭터 하트 (글자로 써도 흰 바탕 대비 4.5 이상)
export const Colors = {
  light: {
    text: BLACK,
    textSecondary: '#4D4D4D',
    textTertiary: '#6B6B6B',
    background: '#FFFFFF',
    card: '#FFFFFF',
    subtle: '#F8F8F7',
    fill: '#F2F2F1',
    divider: '#F2F2F1',
    pressed: '#F2F2F1',
    border: '#E5E5E3',
    brand: BLACK, // 큰 버튼
    brandPressed: '#333333',
    brandSoft: CREAM,
    onBrand: '#FFFFFF',
    primary: BLACK, // 강조 글자
    primaryPressed: '#333333',
    primarySoft: '#F2F2F1',
    onPrimary: '#FFFFFF',
    accent: BLACK, // '접수중' 배지
    onAccent: '#FFFFFF',
    open: BLACK,
    openSoft: '#F2F2F1',
    upcoming: '#4D4D4D',
    upcomingSoft: '#F2F2F1',
    closed: '#6B6B6B',
    closedSoft: '#F2F2F1',
    danger: CORAL,
    dangerSoft: '#FCEDEA',
    tabBar: '#FFFFFF',
    band: CREAM, // 홈 상단 띠
  },
  dark: {
    text: '#F2F2F2',
    textSecondary: '#BDBDBD',
    textTertiary: '#9A9A9A',
    background: '#161616',
    card: '#161616',
    subtle: '#1E1E1E',
    fill: '#2A2A2A',
    divider: '#0E0E0E',
    pressed: '#232323',
    border: '#2A2A2A',
    brand: '#E3E3E3', // 순백보다 살짝 낮춰 눈부심 줄임
    brandPressed: '#CCCCCC',
    brandSoft: '#26231E',
    onBrand: '#161616',
    primary: '#F2F2F2',
    primaryPressed: '#D9D9D9',
    primarySoft: '#2A2A2A',
    onPrimary: '#161616',
    accent: '#E3E3E3',
    onAccent: '#161616',
    open: '#F2F2F2',
    openSoft: '#2A2A2A',
    upcoming: '#BDBDBD',
    upcomingSoft: '#2A2A2A',
    closed: '#9A9A9A',
    closedSoft: '#232323',
    danger: '#FF8A7A',
    dangerSoft: '#3A201C',
    tabBar: '#161616',
    band: '#24211C',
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
