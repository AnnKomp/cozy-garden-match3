import React from 'react';
import { SpecialType, TileKind } from '../game/types';
import './bonus.css';

interface Props {
  kind: TileKind;
  special: SpecialType;
  isDark: boolean;
  isDropItem?: boolean;
}

const PALETTE: Record<
  TileKind,
  { main: string; light: string; dark: string; accent: string }
> = {
  flower: { main: '#C96A5B', light: '#E39081', dark: '#9E4B3E', accent: '#E8B858' },
  berry:  { main: '#8B5E83', light: '#B385AB', dark: '#633D5D', accent: '#6B9975' },
  leaf:   { main: '#4F9A57', light: '#86C48D', dark: '#2F6B3A', accent: '#E4F2DE' },
  sun:    { main: '#D49A3A', light: '#EDBE6B', dark: '#A6721F', accent: '#FFF1CC' },
  drop:   { main: '#4D88C4', light: '#86B4E0', dark: '#2F5F93', accent: '#E6F2FC' },
  gem:    { main: '#D9729E', light: '#EFA3C2', dark: '#A94C78', accent: '#FCE4EE' },
};

const RAINBOW_PETALS = ['#C96A5B', '#D49A3A', '#5F8D6B', '#4E8C8A', '#5A7FA3', '#8B5E83'];

