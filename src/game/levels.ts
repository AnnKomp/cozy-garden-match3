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

export function getLevel(levelNumber: number): LevelConfig {
  if (levelNumber <= HANDCRAFTED_LEVELS.length) {
    return HANDCRAFTED_LEVELS[levelNumber - 1];
  }

  // Бесконечная генерация уютных уровней после 10-го
  const idx = levelNumber - 1;
  const kindA = KINDS[idx % KINDS.length];
  const kindB = KINDS[(idx + 2) % KINDS.length];
  const mode = idx % 3;

  if (mode === 0) {
    const iceLayout = [
      [0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 1, 2, 2, 1, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ];
    return {
      id: levelNumber,
      title: `Зимний сад #${levelNumber}`,
      moves: 26,
      goals: [
        { type: 'ice', target: 12 },
        { type: 'collect', kind: kindA, target: 15 },
      ],
      iceLayout,
    };
  }

  if (mode === 1) {
    return {
      id: levelNumber,
      title: `Урожай #${levelNumber}`,
      moves: 26,
      goals: [
        { type: 'drop', target: 3 },
        { type: 'collect', kind: kindA, target: 14 },
      ],
      dropCount: 3,
    };
  }

  const goals: LevelGoal[] = [
    { type: 'collect', kind: kindA, target: 16 },
    { type: 'collect', kind: kindB, target: 16 },
  ];
  return {
    id: levelNumber,
    title: `Букет #${levelNumber}`,
    moves: 25,
    goals,
  };
}
