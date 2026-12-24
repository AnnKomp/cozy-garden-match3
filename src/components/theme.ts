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

export function getTheme(isDark: boolean): Theme {
  return {
    bg: isDark
      ? 'radial-gradient(circle at top, #2E2A25 0%, #201E1B 100%)'
      : 'radial-gradient(circle at top, #FAF5EC 0%, #EDE3D3 100%)',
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
