export type ThemeId = 'dark' | 'light' | 'newspaper';
export type ThemePreference = 'system' | ThemeId;

export interface ThemeColors {
  // Backgrounds
  bg: string;
  bgSecondary: string;
  card: string;
  cardElevated: string;
  elevatedCard: string;

  // Borders
  border: string;
  borderSubtle: string;
  borderCyan: string;

  // Brand Accents
  cyan: string;
  cyanGlow: string;
  highlight: string;
  green: string;
  greenGlow: string;
  positive: string;
  settled: string;
  purple: string;
  purpleGlow: string;
  accentSecondary: string;
  amber: string;
  danger: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  // Semantic Surfaces & Overlays
  backdrop: string;
  subtleSurface: string;
  subtleBorder: string;
  cyanSurface: string;
  cyanSurfaceStrong: string;
  cyanBorder: string;
  purpleSurface: string;
  purpleBorder: string;
  greenSurface: string;
  greenBorder: string;
  dangerSurface: string;
  dangerBorder: string;
  amberSurface: string;
  amberBorder: string;
  selectedChipBg: string;
  gradientButtonText: string;
  disabledButtonBg: string;
  switchTrackOff: string;
  particleLine: string;

  // Utility / standard
  white: string;
  black: string;
  transparent: string;

  // Legacy mappings for backwards compatibility
  primary: string;
  primaryDark: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  textGray: string;
  error: string;
  success: string;
  warning: string;
}

export interface GradientTokens {
  primary: readonly [string, string];
  greenCyan: readonly [string, string];
  cardTopLine: readonly [string, string, string];
  buttonGlass: readonly [string, string];
}

export const DarkColors: ThemeColors = {
  // Backgrounds (synced with freesplit-icon.png)
  bg: '#02060B',
  bgSecondary: '#050C14',
  card: '#07111C',
  cardElevated: '#07111C',
  elevatedCard: '#07111C',

  // Borders
  border: '#123043',
  borderSubtle: 'rgba(0, 217, 255, 0.15)',
  borderCyan: 'rgba(0, 217, 255, 0.4)',

  // Brand Accents (synced with freesplit-icon.png)
  cyan: '#00D9FF',
  cyanGlow: 'rgba(0, 217, 255, 0.25)',
  highlight: '#00D9FF',
  green: '#00F5A0',
  greenGlow: 'rgba(0, 245, 160, 0.25)',
  positive: '#00F5A0',
  settled: '#00F5A0',
  purple: '#7C3CFF',
  purpleGlow: 'rgba(124, 60, 255, 0.25)',
  accentSecondary: '#7C3CFF',
  amber: '#FFAA00',
  danger: '#FF4D6D',

  // Text
  textPrimary: '#F4F8FC',
  textSecondary: '#8A98A8',
  textMuted: '#526273',

  // Semantic Surfaces & Overlays
  backdrop: 'rgba(2, 6, 11, 0.85)',
  subtleSurface: 'rgba(255, 255, 255, 0.04)',
  subtleBorder: 'rgba(0, 217, 255, 0.12)',
  cyanSurface: 'rgba(0, 217, 255, 0.08)',
  cyanSurfaceStrong: 'rgba(0, 217, 255, 0.15)',
  cyanBorder: 'rgba(0, 217, 255, 0.35)',
  purpleSurface: 'rgba(124, 60, 255, 0.15)',
  purpleBorder: 'rgba(124, 60, 255, 0.4)',
  greenSurface: 'rgba(0, 245, 160, 0.12)',
  greenBorder: 'rgba(0, 245, 160, 0.35)',
  dangerSurface: 'rgba(255, 77, 109, 0.1)',
  dangerBorder: 'rgba(255, 77, 109, 0.4)',
  amberSurface: 'rgba(255, 170, 0, 0.08)',
  amberBorder: 'rgba(255, 170, 0, 0.25)',
  selectedChipBg: '#092232',
  gradientButtonText: '#02060B',
  disabledButtonBg: '#0D1B28',
  switchTrackOff: '#102231',
  particleLine: '#00D9FF',

  // Utility / standard
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Legacy mappings
  primary: '#00D9FF',
  primaryDark: '#02060B',
  secondary: '#7C3CFF',
  background: '#02060B',
  surface: '#07111C',
  text: '#F4F8FC',
  textGray: '#8A98A8',
  error: '#FF4D6D',
  success: '#00F5A0',
  warning: '#FFAA00',
};

