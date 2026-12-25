export type RewardItem = 'moves' | 'shuffle' | 'rainbow';
export type Inventory = Record<RewardItem, number>;

export interface DailyState {
  lastClaim: string;
  claimed: number;
}

// Ключ 'moves' остаётся ради сохранённых запасов: теперь это «Взрыв» (бомба на поле).
export const ITEM_INFO: Record<RewardItem, { icon: string; label: string; short: string }> = {
  moves: { icon: '💥', label: 'Взрывной цветок', short: 'Взрыв' },
  shuffle: { icon: '🔀', label: 'Перемешать поле', short: 'Перемешать' },
  rainbow: { icon: '🌈', label: 'Радужный цветок', short: 'Радуга' },
};

export const DAILY_REWARDS: Partial<Inventory>[] = [
  { moves: 1 },
  { shuffle: 1 },
  { moves: 2 },
  { rainbow: 1 },
  { shuffle: 2 },
  { moves: 1, shuffle: 1 },
  { rainbow: 2, moves: 2, shuffle: 1 },
];

const INV_KEY = 'mom_inv';
const DAILY_KEY = 'mom_daily';

export function todayKey(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function loadInventory(): Inventory {
  try {
    const raw = localStorage.getItem(INV_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        moves: Math.max(0, Number(p.moves) || 0),
        shuffle: Math.max(0, Number(p.shuffle) || 0),
        rainbow: Math.max(0, Number(p.rainbow) || 0),
      };
    }
  } catch {
    /* ignore */
  }
  return { moves: 1, shuffle: 1, rainbow: 0 };
}

export function saveInventory(inv: Inventory) {
  localStorage.setItem(INV_KEY, JSON.stringify(inv));
}

export function loadDaily(): DailyState {
  try {
    const raw = localStorage.getItem(DAILY_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        lastClaim: String(p.lastClaim || ''),
        claimed: Math.min(7, Math.max(0, Number(p.claimed) || 0)),
      };
    }
  } catch {
    /* ignore */
  }
  return { lastClaim: '', claimed: 0 };
}

export function saveDaily(d: DailyState) {
  localStorage.setItem(DAILY_KEY, JSON.stringify(d));
}

export function canClaimToday(d: DailyState): boolean {
  return d.lastClaim !== todayKey();
}

export function claimDaily(
  daily: DailyState,
  inv: Inventory
): { daily: DailyState; inventory: Inventory; reward: Partial<Inventory> } {
  const base = daily.claimed >= 7 ? 0 : daily.claimed;
  const reward = DAILY_REWARDS[base];
  const inventory: Inventory = {
    moves: inv.moves + (reward.moves || 0),
    shuffle: inv.shuffle + (reward.shuffle || 0),
    rainbow: inv.rainbow + (reward.rainbow || 0),
  };
  return {
    daily: { lastClaim: todayKey(), claimed: base + 1 },
    inventory,
    reward,
  };
}
