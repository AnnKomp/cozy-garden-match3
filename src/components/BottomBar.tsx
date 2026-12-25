import React from 'react';
import { ACHIEVEMENTS } from '../game/achievements';
import { Theme } from './theme';

interface Props {
  theme: Theme;
  buttonStyle: React.CSSProperties;
  zoomStyle: React.CSSProperties;
  notice: string;
  unlockedCount: number;
  onHome: () => void;
  onSettings: () => void;
  onAchievements: () => void;
}

export const BottomBar: React.FC<Props> = ({
  theme,
  buttonStyle,
  zoomStyle,
  notice,
  unlockedCount,
  onHome,
  onSettings,
  onAchievements,
}) => (
  <div
    style={{
      width: '100%',
      maxWidth: '460px',
      minHeight: '40px',
      marginTop: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '8px',
      ...zoomStyle,
    }}
  >
    <button onClick={onHome} style={{ ...buttonStyle, fontSize: '14px', whiteSpace: 'nowrap' }} aria-label="Домой">
      🏠 Домой
    </button>
    <div style={{ flex: 1, fontSize: '16px', fontWeight: 600, color: theme.accent }}>{notice}</div>
    <button onClick={onSettings} style={buttonStyle} aria-label="Настройки">
      ⚙️
    </button>
    <button
      onClick={onAchievements}
      style={{ ...buttonStyle, fontSize: '14px', whiteSpace: 'nowrap' }}
      aria-label="Значки"
    >
      🏅 {unlockedCount}/{ACHIEVEMENTS.length}
    </button>
  </div>
);