export const LightColors: ThemeColors = {
  // Backgrounds
  bg: '#F4F8FC',
  bgSecondary: '#EAF1F8',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  elevatedCard: '#FFFFFF',

  // Borders
  border: '#D4E1EE',
  borderSubtle: 'rgba(0, 145, 178, 0.18)',
  borderCyan: 'rgba(0, 145, 178, 0.42)',

  // Brand Accents (AA-legible light equivalents harmonized with icon hues)
  cyan: '#0091B2',
  cyanGlow: 'rgba(0, 145, 178, 0.16)',
  highlight: '#0091B2',
  green: '#009E66',
  greenGlow: 'rgba(0, 158, 102, 0.16)',
  positive: '#009E66',
  settled: '#009E66',
  purple: '#6228E8',
  purpleGlow: 'rgba(98, 40, 232, 0.16)',
  accentSecondary: '#6228E8',
  amber: '#C47700',
  danger: '#D92D4C',

  // Text
  textPrimary: '#07111C',
  textSecondary: '#475A6E',
  textMuted: '#6E8195',

  // Semantic Surfaces & Overlays
  backdrop: 'rgba(7, 17, 28, 0.55)',
  subtleSurface: 'rgba(7, 17, 28, 0.04)',
  subtleBorder: 'rgba(0, 145, 178, 0.14)',
  cyanSurface: 'rgba(0, 145, 178, 0.08)',
  cyanSurfaceStrong: 'rgba(0, 145, 178, 0.14)',
  cyanBorder: 'rgba(0, 145, 178, 0.35)',
  purpleSurface: 'rgba(98, 40, 232, 0.1)',
  purpleBorder: 'rgba(98, 40, 232, 0.35)',
  greenSurface: 'rgba(0, 158, 102, 0.1)',
  greenBorder: 'rgba(0, 158, 102, 0.32)',
  dangerSurface: 'rgba(217, 45, 76, 0.09)',
  dangerBorder: 'rgba(217, 45, 76, 0.35)',
  amberSurface: 'rgba(196, 119, 0, 0.09)',
  amberBorder: 'rgba(196, 119, 0, 0.28)',
  selectedChipBg: 'rgba(0, 145, 178, 0.12)',
  gradientButtonText: '#FFFFFF',
  disabledButtonBg: '#DCE6F0',
  switchTrackOff: '#CBD8E6',
  particleLine: '#0091B2',

  // Utility / standard
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Legacy mappings
  primary: '#0091B2',
  primaryDark: '#07111C',
  secondary: '#6228E8',
  background: '#F4F8FC',
  surface: '#FFFFFF',
  text: '#07111C',
  textGray: '#475A6E',
  error: '#D92D4C',
  success: '#009E66',
  warning: '#C47700',
};

export const NewspaperColors: ThemeColors = {
  // Broadsheet newsprint paper & crisp printer's ink
  bg: '#F5F2EB',
  bgSecondary: '#ECE7DC',
  card: '#FDFBF7',
  cardElevated: '#FDFBF7',
  elevatedCard: '#FDFBF7',

  // Editorial ink rules
  border: '#BFB8A8',
  borderSubtle: 'rgba(17, 17, 17, 0.16)',
  borderCyan: '#111111',

  // Strict monochrome ink accents
  cyan: '#111111',
  cyanGlow: 'rgba(17, 17, 17, 0.14)',
  highlight: '#111111',
  green: '#111111',
  greenGlow: 'rgba(17, 17, 17, 0.14)',
  positive: '#111111',
  settled: '#111111',
  purple: '#333333',
  purpleGlow: 'rgba(51, 51, 51, 0.14)',
  accentSecondary: '#333333',
  amber: '#4A4A4A',
  danger: '#1A1A1A',

  // Ink typography scale
  textPrimary: '#111111',
  textSecondary: '#3D3D3D',
  textMuted: '#68645C',

  // Monochrome surfaces & overlays
  backdrop: 'rgba(17, 17, 17, 0.65)',
  subtleSurface: 'rgba(17, 17, 17, 0.04)',
  subtleBorder: 'rgba(17, 17, 17, 0.14)',
  cyanSurface: 'rgba(17, 17, 17, 0.06)',
  cyanSurfaceStrong: 'rgba(17, 17, 17, 0.12)',
  cyanBorder: 'rgba(17, 17, 17, 0.45)',
  purpleSurface: 'rgba(17, 17, 17, 0.07)',
  purpleBorder: 'rgba(17, 17, 17, 0.35)',
  greenSurface: 'rgba(17, 17, 17, 0.07)',
  greenBorder: 'rgba(17, 17, 17, 0.4)',
  dangerSurface: 'rgba(17, 17, 17, 0.07)',
  dangerBorder: 'rgba(17, 17, 17, 0.5)',
  amberSurface: 'rgba(17, 17, 17, 0.06)',
  amberBorder: 'rgba(17, 17, 17, 0.32)',
  selectedChipBg: 'rgba(17, 17, 17, 0.11)',
  gradientButtonText: '#FDFBF7',
  disabledButtonBg: '#DCD6CA',
  switchTrackOff: '#C9C2B4',
  particleLine: '#111111',

  // Utility / standard
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Legacy mappings
  primary: '#111111',
  primaryDark: '#111111',
  secondary: '#333333',
  background: '#F5F2EB',
  surface: '#FDFBF7',
  text: '#111111',
  textGray: '#3D3D3D',
  error: '#1A1A1A',
  success: '#111111',
  warning: '#4A4A4A',
};

export const ThemePalettes: Record<ThemeId, ThemeColors> = {
  dark: DarkColors,
  light: LightColors,
  newspaper: NewspaperColors,
};

export const ThemeGradients: Record<ThemeId, GradientTokens> = {
  dark: {
    primary: ['#00D9FF', '#7C3CFF'],
    greenCyan: ['#00F5A0', '#00D9FF'],
    cardTopLine: ['transparent', 'rgba(0, 217, 255, 0.35)', 'transparent'],
    buttonGlass: ['rgba(0, 217, 255, 0.15)', 'rgba(0, 217, 255, 0.05)'],
  },
  light: {
    primary: ['#0091B2', '#6228E8'],
    greenCyan: ['#009E66', '#0091B2'],
    cardTopLine: ['transparent', 'rgba(0, 145, 178, 0.3)', 'transparent'],
    buttonGlass: ['rgba(0, 145, 178, 0.12)', 'rgba(0, 145, 178, 0.04)'],
  },
  newspaper: {
    primary: ['#111111', '#2B2B2B'],
    greenCyan: ['#111111', '#444444'],
    cardTopLine: ['#111111', '#111111', '#111111'],
    buttonGlass: ['rgba(17, 17, 17, 0.08)', 'rgba(17, 17, 17, 0.03)'],
  },
};

// Backwards-compatible static exports (Dark mode defaults)
export const Colors = DarkColors;
export const Gradients = ThemeGradients.dark;
