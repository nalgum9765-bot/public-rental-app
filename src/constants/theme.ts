export const Colors = {
  light: {
    text: '#191F28',
    textSecondary: '#6B7684',
    background: '#F4F6F9',
    card: '#FFFFFF',
    border: '#E5E8EB',
    primary: '#2563EB',
    primarySoft: '#E8F0FE',
    open: '#12B76A',
    openSoft: '#E3F8EE',
    upcoming: '#F79009',
    upcomingSoft: '#FEF3E2',
    closed: '#98A2B3',
    closedSoft: '#F2F4F7',
    danger: '#E5484D',
  },
  dark: {
    text: '#F2F4F6',
    textSecondary: '#9EA7B3',
    background: '#0F1115',
    card: '#1A1D23',
    border: '#2A2F37',
    primary: '#5B8DEF',
    primarySoft: '#1C2A45',
    open: '#3CCB86',
    openSoft: '#14301F',
    upcoming: '#F5A524',
    upcomingSoft: '#3A2A10',
    closed: '#7D8796',
    closedSoft: '#22262D',
    danger: '#FF6B6B',
  },
} as const;

export type Palette = (typeof Colors)['light'] | (typeof Colors)['dark'];

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;
