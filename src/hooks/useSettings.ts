import { useCallback, useEffect, useState } from 'react';
import { loadSettings, saveSettings, Settings } from '../game/settings';
import { setVolumes } from '../game/sound';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  useEffect(() => {
    saveSettings(settings);
    setVolumes(settings.sfxVol, settings.musicVol);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  return { settings, updateSettings };
}
