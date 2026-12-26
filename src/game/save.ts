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

export function loadSave(level: number, rows: number, cols: number): SavedGame | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p || p.level !== level) return null;
    if (!Array.isArray(p.board) || p.board.length !== rows) return null;
    if (!Array.isArray(p.ice) || p.ice.length !== rows) return null;

    const stamp = Date.now().toString(36);
    const board: Board = [];
    const ice: IceGrid = [];

    for (let r = 0; r < rows; r++) {
      const row = p.board[r];
      const iceRow = p.ice[r];
      if (!Array.isArray(row) || row.length !== cols) return null;
      if (!Array.isArray(iceRow) || iceRow.length !== cols) return null;

      const outRow: (Tile | null)[] = [];
      const outIce: number[] = [];
      for (let c = 0; c < cols; c++) {
        const iv = Math.max(-1, Math.min(2, Number(iceRow[c]) || 0));
        outIce.push(iv);
        if (iv < 0) {
          outRow.push(null);
          continue;
        }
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
      ice.push(outIce);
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
