import { useCallback, useState } from 'react';
import { Inventory, loadInventory, RewardItem, saveInventory } from '../game/rewards';

export function useInventory() {
  const [inv, setInv] = useState<Inventory>(() => loadInventory());

  const addItems = useCallback((items: RewardItem[]) => {
    if (items.length === 0) return;
    setInv((prev) => {
      const next = { ...prev };
      items.forEach((r) => {
        next[r] += 1;
      });
      saveInventory(next);
      return next;
    });
  }, []);

  const spendItem = useCallback((item: RewardItem) => {
    setInv((prev) => {
      const next = { ...prev, [item]: Math.max(0, prev[item] - 1) };
      saveInventory(next);
      return next;
    });
  }, []);

  return { inv, setInv, addItems, spendItem };
}
