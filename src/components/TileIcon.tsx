import React from 'react';
import { SpecialType, TileKind } from '../game/types';

interface Props {
  kind: TileKind;
  special: SpecialType;
  isDark: boolean;
}

const PALETTE: Record<TileKind, { light: string; dark: string }> = {
  flower: { light: '#C96A5B', dark: '#D98273' },
  berry:  { light: '#8B5E83', dark: '#B084A8' },
  leaf:   { light: '#5F8D6B', dark: '#7CAD89' },
  sun:    { light: '#D49A3A', dark: '#E2B05B' },
  drop:   { light: '#5A7FA3', dark: '#7EA3C7' },
  gem:    { light: '#4E8C8A', dark: '#70B0AE' },
};

export const TileIcon: React.FC<Props> = ({ kind, special, isDark }) => {
  const fill = isDark ? PALETTE[kind].dark : PALETTE[kind].light;

  return (
    <div style={{ position: 'relative', width: '78%', height: '78%' }}>
      <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
        {kind === 'flower' && (
          <g fill={fill}>
            <circle cx="32" cy="18" r="10" />
            <circle cx="46" cy="28" r="10" />
            <circle cx="40" cy="45" r="10" />
            <circle cx="24" cy="45" r="10" />
            <circle cx="18" cy="28" r="10" />
            <circle cx="32" cy="32" r="7" fill={isDark ? '#24221F' : '#F4EFE6'} />
          </g>
        )}
        {kind === 'leaf' && (
          <path d="M14 50 C14 22, 34 10, 52 12 C50 32, 38 50, 14 50 Z" fill={fill} />
        )}
        {kind === 'berry' && (
          <path d="M32 10 L54 48 Q56 54 48 54 L16 54 Q8 54 10 48 Z" fill={fill} />
        )}
        {kind === 'sun' && <circle cx="32" cy="32" r="20" fill={fill} />}
        {kind === 'drop' && (
          <path d="M32 10 C32 10, 52 32, 52 42 A20 20 0 1 1 12 42 C12 32, 32 10, 32 10 Z" fill={fill} />
        )}
        {kind === 'gem' && (
          <rect x="16" y="16" width="32" height="32" rx="6" transform="rotate(45 32 32)" fill={fill} />
        )}
      </svg>

      {special !== 'none' && (
        <span
          style={{
            position: 'absolute',
            inset: -4,
            borderRadius: '12px',
            border: `2px solid ${isDark ? '#F4EFE6' : '#3E3832'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: 700,
            color: isDark ? '#F4EFE6' : '#3E3832',
            backgroundColor: isDark ? 'rgba(36,34,31,0.35)' : 'rgba(244,239,230,0.45)',
            pointerEvents: 'none',
          }}
        >
          {special === 'row' ? '↔' : special === 'col' ? '↕' : '✦'}
        </span>
      )}
    </div>
  );
};
