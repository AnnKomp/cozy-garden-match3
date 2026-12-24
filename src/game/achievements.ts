import { RewardItem } from './rewards';

export interface Stats {
  flowers: number;
  ice: number;
  dropped: number;
  lines: number;
  bombs: number;
  rainbows: number;
  combos: number;
  wonders: number;
  calmWins: number;
  maxCascade: number;
  gifts: number;
  darkWins: number;
  returns: number;
  lastVisit: string;
}

export const EMPTY_STATS: Stats = {
  flowers: 0,
  ice: 0,
  dropped: 0,
  lines: 0,
  bombs: 0,
  rainbows: 0,
  combos: 0,
  wonders: 0,
  calmWins: 0,
  maxCascade: 0,
  gifts: 0,
  darkWins: 0,
  returns: 0,
  lastVisit: '',
};

const STATS_KEY = 'mom_stats';
const ACH_KEY = 'mom_ach';

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const out: Stats = { ...EMPTY_STATS };
      (Object.keys(EMPTY_STATS) as (keyof Stats)[]).forEach((k) => {
        if (k === 'lastVisit') out.lastVisit = String(p.lastVisit || '');
        else out[k] = Math.max(0, Number(p[k]) || 0);
      });
      return out;
    }
  } catch {
    /* ignore */
  }
  return { ...EMPTY_STATS };
}

export function saveStats(s: Stats) {
  localStorage.setItem(STATS_KEY, JSON.stringify(s));
}

export function loadUnlocked(): string[] {
  try {
    const raw = localStorage.getItem(ACH_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (Array.isArray(p)) return p.map(String);
    }
  } catch {
    /* ignore */
  }
  return [];
}

export function saveUnlocked(ids: string[]) {
  localStorage.setItem(ACH_KEY, JSON.stringify(ids));
}

export type AchGroup = 'garden' | 'bonus' | 'goal' | 'calm' | 'cozy';

export const GROUP_ORDER: AchGroup[] = ['garden', 'bonus', 'goal', 'calm', 'cozy'];

export const GROUP_NAMES: Record<AchGroup, string> = {
  garden: 'Сад и уровни',
  bonus: 'Бонусы',
  goal: 'Цели',
  calm: 'Спокойная игра',
  cozy: 'Уют',
};

export interface AchDef {
  id: string;
  name: string;
  desc: string;
  group: AchGroup;
  glyph: string;
  goal: number;
  value: (s: Stats, levels: number) => number;
  reward?: RewardItem;
}

export const ACHIEVEMENTS: AchDef[] = [
  { id: 'sprout', name: 'Первый росток', desc: 'Пройдите первый уровень', group: 'garden', glyph: 'sprout', goal: 1, value: (_s, l) => l },
  { id: 'gardener', name: 'Садовница', desc: 'Пройдите 10 уровней', group: 'garden', glyph: 'leaves', goal: 10, value: (_s, l) => l, reward: 'moves' },
  { id: 'yard', name: 'Старый двор', desc: 'Закончите первую локацию', group: 'garden', glyph: 'house', goal: 6, value: (_s, l) => l },
  { id: 'pond', name: 'Тихий пруд', desc: 'Закончите вторую локацию', group: 'garden', glyph: 'pond', goal: 12, value: (_s, l) => l, reward: 'shuffle' },
  { id: 'greenhouse', name: 'Оранжерея', desc: 'Закончите третью локацию', group: 'garden', glyph: 'glass', goal: 18, value: (_s, l) => l },
  { id: 'terrace', name: 'Терраса на закате', desc: 'Закончите четвёртую локацию', group: 'garden', glyph: 'sunset', goal: 24, value: (_s, l) => l },
  { id: 'mistress', name: 'Хозяйка сада', desc: 'Пройдите 30 уровней', group: 'garden', glyph: 'bigflower', goal: 30, value: (_s, l) => l, reward: 'rainbow' },

  { id: 'stripe', name: 'Полосатая', desc: 'Создайте линейный бонус', group: 'bonus', glyph: 'stripe', goal: 1, value: (s) => s.lines },
  { id: 'bomb', name: 'Бомбочка', desc: 'Создайте бомбу', group: 'bonus', glyph: 'bomb', goal: 1, value: (s) => s.bombs },
  { id: 'rainbow', name: 'Радуга', desc: 'Создайте Радужный цветок', group: 'bonus', glyph: 'rainbow', goal: 1, value: (s) => s.rainbows },
  { id: 'cross', name: 'Крест-удар', desc: 'Соедините два бонуса', group: 'bonus', glyph: 'cross', goal: 1, value: (s) => s.combos },
  { id: 'wonder', name: 'Садовое чудо', desc: 'Соедините две радуги', group: 'bonus', glyph: 'wonder', goal: 1, value: (s) => s.wonders, reward: 'shuffle' },

  { id: 'flowers', name: 'Цветочница', desc: 'Соберите 100 цветочков', group: 'goal', glyph: 'flower', goal: 100, value: (s) => s.flowers, reward: 'moves' },
  { id: 'frost', name: 'Оттепель', desc: 'Растопите 50 клеток льда', group: 'goal', glyph: 'snow', goal: 50, value: (s) => s.ice, reward: 'shuffle' },
  { id: 'harvest', name: 'Урожайный год', desc: 'Спустите 10 корзинок', group: 'goal', glyph: 'basket', goal: 10, value: (s) => s.dropped, reward: 'moves' },

  { id: 'calm', name: 'Без спешки', desc: 'Пройдите уровень, оставив больше 40% ходов', group: 'calm', glyph: 'leaf', goal: 1, value: (s) => s.calmWins },
  { id: 'light', name: 'Лёгкая рука', desc: 'Повторите это на 5 уровнях', group: 'calm', glyph: 'feather', goal: 5, value: (s) => s.calmWins },
  { id: 'cascade', name: 'Каскад', desc: 'Цепочка из 4 совпадений за один ход', group: 'calm', glyph: 'cascade', goal: 4, value: (s) => s.maxCascade },

  { id: 'gift', name: 'Подарок дня', desc: 'Заберите первый подарок', group: 'cozy', glyph: 'gift', goal: 1, value: (s) => s.gifts },
  { id: 'week', name: 'Целая неделя', desc: 'Заберите 7 подарков, не обязательно подряд', group: 'cozy', glyph: 'week', goal: 7, value: (s) => s.gifts, reward: 'rainbow' },
  { id: 'evening', name: 'Добрый вечер', desc: 'Пройдите уровень в тёмной теме', group: 'cozy', glyph: 'moon', goal: 1, value: (s) => s.darkWins },
  { id: 'return', name: 'С возвращением', desc: 'Зайдите после перерыва в три дня или больше', group: 'cozy', glyph: 'heart', goal: 1, value: (s) => s.returns },
];

export function newlyUnlocked(stats: Stats, levels: number, unlocked: string[]): AchDef[] {
  return ACHIEVEMENTS.filter((a) => !unlocked.includes(a.id) && a.value(stats, levels) >= a.goal);
}

function daysBetween(a: string, b: string): number {
  const da = Date.parse(`${a}T00:00:00`);
  const db = Date.parse(`${b}T00:00:00`);
  if (Number.isNaN(da) || Number.isNaN(db)) return 0;
  return Math.round((db - da) / 86400000);
}

export function registerVisit(s: Stats, today: string): Stats {
  if (s.lastVisit === today) return s;
  const back = s.lastVisit && daysBetween(s.lastVisit, today) >= 3 ? 1 : 0;
  return { ...s, lastVisit: today, returns: s.returns + back };
}
