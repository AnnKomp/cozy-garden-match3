import { Board, GoalProgress, IceGrid, Tile } from './types';

const KEY = 'mom_save';
const KINDS = ['flower', 'berry', 'leaf', 'sun', 'drop', 'gem'];
const SPECIALS = ['none', 'row', 'col', 'bomb', 'rainbow'];

export interface SavedGame {
  level: number;
  board: Board;
  ice: IceGrid;
  movesLeft: number;
  progress: GoalProgress;
}

export function saveGame(g: SavedGame) {
  try {
    localStorage.setItem(KEY, JSON.stringify(g));
  } catch {
    /* ignore */
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export function loadSave(level: number, size: number): SavedGame | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p || p.level !== level) return null;
    if (!Array.isArray(p.board) || p.board.length !== size) return null;
    if (!Array.isArray(p.ice) || p.ice.length !== size) return null;

    const stamp = Date.now().toString(36);
    const board: Board = [];
    const ice: IceGrid = [];

    for (let r = 0; r < size; r++) {
      const row = p.board[r];
      const iceRow = p.ice[r];
      if (!Array.isArray(row) || row.length !== size) return null;
      if (!Array.isArray(iceRow) || iceRow.length !== size) return null;

      const outRow: (Tile | null)[] = [];
      for (let c = 0; c < size; c++) {
        const t = row[c];
        if (!t || !KINDS.includes(t.kind) || !SPECIALS.includes(t.special)) return null;
        outRow.push({
          id: `s${stamp}_${r}_${c}`,
          kind: t.kind,
          special: t.special,
          isDropItem: t.isDropItem ? true : undefined,
        });
      }
      board.push(outRow);
      ice.push(iceRow.map((v: unknown) => Math.max(0, Math.min(2, Number(v) || 0))));
    }

    const movesLeft = Number(p.movesLeft);
    if (!Number.isInteger(movesLeft) || movesLeft <= 0) return null;

    const collected = p.progress?.collected;
    if (!collected || typeof collected !== 'object') return null;
    const progress: GoalProgress = {
      collected: { flower: 0, berry: 0, leaf: 0, sun: 0, drop: 0, gem: 0 },
      iceCleared: Math.max(0, Number(p.progress.iceCleared) || 0),
      dropped: Math.max(0, Number(p.progress.dropped) || 0),
    };
    for (const k of KINDS) {
      progress.collected[k as keyof typeof progress.collected] = Math.max(0, Number(collected[k]) || 0);
    }

    return { level, board, ice, movesLeft, progress };
  } catch {
    return null;
  }
}
