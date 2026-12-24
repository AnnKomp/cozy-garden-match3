import { Dispatch, SetStateAction, useState } from 'react';
import {
  canClaimToday,
  claimDaily,
  DailyState,
  Inventory,
  loadDaily,
  saveDaily,
  saveInventory,
} from '../game/rewards';
import { sound } from '../game/sound';

interface Options {
  inv: Inventory;
  setInv: Dispatch<SetStateAction<Inventory>>;
  startOpen: boolean;
  soundOn: boolean;
}

export function useDaily({ inv, setInv, startOpen, soundOn }: Options) {
  const [daily, setDaily] = useState<DailyState>(() => loadDaily());
  const [showDaily, setShowDaily] = useState<boolean>(() => startOpen && canClaimToday(loadDaily()));
  const [lastReward, setLastReward] = useState<Partial<Inventory> | null>(null);
  const claimable = canClaimToday(daily);

  const openDaily = () => {
    setLastReward(null);
    setShowDaily(true);
  };

  const closeDaily = () => setShowDaily(false);

  const offerIfAvailable = () => {
    if (canClaimToday(daily)) setShowDaily(true);
  };

  const claim = (onClaimed: () => void) => {
    const res = claimDaily(daily, inv);
    setDaily(res.daily);
    setInv(res.inventory);
    saveDaily(res.daily);
    saveInventory(res.inventory);
    setLastReward(res.reward);
    sound.win(soundOn);
    onClaimed();
  };

  return { daily, showDaily, lastReward, claimable, openDaily, closeDaily, offerIfAvailable, claim };
}
