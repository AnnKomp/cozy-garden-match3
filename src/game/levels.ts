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

interface Shape {
  rows: number;
  cols: number;
  heights?: number[];
}

const SHAPES: Shape[] = [
  { rows: 6, cols: 6 },
  { rows: 5, cols: 7 },
  { rows: 7, cols: 5 },
  { rows: 6, cols: 7, heights: [3, 4, 5, 6, 5, 4, 3] },
  { rows: 6, cols: 6, heights: [6, 4, 6, 6, 4, 6] },
  { rows: 5, cols: 5 },
  { rows: 7, cols: 7 },
  { rows: 6, cols: 8, heights: [4, 5, 6, 6, 6, 6, 5, 4] },
  { rows: 6, cols: 6, heights: [3, 4, 5, 6, 6, 6] },
  { rows: 5, cols: 6 },
  { rows: 6, cols: 5 },
];

const holeMask = (s: Shape): number[][] =>
  Array.from({ length: s.rows }, (_, r) =>
    Array.from({ length: s.cols }, (_, c) => (s.heights && r < s.rows - s.heights[c] ? -1 : 0))
  );

const withPattern = (p: string[], s: Shape): number[][] =>
  holeMask(s).map((row, r) =>
    row.map((v, c) =>
      v < 0 ? -1 : Number(p[Math.floor((r * 6) / s.rows)][Math.floor((c * 6) / s.cols)])
    )
  );

const countCells = (layout: number[][]): number =>
  layout.reduce((sum, r) => sum + r.filter((v) => v > 0).length, 0);

const countLayers = (layout: number[][]): number =>
  layout.reduce((sum, r) => sum + r.reduce((a, b) => a + Math.max(0, b), 0), 0);

const countPlayable = (layout: number[][]): number =>
  layout.reduce((sum, r) => sum + r.filter((v) => v >= 0).length, 0);

export function getLevel(levelNumber: number): LevelConfig {
  if (levelNumber <= HANDCRAFTED_LEVELS.length) {
    return HANDCRAFTED_LEVELS[levelNumber - 1];
  }

  const idx = levelNumber - 1;
  const shape = SHAPES[(idx * 7 + Math.floor(idx / 3)) % SHAPES.length];
  const holes = holeMask(shape);
  const hasHoles = !!shape.heights;
  const sizeBonus = Math.round((countPlayable(holes) - 36) / 6);

  const kindA = KINDS[idx % KINDS.length];
  const kindB = KINDS[(idx + 2) % KINDS.length];
  const kindC = KINDS[(idx + 4) % KINDS.length];
  const mode = idx % 5;
  const iceLayout = withPattern(PATTERNS[(idx * 3 + Math.floor(idx / 5)) % PATTERNS.length], shape);
  const cells = countCells(iceLayout);
  const layers = countLayers(iceLayout);
  const iceTarget = Math.min(cells, Math.max(3, Math.round(cells * 0.8)));
  const iceMoves = 22 + Math.round(layers * 0.6);
  const dropCount = 2 + (idx % 3);
  const plainLayout = hasHoles ? holes : undefined;

  let cfg: LevelConfig;

  if (mode === 0) {
    const goals: LevelGoal[] = [
      { type: 'ice', target: iceTarget },
      { type: 'collect', kind: kindA, target: 12 + (idx % 4) * 2 },
    ];
    cfg = { id: levelNumber, title: `Зимний сад #${levelNumber}`, moves: iceMoves + 2, goals, iceLayout };
  } else if (mode === 1) {
    const goals: LevelGoal[] = [
      { type: 'drop', target: dropCount },
      { type: 'collect', kind: kindA, target: 14 },
    ];
    cfg = { id: levelNumber, title: `Урожай #${levelNumber}`, moves: 26 + dropCount, goals, dropCount, iceLayout: plainLayout };
  } else if (mode === 2) {
    const t = 14 + (idx % 3) * 2;
    const goals: LevelGoal[] = [
      { type: 'collect', kind: kindA, target: t },
      { type: 'collect', kind: kindB, target: t },
    ];
    cfg = { id: levelNumber, title: `Букет #${levelNumber}`, moves: 25, goals, iceLayout: plainLayout };
  } else if (mode === 3) {
    const goals: LevelGoal[] = [
      { type: 'ice', target: iceTarget },
      { type: 'drop', target: 2 },
    ];
    cfg = { id: levelNumber, title: `Оранжерея #${levelNumber}`, moves: iceMoves + 6, goals, iceLayout, dropCount: 2 };
  } else {
    const goals: LevelGoal[] = [
      { type: 'collect', kind: kindA, target: 10 },
      { type: 'collect', kind: kindB, target: 10 },
      { type: 'collect', kind: kindC, target: 10 },
    ];
    cfg = { id: levelNumber, title: `Три цвета #${levelNumber}`, moves: 27, goals, iceLayout: plainLayout };
  }

  return {
    ...cfg,
    moves: Math.max(14, cfg.moves + sizeBonus),
    rows: shape.rows,
    cols: shape.cols,
  };
}
