import { useEffect, useState } from 'react';
import { music, sound } from '../game/sound';

export function usePrefs() {
  const [isDark, setIsDark] = useState<boolean>(() => localStorage.getItem('mom_theme') === 'dark');
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem('mom_sound') !== 'off');
  const [musicOn, setMusicOn] = useState<boolean>(() => localStorage.getItem('mom_music') !== 'off');

  useEffect(() => {
    return () => music.stop();
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem('mom_theme', next ? 'dark' : 'light');
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    localStorage.setItem('mom_sound', next ? 'on' : 'off');
    if (next) sound.select(true);
  };

  const toggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    localStorage.setItem('mom_music', next ? 'on' : 'off');
    if (next) music.start();
    else music.stop();
  };

  const ensureMusicStarted = () => {
    if (musicOn && !music.isRunning()) music.start();
  };

  return { isDark, soundOn, musicOn, toggleTheme, toggleSound, toggleMusic, ensureMusicStarted };
}
