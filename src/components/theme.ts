import type { CSSProperties } from 'react';

export interface Theme {
  bg: string;
  card: string;
  panel: string;
  cell: string;
  text: string;
  muted: string;
  accent: string;
  success: string;
}

type Period = 'morning' | 'day' | 'evening' | 'night';

export function getPeriod(hour: number): Period {
  if (hour >= 21 || hour < 5) return 'night';
  if (hour < 11) return 'morning';
  if (hour < 17) return 'day';
  return 'evening';
}

const LIGHT_BG: Record<Period, [string, string]> = {
  morning: ['#FFF4E3', '#F1DFC4'],
  day: ['#FAF5EC', '#EDE3D3'],
  evening: ['#FBEDE2', '#E9D3C3'],
  night: ['#F1ECEE', '#DDD5D8'],
};

const DARK_BG: Record<Period, [string, string]> = {
  morning: ['#302B26', '#211E1B'],
  day: ['#2E2A25', '#201E1B'],
  evening: ['#2F2825', '#201B1A'],
  night: ['#262A32', '#181B21'],
};

export function getTheme(isDark: boolean, hour: number = new Date().getHours()): Theme {
  const [from, to] = (isDark ? DARK_BG : LIGHT_BG)[getPeriod(hour)];
  return {
    bg: `radial-gradient(circle at top, ${from} 0%, ${to} 100%)`,
    card: isDark ? '#2D2A26' : '#FBF7F0',
    panel: isDark ? '#2B2824' : '#E3D7C4',
    cell: isDark ? '#38342F' : '#FAF6EE',
    text: isDark ? '#EDE6DC' : '#3E3832',
    muted: isDark ? '#B2A89C' : '#7A7065',
    accent: isDark ? '#D4A857' : '#B87D3B',
    success: isDark ? '#7CAD89' : '#4E855D',
  };
}

export function makeButtonStyle(theme: Theme, isDark: boolean): CSSProperties {
  return {
    padding: '9px 13px',
    borderRadius: '14px',
    border: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(62,56,50,0.08)',
    backgroundColor: theme.card,
    color: theme.text,
    fontSize: '15px',
    cursor: 'pointer',
    boxShadow: isDark ? '0 2px 6px rgba(0,0,0,0.28)' : '0 2px 6px rgba(62,56,50,0.08)',
  };
}
