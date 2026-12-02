import { Platform, type TextStyle } from 'react-native';

/** 글자색은 흰/옅은 회색 배경에서 대비 4.5:1 이상 (WCAG AA) — 바꿀 때 대비를 다시 확인하세요 */
/**
 * 색 체계 — 앱 캐릭터 '집'에서 가져온 세 가지만 써요.
 * · 먹색(ink): 캐릭터 테두리·지붕 → 글자, 강조(굵게), 선택
 * · 노랑(brand): 캐릭터의 반짝이 → 큰 버튼, '접수중', 브랜드 포인트 (위 글자는 먹색)
 * · 크림빛 회색: 캐릭터 몸통 → 배경, 칩, 구분선, '접수예정·마감'
 * 예외로 빨강은 '마감 임박'과 경고·하트에만 써요.
 * (primary·open·upcoming 같은 이름은 화면 코드 호환용으로 남기고 위 세 가지 값으로 맞췄어요)
 */
const INK = '#1F1E1C';
const YELLOW = '#FFC93C';
export const Colors = {
  light: {
    text: INK,
    textSecondary: '#4D4A45',
    textTertiary: '#6B665E',
    background: '#FFFFFF',
    card: '#FFFFFF',
    subtle: '#FAF8F4',
    fill: '#F3F0EA',
    divider: '#F3F0EA',
    pressed: '#F3F0EA',
    border: '#E8E3DA',
    brand: YELLOW,
    brandPressed: '#F5B914',
    brandSoft: '#FFF4D4',
    onBrand: INK,
    primary: INK, // 강조 글자는 먹색(굵게)
    primaryPressed: '#000000',
    primarySoft: '#FFF4D4', // 선택·강조 배경은 연노랑
    onPrimary: '#FFFFFF',
    open: INK,
    openSoft: '#FFF4D4',
    upcoming: '#4D4A45',
    upcomingSoft: '#F3F0EA',
    closed: '#8C877E',
    closedSoft: '#F3F0EA',
    danger: '#D33B3B',
    dangerSoft: '#FDECEA',
    tabBar: '#FFFFFF',
    band: '#FFF6DE',
  },
  dark: {
    text: '#F3F0EA',
    textSecondary: '#BDB7AD',
    textTertiary: '#9D978C',
    background: '#191816',
    card: '#191816',
    subtle: '#211F1C',
    fill: '#2D2A26',
    divider: '#100F0E',
    pressed: '#25231F',
    border: '#2D2A26',
    brand: YELLOW,
    brandPressed: '#F5B914',
    brandSoft: '#3A3018',
    onBrand: INK,
    primary: '#F3F0EA',
    primaryPressed: '#FFFFFF',
    primarySoft: '#3A3018',
    onPrimary: '#191816',
    open: '#F3F0EA',
    openSoft: '#3A3018',
    upcoming: '#BDB7AD',
    upcomingSoft: '#2D2A26',
    closed: '#8C877E',
    closedSoft: '#26241F',
    danger: '#FF6B6B',
    dangerSoft: '#3D1E1E',
    tabBar: '#191816',
    band: '#2A2416',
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
