import { Platform, type TextStyle } from 'react-native';

/** 글자색은 흰/옅은 회색 배경에서 대비 4.5:1 이상 (WCAG AA) — 바꿀 때 대비를 다시 확인하세요 */
/**
 * 색 체계 — 앱 캐릭터 '집'에 맞춘 따뜻한 팔레트.
 * · ink(먹색): 캐릭터 테두리·지붕 → 글자와 강한 강조
 * · brand(노랑): 캐릭터의 반짝이·우산 → 큰 버튼과 브랜드 포인트 (글자는 ink)
 * · primary(파랑): 빗방울 → 링크·선택·숫자 강조처럼 '글자'로 쓰는 강조색 (흰 바탕 대비 4.5:1 이상)
 * · 배경·회색은 캐릭터 몸통 같은 크림빛이 살짝 도는 따뜻한 회색
 */
export const Colors = {
  light: {
    text: '#1F1E1C',
    textSecondary: '#4D4A45',
    textTertiary: '#6B665E',
    background: '#FFFFFF',
    card: '#FFFFFF',
    subtle: '#FAF8F4', // 아주 옅은 박스
    fill: '#F3F0EA', // 입력창·칩·회색 버튼
    divider: '#F3F0EA', // 구역을 나누는 굵은 띠
    pressed: '#F3F0EA', // 행을 눌렀을 때
    border: '#E8E3DA',
    brand: '#FFC93C', // 노랑: 큰 버튼·브랜드 포인트
    brandPressed: '#F5B914',
    brandSoft: '#FFF4D4',
    onBrand: '#1F1E1C',
    primary: '#2563D9', // 파랑: 글자 강조·링크·선택
    primaryPressed: '#1D50B5',
    primarySoft: '#EAF1FF',
    onPrimary: '#FFFFFF',
    open: '#0F7A4A',
    openSoft: '#E3F5EB',
    upcoming: '#A55800',
    upcomingSoft: '#FFF1DC',
    closed: '#6B665E',
    closedSoft: '#F3F0EA',
    danger: '#D33B3B', // 캐릭터 하트보다 진한 코랄레드
    dangerSoft: '#FDECEA',
    tabBar: '#FFFFFF',
    band: '#FFF6DE', // 홈 상단 크림색 띠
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
    brand: '#FFC93C',
    brandPressed: '#F5B914',
    brandSoft: '#3A3018',
    onBrand: '#1F1E1C',
    primary: '#6FA6FF',
    primaryPressed: '#5794FA',
    primarySoft: '#1C2A44',
    onPrimary: '#0E1726',
    open: '#3CCB8A',
    openSoft: '#14342A',
    upcoming: '#FFAE4A',
    upcomingSoft: '#3A2A14',
    closed: '#9D978C',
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
