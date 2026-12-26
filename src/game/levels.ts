import { LevelConfig, LevelGoal, TileKind } from './types';

const KINDS: TileKind[] = ['flower', 'berry', 'leaf', 'sun', 'drop', 'gem'];

const HANDCRAFTED_LEVELS: LevelConfig[] = [
  {
    id: 1,
    title: 'Первые цветы',
    moves: 20,
    goals: [{ type: 'collect', kind: 'flower', target: 12 }],
  },
  {
    id: 2,
    title: 'Утренний иней',
    moves: 22,
    goals: [{ type: 'ice', target: 8 }],
    iceLayout: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 3,
    title: 'Сбор урожая',
    moves: 22,
    goals: [{ type: 'drop', target: 2 }],
    dropCount: 2,
  },
  {
    id: 4,
    title: 'Ягодный чай',
    moves: 24,
    goals: [
      { type: 'collect', kind: 'berry', target: 14 },
      { type: 'collect', kind: 'leaf', target: 14 },
    ],
  },
  {
    id: 5,
    title: 'Ледяная клумба',
    moves: 25,
    goals: [{ type: 'ice', target: 12 }],
    iceLayout: [
      [0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 1, 2, 2, 1, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 6,
    title: 'Подарок из сада',
    moves: 26,
    goals: [
      { type: 'drop', target: 3 },
      { type: 'collect', kind: 'drop', target: 12 },
    ],
    dropCount: 3,
  },
  {
    id: 7,
    title: 'Солнечный день',
    moves: 26,
    goals: [
      { type: 'collect', kind: 'sun', target: 16 },
      { type: 'ice', target: 10 },
    ],
    iceLayout: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 8,
    title: 'Хрустальный пруд',
    moves: 28,
    goals: [{ type: 'ice', target: 16 }],
    iceLayout: [
      [0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 1, 2, 2, 1, 0],
      [0, 1, 2, 2, 1, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 9,
    title: 'Большой урожай',
    moves: 26,
    goals: [{ type: 'drop', target: 4 }],
    dropCount: 4,
  },
  {
    id: 10,
    title: 'Цветущая оранжерея',
    moves: 30,
    goals: [
      { type: 'ice', target: 12 },
      { type: 'drop', target: 2 },
      { type: 'collect', kind: 'flower', target: 15 },
    ],
    dropCount: 2,
    iceLayout: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 1, 2, 2, 1, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
];

const PATTERNS: string[][] = [
  ['000000', '011110', '010010', '010010', '011110', '000000'],
  ['000000', '001100', '011110', '011110', '001100', '000000'],
  ['111111', '000000', '111111', '000000', '111111', '000000'],
  ['110011', '110011', '000000', '000000', '110011', '110011'],
  ['101010', '010101', '101010', '010101', '101010', '010101'],
  ['010010', '010010', '010010', '010010', '010010', '010010'],
  ['001100', '011110', '111111', '011110', '001100', '000000'],
  ['000000', '000000', '002200', '002200', '000000', '000000'],
  ['100000', '110000', '011000', '001100', '000110', '000011'],
  ['000000', '111111', '000000', '000000', '111111', '000000'],
];

const iceFrom = (p: string[]): number[][] => p.map((r) => r.split('').map(Number));

const layersOf = (layout: number[][]): number =>
  layout.reduce((sum, r) => sum + r.reduce((a, b) => a + b, 0), 0);

export function getLevel(levelNumber: number): LevelConfig {
  if (levelNumber <= HANDCRAFTED_LEVELS.length) {
    return HANDCRAFTED_LEVELS[levelNumber - 1];
  }

  const idx = levelNumber - 1;
  const kindA = KINDS[idx % KINDS.length];
  const kindB = KINDS[(idx + 2) % KINDS.length];
  const kindC = KINDS[(idx + 4) % KINDS.length];
  const mode = idx % 5;
  const iceLayout = iceFrom(PATTERNS[(idx * 3 + Math.floor(idx / 5)) % PATTERNS.length]);
  const layers = layersOf(iceLayout);
  const iceTarget = Math.max(6, Math.round(layers * 0.85));
  const iceMoves = 22 + Math.round(layers * 0.6);
  const dropCount = 2 + (idx % 3);

  if (mode === 0) {
    const goals: LevelGoal[] = [
      { type: 'ice', target: iceTarget },
      { type: 'collect', kind: kindA, target: 12 + (idx % 4) * 2 },
    ];
    return { id: levelNumber, title: `Зимний сад #${levelNumber}`, moves: iceMoves + 2, goals, iceLayout };
  }

  if (mode === 1) {
    const goals: LevelGoal[] = [
      { type: 'drop', target: dropCount },
      { type: 'collect', kind: kindA, target: 14 },
    ];
    return { id: levelNumber, title: `Урожай #${levelNumber}`, moves: 26 + dropCount, goals, dropCount };
  }

  if (mode === 2) {
    const t = 14 + (idx % 3) * 2;
    const goals: LevelGoal[] = [
      { type: 'collect', kind: kindA, target: t },
      { type: 'collect', kind: kindB, target: t },
    ];
    return { id: levelNumber, title: `Букет #${levelNumber}`, moves: 25, goals };
  }

  if (mode === 3) {
    const goals: LevelGoal[] = [
      { type: 'ice', target: iceTarget },
      { type: 'drop', target: 2 },
    ];
    return { id: levelNumber, title: `Оранжерея #${levelNumber}`, moves: iceMoves + 6, goals, iceLayout, dropCount: 2 };
  }

  const goals: LevelGoal[] = [
    { type: 'collect', kind: kindA, target: 10 },
    { type: 'collect', kind: kindB, target: 10 },
    { type: 'collect', kind: kindC, target: 10 },
  ];
  return { id: levelNumber, title: `Три цвета #${levelNumber}`, moves: 27, goals };
}
