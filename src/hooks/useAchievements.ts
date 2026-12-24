import { useCallback, useRef, useState } from 'react';
import {
  loadStats,
  loadUnlocked,
  newlyUnlocked,
  saveStats,
  saveUnlocked,
  Stats,
} from '../game/achievements';
import { ITEM_INFO, RewardItem } from '../game/rewards';

export function useAchievements(
  showNotice: (text: string, ms?: number) => void,
  addItems: (items: RewardItem[]) => void
) {
  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [unlocked, setUnlocked] = useState<string[]>(() => loadUnlocked());
  const statsRef = useRef<Stats>(stats);
  const unlockedRef = useRef<string[]>(unlocked);

  const commitStats = useCallback(
    (next: Stats, levels: number) => {
      statsRef.current = next;
      setStats(next);
      saveStats(next);

      const fresh = newlyUnlocked(next, levels, unlockedRef.current);
      if (fresh.length === 0) return;

      const ids = [...unlockedRef.current, ...fresh.map((a) => a.id)];
      unlockedRef.current = ids;
      setUnlocked(ids);
      saveUnlocked(ids);

      addItems(fresh.map((a) => a.reward).filter((r): r is RewardItem => !!r));

      const first = fresh[0];
      const extra = first.reward ? ` · ${ITEM_INFO[first.reward].icon}` : '';
      const more = fresh.length > 1 ? ` (+${fresh.length - 1})` : '';
      showNotice(`🏅 Новый значок: ${first.name}${extra}${more}`, 3500);
    },
    [showNotice, addItems]
  );

  return { stats, unlocked, statsRef, commitStats };
}
