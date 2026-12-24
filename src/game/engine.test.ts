import { describe, expect, it } from 'vitest';
import {
  clearCellsAndRefill,
  findMatches,
  getDirectCombo,
  hasValidMoves,
  isAdjacent,
  swapTiles,
} from './engine';
import { getLevel } from './levels';
import { Board, Tile, TileKind } from './types';

const KINDS_BY_LETTER: Record<string, TileKind> = {
  F: 'flower',
  B: 'berry',
  L: 'leaf',
  S: 'sun',
  D: 'drop',
  G: 'gem',
};

function makeBoard(rows: string[]): Board {
  return rows.map((row, r) =>
    row.split('').map(
      (ch, c): Tile => ({ id: `${r}-${c}`, kind: KINDS_BY_LETTER[ch], special: 'none' })
    )
  );
}

describe('findMatches', () => {
  it('finds a horizontal run of three', () => {
    const groups = findMatches(makeBoard(['FFFB', 'BLSG', 'LSGB']));
    expect(groups).toHaveLength(1);
    expect(groups[0].cells).toHaveLength(3);
    expect(groups[0].orientation).toBe('h');
  });

  it('ignores a run of two', () => {
    expect(findMatches(makeBoard(['FFBL', 'BLSG', 'LSGB']))).toHaveLength(0);
  });

  it('finds a run of four', () => {
    const groups = findMatches(makeBoard(['FFFFB', 'BLSGL', 'LSGBS']));
    expect(groups).toHaveLength(1);
    expect(groups[0].cells).toHaveLength(4);
  });

  it('finds a vertical run of three', () => {
    const groups = findMatches(makeBoard(['FBL', 'FLS', 'FSG', 'BGB']));
    expect(groups).toHaveLength(1);
    expect(groups[0].orientation).toBe('v');
    expect(groups[0].cells).toHaveLength(3);
  });
});

describe('swapTiles and isAdjacent', () => {
  it('swaps two tiles without changing the original board', () => {
    const original = makeBoard(['FB', 'LS']);
    const next = swapTiles(original, { row: 0, col: 0 }, { row: 0, col: 1 });
    expect(next[0][0]?.kind).toBe('berry');
    expect(next[0][1]?.kind).toBe('flower');
    expect(original[0][0]?.kind).toBe('flower');
  });

  it('detects neighbours', () => {
    expect(isAdjacent({ row: 0, col: 0 }, { row: 0, col: 1 })).toBe(true);
    expect(isAdjacent({ row: 0, col: 0 }, { row: 1, col: 1 })).toBe(false);
    expect(isAdjacent({ row: 2, col: 2 }, { row: 2, col: 2 })).toBe(false);
  });
});

describe('getDirectCombo', () => {
  it('returns null for two plain tiles', () => {
    const b = makeBoard(['FB', 'LS']);
    expect(getDirectCombo(b, { row: 0, col: 0 }, { row: 0, col: 1 })).toBeNull();
  });

  it('clears the whole field for two rainbow flowers', () => {
    const b = makeBoard(['FBLSGF', 'BLSGFB', 'LSGFBL', 'SGFBLS', 'GFBLSG', 'FBLSGF']);
    const t1 = b[0][0];
    const t2 = b[0][1];
    if (t1) t1.special = 'rainbow';
    if (t2) t2.special = 'rainbow';
    const combo = getDirectCombo(b, { row: 0, col: 0 }, { row: 0, col: 1 });
    expect(combo).not.toBeNull();
    expect(combo?.cells.size).toBe(36);
  });
});

describe('hasValidMoves', () => {
  it('sees a move that makes three in a row', () => {
    expect(hasValidMoves(makeBoard(['FFLF', 'BSGB', 'GBSL']))).toBe(true);
  });
});

describe('clearCellsAndRefill', () => {
  it('lowers a basket to the bottom, counts it and refills the field', () => {
    const b = makeBoard(['FBL', 'BLS', 'LSG']);
    const basket = b[1][0];
    if (basket) basket.isDropItem = true;
    const ice = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
    const res = clearCellsAndRefill(b, ice, new Set(['2,0']));
    expect(res.delta.clearedCount).toBe(1);
    expect(res.delta.dropped).toBe(1);
    expect(res.nextBoard.every((row) => row.every((t) => t !== null))).toBe(true);
    expect(res.nextBoard[2][0]?.isDropItem).not.toBe(true);
  });
});

describe('levels', () => {
  it('are playable: moves, goals, enough ice and baskets', () => {
    for (let n = 1; n <= 60; n++) {
      const lv = getLevel(n);
      expect(lv.moves).toBeGreaterThan(0);
      expect(lv.goals.length).toBeGreaterThan(0);
      lv.goals.forEach((g) => {
        if (g.type === 'drop') {
          expect(lv.dropCount ?? 0).toBeGreaterThanOrEqual(g.target);
        }
        if (g.type === 'ice') {
          const cells = (lv.iceLayout ?? []).reduce(
            (sum, row) => sum + row.filter((v) => v > 0).length,
            0
          );
          expect(cells).toBeGreaterThanOrEqual(g.target);
        }
      });
    }
  });
});
