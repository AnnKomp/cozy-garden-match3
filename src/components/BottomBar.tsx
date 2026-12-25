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
  onRestart?: () => void;
  onSettings: () => void;
  onAchievements: () => void;
}

const ICON_HOME = '\ud83c\udfe0';
const ICON_RESTART = '\ud83d\udd04';
const ICON_SETTINGS = '\u2699\ufe0f';
const ICON_MEDAL = '\ud83c\udfc5';
const LABEL_HOME = '\u0414\u043e\u043c\u043e\u0439';
const LABEL_RESTART = '\u041d\u0430\u0447\u0430\u0442\u044c \u0443\u0440\u043e\u0432\u0435\u043d\u044c \u0437\u0430\u043d\u043e\u0432\u043e';
const LABEL_SETTINGS = '\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438';
const LABEL_BADGES = '\u0417\u043d\u0430\u0447\u043a\u0438';
const RESTART_QUESTION =
  '\u041d\u0430\u0447\u0430\u0442\u044c \u0443\u0440\u043e\u0432\u0435\u043d\u044c \u0441\u043d\u0430\u0447\u0430\u043b\u0430? \u041f\u0440\u043e\u0433\u0440\u0435\u0441\u0441 \u044d\u0442\u043e\u0433\u043e \u0443\u0440\u043e\u0432\u043d\u044f \u0441\u0431\u0440\u043e\u0441\u0438\u0442\u0441\u044f.';

function restartLevel() {
  if (!window.confirm(RESTART_QUESTION)) return;
  try {
    localStorage.removeItem('mom_save');
  } catch {
    /* ignore */
  }
  window.location.reload();
}

export const BottomBar: React.FC<Props> = ({
  theme,
  buttonStyle,
  zoomStyle,
  notice,
  unlockedCount,
  onHome,
  onRestart,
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
    <button onClick={onHome} style={buttonStyle} aria-label={LABEL_HOME}>
      {ICON_HOME}
    </button>
    <button onClick={onRestart ?? restartLevel} style={buttonStyle} aria-label={LABEL_RESTART}>
      {ICON_RESTART}
    </button>
    <div style={{ flex: 1, fontSize: '14px', fontWeight: 600, color: theme.accent, lineHeight: 1.2 }}>{notice}</div>
    <button onClick={onSettings} style={buttonStyle} aria-label={LABEL_SETTINGS}>
      {ICON_SETTINGS}
    </button>
    <button
      onClick={onAchievements}
      style={{ ...buttonStyle, fontSize: '14px', whiteSpace: 'nowrap' }}
      aria-label={LABEL_BADGES}
    >
      {ICON_MEDAL} {unlockedCount}/{ACHIEVEMENTS.length}
    </button>
  </div>
);
