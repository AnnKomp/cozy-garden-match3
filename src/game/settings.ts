export interface Settings {
  textScale: number;
  sfxVol: number;
  musicVol: number;
  calm: boolean;
  hints: boolean;
  noFail: boolean;
  haptics: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  textScale: 1,
  sfxVol: 1,
  musicVol: 1,
  calm: false,
  hints: true,
  noFail: false,
  haptics: true,
};

const KEY = 'mom_settings';

const clamp01 = (v: unknown, fallback: number) => {
  const n = Number(v);
  if (Number.isNaN(n)) return fallback;
  return Math.max(0, Math.min(1, n));
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const scale = Number(p.textScale);
      return {
        textScale: scale === 1.15 || scale === 1.3 ? scale : 1,
        sfxVol: clamp01(p.sfxVol, 1),
        musicVol: clamp01(p.musicVol, 1),
        calm: p.calm === true,
        hints: p.hints !== false,
        noFail: p.noFail === true,
        haptics: p.haptics !== false,
      };
    }
  } catch {
    /* ignore */
  }
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function isNewPlayer(): boolean {
  try {
    return !localStorage.getItem('mom_tutorial') && !localStorage.getItem('mom_level');
  } catch {
    return false;
  }
}

export function markTutorialSeen() {
  try {
    localStorage.setItem('mom_tutorial', '1');
  } catch {
    /* ignore */
  }
}
