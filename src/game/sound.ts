import type { SpecialType } from './types';

let ctx: AudioContext | null = null;
let sfxVolume = 1;
let musicVolume = 1;
let hapticsOn = true;

export type BonusSoundKind = 'line' | 'bomb' | 'rainbow' | 'wonder';

export function setVolumes(sfx: number, musicVol: number) {
  sfxVolume = Math.max(0, Math.min(1, sfx));
  musicVolume = Math.max(0, Math.min(1, musicVol));
}

export function setHaptics(on: boolean) {
  hapticsOn = on;
}

function buzz(pattern: number | number[]) {
  if (!hapticsOn || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* ignore */
  }
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playTone(
  freq: number,
  duration: number,
  volume = 0.12,
  type: OscillatorType = 'sine',
  delay = 0,
  attack = 0.015,
  bus: 'sfx' | 'music' = 'sfx'
) {
  const audio = getContext();
  if (!audio) return;

  const scale = bus === 'music' ? musicVolume : sfxVolume;
  if (scale <= 0.001) return;
  const peak = volume * scale;

  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(audio.destination);

  osc.start(now);
  osc.stop(now + duration + 0.05);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

interface Mood {
  chords: number[][];
  melody: number[];
  melodyType: OscillatorType;
  level: number;
}

const MOODS: Record<'morning' | 'day' | 'evening' | 'night', Mood> = {
  morning: {
    chords: [
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
    ],
    melody: [659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33],
    melodyType: 'triangle',
    level: 1,
  },
  day: {
    chords: [
      [261.63, 329.63, 493.88],
      [220.0, 329.63, 392.0],
      [174.61, 261.63, 329.63],
      [196.0, 293.66, 329.63],
    ],
    melody: [523.25, 659.25, 587.33, 493.88, 440.0, 523.25, 392.0, 440.0],
    melodyType: 'triangle',
    level: 1,
  },
  evening: {
    chords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
      [164.81, 196.0, 246.94],
    ],
    melody: [440.0, 523.25, 493.88, 440.0, 392.0, 440.0, 329.63, 392.0],
    melodyType: 'sine',
    level: 0.9,
  },
  night: {
    chords: [
      [130.81, 196.0, 246.94],
      [110.0, 164.81, 196.0],
      [87.31, 130.81, 164.81],
      [98.0, 146.83, 196.0],
    ],
    melody: [392.0, 329.63, 392.0, 293.66, 329.63, 261.63, 293.66, 246.94],
    melodyType: 'sine',
    level: 0.75,
  },
};

function currentMood(): Mood {
  const h = new Date().getHours();
  if (h >= 21 || h < 5) return MOODS.night;
  if (h < 11) return MOODS.morning;
  if (h < 17) return MOODS.day;
  return MOODS.evening;
}

let musicTimer: number | null = null;
let stepIndex = 0;

function playMusicStep() {
  if (typeof document !== 'undefined' && document.hidden) return;
  const mood = currentMood();
  const chord = mood.chords[stepIndex % mood.chords.length];
  chord.forEach((freq, i) => {
    playTone(freq, 3.2, 0.022 * mood.level, 'sine', i * 0.12, 0.6, 'music');
  });

  const melodyFreq = mood.melody[stepIndex % mood.melody.length];
  playTone(melodyFreq, 1.8, 0.02 * mood.level, mood.melodyType, 1.1, 0.08, 'music');
  stepIndex += 1;
}

export const music = {
  start() {
    if (musicTimer !== null) return;
    getContext();
    playMusicStep();
    musicTimer = window.setInterval(playMusicStep, 2600);
  },
  stop() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  },
  isRunning() {
    return musicTimer !== null;
  },
};

export const sound = {
  select(enabled: boolean) {
    if (!enabled) return;
    playTone(440, 0.08, 0.06, 'sine');
  },
  swap(enabled: boolean) {
    if (!enabled) return;
    playTone(330, 0.09, 0.07, 'triangle');
  },
  invalid(enabled: boolean) {
    if (!enabled) return;
    playTone(220, 0.12, 0.07, 'sine', 0);
    playTone(185, 0.14, 0.06, 'sine', 0.08);
  },
  match(enabled: boolean, comboStep = 0) {
    if (!enabled) return;
    const baseIdx = Math.min(comboStep, PENTATONIC.length - 2);
    playTone(PENTATONIC[baseIdx], 0.24, 0.11, 'sine', 0);
    playTone(PENTATONIC[baseIdx + 1], 0.28, 0.09, 'triangle', 0.06);
  },
  bonus(enabled: boolean) {
    if (!enabled) return;
    [0, 2, 3, 5].forEach((idx, i) => {
      playTone(PENTATONIC[idx], 0.34, 0.11, 'sine', i * 0.065);
    });
  },
  spawn(enabled: boolean, special: SpecialType) {
    if (special === 'none') return;
    buzz(special === 'rainbow' ? [12, 40, 12] : 10);
    if (!enabled) return;
    if (special === 'row' || special === 'col') {
      [0, 3, 5].forEach((idx, i) => {
        playTone(PENTATONIC[idx], 0.22, 0.08, 'triangle', i * 0.05);
      });
      playTone(PENTATONIC[7], 0.3, 0.04, 'sine', 0.16);
    } else if (special === 'bomb') {
      playTone(130.81, 0.45, 0.14, 'sine', 0, 0.02);
      playTone(196.0, 0.3, 0.08, 'triangle', 0.06);
      playTone(PENTATONIC[4], 0.25, 0.05, 'sine', 0.18);
    } else {
      PENTATONIC.forEach((freq, i) => {
        playTone(freq, 0.3, 0.06, 'sine', i * 0.05);
      });
    }
  },
  activate(enabled: boolean, kind: BonusSoundKind) {
    if (kind === 'line') buzz(15);
    else if (kind === 'bomb') buzz(40);
    else if (kind === 'rainbow') buzz([15, 40, 15]);
    else buzz([20, 40, 20, 40, 30]);
    if (!enabled) return;
    if (kind === 'line') {
      [7, 5, 4, 3, 2, 0].forEach((idx, i) => {
        playTone(PENTATONIC[idx], 0.16, 0.08, 'triangle', i * 0.035);
      });
    } else if (kind === 'bomb') {
      playTone(98.0, 0.55, 0.18, 'sine', 0, 0.01);
      playTone(146.83, 0.4, 0.1, 'triangle', 0.02);
      playTone(73.42, 0.7, 0.12, 'sine', 0.05, 0.02);
    } else if (kind === 'rainbow') {
      [0, 2, 3, 5, 7].forEach((idx, i) => {
        playTone(PENTATONIC[idx], 0.4, 0.1, 'sine', i * 0.06);
      });
      playTone(PENTATONIC[7] * 0.75, 0.6, 0.05, 'sine', 0.35);
    } else {
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, i) => {
        playTone(freq, 0.9, 0.09, 'sine', i * 0.05);
      });
      [5, 6, 7].forEach((idx, i) => {
        playTone(PENTATONIC[idx], 0.35, 0.05, 'triangle', 0.4 + i * 0.07);
      });
    }
  },
  win(enabled: boolean) {
    buzz([20, 60, 20]);
    if (!enabled) return;
    [0, 2, 3, 5, 7].forEach((idx, i) => {
      playTone(PENTATONIC[idx], 0.45, 0.12, 'sine', i * 0.09);
    });
  },
  shuffle(enabled: boolean) {
    if (!enabled) return;
    [0, 2, 4].forEach((idx, i) => {
      playTone(PENTATONIC[idx], 0.18, 0.07, 'sine', i * 0.07);
    });
  },
};
