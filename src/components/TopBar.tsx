import React from 'react';
import { FloatingPopup } from '../hooks/useGame';
import { Theme } from './theme';

interface Props {
  theme: Theme;
  isDark: boolean;
  buttonStyle: React.CSSProperties;
  zoomStyle: React.CSSProperties;
  levelId: number;
  levelTitle: string;
  displayScore: number;
  scoreBump: boolean;
  popups: FloatingPopup[];
  claimable: boolean;
  musicOn: boolean;
  soundOn: boolean;
  onGarden: () => void;
  onDaily: () => void;
  onMusic: () => void;
  onSound: () => void;
  onTheme: () => void;
}

export const TopBar: React.FC<Props> = ({
  theme,
  isDark,
  buttonStyle,
  zoomStyle,
  levelId,
  levelTitle,
  displayScore,
  scoreBump,
  popups,
  claimable,
  musicOn,
  soundOn,
  onGarden,
  onDaily,
  onMusic,
  onSound,
  onTheme,
}) => (
  <div
    style={{
      width: '100%',
      maxWidth: '460px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '10px',
      ...zoomStyle,
    }}
  >
    <div>
      <div style={{ fontSize: '18px', fontWeight: 700 }}>
        Уровень {levelId} · {levelTitle}
      </div>
      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'baseline' }}>
        <span
          style={{
            fontSize: '14px',
            color: theme.muted,
            fontVariantNumeric: 'tabular-nums',
            transform: scoreBump ? 'scale(1.08)' : 'scale(1)',
            transition: 'transform 0.2s ease-out',
          }}
        >
          Очки: {displayScore}
        </span>
        {popups.map((p) => (
          <span
            key={p.id}
            style={{
              position: 'absolute',
              left: '100%',
              top: '-2px',
              marginLeft: '8px',
              fontSize: '15px',
              fontWeight: 700,
              color: theme.accent,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              animation: 'scoreFloatUp 0.9s ease-out forwards',
            }}
          >
            {p.text}
          </span>
        ))}
      </div>
    </div>

    <div style={{ display: 'flex', gap: '7px' }}>
      <button onClick={onGarden} style={buttonStyle} aria-label="Мой сад">
        🌱
      </button>
      <button onClick={onDaily} style={{ ...buttonStyle, position: 'relative' }} aria-label="Подарок дня">
        🎁
        {claimable && (
          <span
            style={{
              position: 'absolute',
              top: '-3px',
              right: '-3px',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: '#C96A5B',
              border: `2px solid ${theme.card}`,
            }}
          />
        )}
      </button>
      <button
        onClick={onMusic}
        style={{ ...buttonStyle, opacity: musicOn ? 1 : 0.45 }}
        aria-label="Переключить музыку"
      >
        🎵
      </button>
      <button onClick={onSound} style={buttonStyle} aria-label="Переключить звуки">
        {soundOn ? '🔊' : '🔇'}
      </button>
      <button onClick={onTheme} style={buttonStyle} aria-label="Сменить тему">
        {isDark ? '☀' : '☾'}
      </button>
    </div>
  </div>
);