export const TileIcon: React.FC<Props> = ({ kind, special, isDark, isDropItem }) => {
  const c = PALETTE[kind];

  // Плетеная корзинка, которую нужно спустить вниз
  if (isDropItem) {
    return (
      <div
        style={{
          position: 'relative',
          width: '86%',
          height: '86%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          filter: isDark
            ? 'drop-shadow(0 3px 5px rgba(0,0,0,0.45))'
            : 'drop-shadow(0 3px 4px rgba(62,56,50,0.2))',
        }}
      >
        <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
          <path
            d="M18 30 C18 14, 46 14, 46 30"
            fill="none"
            stroke="#9C6B3B"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M12 30 L52 30 L46 52 Q45 55 41 55 L23 55 Q19 55 18 52 Z" fill="#C48B4E" />
          <rect x="10" y="27" width="44" height="6" rx="3" fill="#A6713A" />
          <path
            d="M22 34 L24 53 M32 34 L32 53 M42 34 L40 53 M15 41 L49 41 M17 48 L47 48"
            stroke="#8C5B2B"
            strokeWidth="2"
            opacity="0.55"
          />
          <circle cx="32" cy="28" r="5" fill="#C96A5B" />
          <circle cx="32" cy="28" r="2" fill="#FFF1CC" />
        </svg>
      </div>
    );
  }

  if (special === 'rainbow') {
    return (
      <div
        className="bonus-breathe"
        style={{
          position: 'relative',
          width: '88%',
          height: '88%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          filter: isDark
            ? 'drop-shadow(0 0 8px rgba(232,197,123,0.45))'
            : 'drop-shadow(0 3px 6px rgba(184,125,59,0.3))',
        }}
      >
        <svg className="bonus-rainbow" viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill={isDark ? '#3D372E' : '#FFF7E8'} opacity="0.9" />
          {RAINBOW_PETALS.map((color, i) => (
            <ellipse
              key={color}
              cx="32"
              cy="16"
              rx="7.5"
              ry="12"
              fill={color}
              transform={`rotate(${i * 60} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="9.5" fill="#E8B858" />
          <circle cx="32" cy="32" r="5" fill="#FFF7DF" />
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '82%',
        height: '82%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        filter: isDark
          ? 'drop-shadow(0 3px 4px rgba(0,0,0,0.35))'
          : 'drop-shadow(0 3px 3px rgba(62,56,50,0.14))',
      }}
    >
      <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
        {kind === 'flower' && (
          <g>
            {[0, 72, 144, 216, 288].map((angle) => (
              <ellipse
                key={angle}
                cx="32"
                cy="18"
                rx="9.5"
                ry="13"
                fill={c.main}
                transform={`rotate(${angle} 32 32)`}
              />
            ))}
            {[0, 72, 144, 216, 288].map((angle) => (
              <ellipse
                key={`in-${angle}`}
                cx="32"
                cy="21"
                rx="4.5"
                ry="7"
                fill={c.light}
                opacity="0.65"
                transform={`rotate(${angle} 32 32)`}
              />
            ))}
            <circle cx="32" cy="32" r="9" fill={c.dark} opacity="0.25" />
            <circle cx="32" cy="32" r="7.5" fill={c.accent} />
            <circle cx="29.5" cy="29.5" r="2.2" fill="#FFF7DF" opacity="0.85" />
          </g>
        )}

        {kind === 'leaf' && (
          <g>
            <path
              d="M14 50 C12 24, 30 10, 52 12 C52 34, 38 52, 14 50 Z"
              fill={c.main}
              stroke={c.dark}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M14 50 C12 24, 30 10, 52 12 C38 26, 26 38, 14 50 Z"
              fill={c.light}
              opacity="0.45"
            />
            <path
              d="M12 52 Q30 34 48 16"
              stroke={c.accent}
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />
            <path
              d="M25 39 L24 27 M34 30 L33 20 M29 35 L40 34"
              stroke={c.accent}
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity="0.65"
            />
          </g>
        )}

        {kind === 'berry' && (
          <g>
            <path d="M32 16 C26 10, 20 11, 20 16 C24 18, 28 18, 32 16 Z" fill={c.accent} />
            <path d="M32 16 C38 10, 44 11, 44 16 C40 18, 36 18, 32 16 Z" fill={c.accent} />
            <path d="M32 16 L32 9" stroke={c.accent} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="24" cy="28" r="9.5" fill={c.main} />
            <circle cx="40" cy="28" r="9.5" fill={c.main} />
            <circle cx="21" cy="39" r="9" fill={c.dark} opacity="0.85" />
            <circle cx="43" cy="39" r="9" fill={c.dark} opacity="0.85" />
            <circle cx="32" cy="34" r="10.5" fill={c.main} />
            <circle cx="32" cy="46" r="9.5" fill={c.main} />
            <circle cx="29" cy="30" r="3" fill={c.light} opacity="0.7" />
            <circle cx="22" cy="25" r="2.4" fill={c.light} opacity="0.6" />
            <circle cx="30" cy="43" r="2.4" fill={c.light} opacity="0.55" />
          </g>
        )}

        {kind === 'sun' && (
          <g>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
              <ellipse
                key={angle}
                cx="32"
                cy="11"
                rx="3.2"
                ry="6"
                fill={c.main}
                opacity="0.85"
                transform={`rotate(${angle} 32 32)`}
              />
            ))}
            <circle cx="32" cy="32" r="16" fill={c.main} />
            <circle cx="32" cy="32" r="12.5" fill={c.light} />
            <circle cx="27" cy="27" r="4.5" fill={c.accent} opacity="0.75" />
          </g>
        )}

        {kind === 'drop' && (
          <g>
            <path
              d="M32 9 C32 9, 51 30, 51 41 A19 19 0 1 1 13 41 C13 30, 32 9, 32 9 Z"
              fill={c.main}
              stroke={c.dark}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M32 14 C32 14, 46 31, 46 40 A14 14 0 0 1 20 46 C26 49, 43 47, 45 36 C46 30, 32 14, 32 14 Z"
              fill={c.dark}
              opacity="0.3"
            />
            <path
              d="M23 36 C21 31, 24 23, 29 18"
              stroke={c.accent}
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.8"
            />
            <circle cx="23" cy="43" r="2.3" fill={c.accent} opacity="0.7" />
          </g>
        )}

        {kind === 'gem' && (
          <g>
            <polygon
              points="32,8 54,32 32,56 10,32"
              fill={c.main}
              stroke={c.dark}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <polygon points="32,8 54,32 32,32" fill={c.light} opacity="0.75" />
            <polygon points="32,8 10,32 32,32" fill={c.light} opacity="0.35" />
            <polygon points="32,56 54,32 32,32" fill={c.dark} opacity="0.4" />
            <polygon points="32,19 43,32 32,45 21,32" fill={c.accent} opacity="0.45" />
            <polygon points="32,19 43,32 32,32" fill="#FFFFFF" opacity="0.45" />
          </g>
        )}

        {special === 'row' && (
          <g opacity="0.92">
            <rect x="4" y="27" width="56" height="10" rx="5" fill={isDark ? '#24221F' : '#FAF6EE'} opacity="0.82" />
            <path className="bonus-stretch-x" d="M14 32 L50 32 M18 26 L11 32 L18 38 M46 26 L53 32 L46 38" stroke="#D49A3A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        )}
        {special === 'col' && (
          <g opacity="0.92">
            <rect x="27" y="4" width="10" height="56" rx="5" fill={isDark ? '#24221F' : '#FAF6EE'} opacity="0.82" />
            <path className="bonus-stretch-y" d="M32 14 L32 50 M26 18 L32 11 L38 18 M26 46 L32 53 L38 46" stroke="#D49A3A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        )}
        {special === 'bomb' && (
          <g>
            <circle className="bonus-ring" cx="32" cy="32" r="24" fill="none" stroke="#E8B858" strokeWidth="3.2" strokeDasharray="6 4" />
            <circle cx="32" cy="32" r="11" fill={isDark ? '#24221F' : '#FAF6EE'} opacity="0.88" />
            <path className="bonus-star" d="M32 24 L34.5 29.5 L40 32 L34.5 34.5 L32 40 L29.5 34.5 L24 32 L29.5 29.5 Z" fill="#D49A3A" />
          </g>
        )}
      </svg>
    </div>
  );
};
