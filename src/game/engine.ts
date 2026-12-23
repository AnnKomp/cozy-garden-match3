import { Board, MatchGroup, Pos, SpecialType, Tile, TileKind } from './types';

export const KINDS: TileKind[] = ['flower', 'berry', 'leaf', 'sun', 'drop', 'gem'];

let nextId = 1;
const makeTile = (kind?: TileKind, special: SpecialType = 'none'): Tile => ({
  id: `t_${nextId++}`,
  kind: kind ?? KINDS[Math.floor(Math.random() * KINDS.length)],
  special,
});

export function createBoard(rows = 6, cols = 6): Board {
  const board: Board = Array.from({ length: rows }, () => Array(cols).fill(null));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let tile = makeTile();
      while (
        (c >= 2 && board[r][c - 1]?.kind === tile.kind && board[r][c - 2]?.kind === tile.kind) ||
        (r >= 2 && board[r - 1][c]?.kind === tile.kind && board[r - 2][c]?.kind === tile.kind)
      ) {
        tile = makeTile();
      }
      board[r][c] = tile;
    }
  }
  return hasValidMoves(board) ? board : createBoard(rows, cols);
}

export function isAdjacent(a: Pos, b: Pos): boolean {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
}

export function swapTiles(board: Board, a: Pos, b: Pos): Board {
  const copy = board.map((row) => [...row]);
  [copy[a.row][a.col], copy[b.row][b.col]] = [copy[b.row][b.col], copy[a.row][a.col]];
  return copy;
}

export function findMatches(board: Board): MatchGroup[] {
  const rows = board.length;
  const cols = board[0].length;
  const groups: MatchGroup[] = [];

  for (let r = 0; r < rows; r++) {
    let run: Pos[] = [{ row: r, col: 0 }];
    for (let c = 1; c <= cols; c++) {
      const prev = board[r][c - 1];
      const curr = c < cols ? board[r][c] : null;
      if (curr && prev && curr.special !== 'rainbow' && prev.special !== 'rainbow' && curr.kind === prev.kind) {
        run.push({ row: r, col: c });
      } else {
        if (run.length >= 3) groups.push({ cells: run, orientation: 'h' });
        run = [{ row: r, col: c }];
      }
    }
  }

  for (let c = 0; c < cols; c++) {
    let run: Pos[] = [{ row: 0, col: c }];
    for (let r = 1; r <= rows; r++) {
      const prev = board[r - 1][c];
      const curr = r < rows ? board[r][c] : null;
      if (curr && prev && curr.special !== 'rainbow' && prev.special !== 'rainbow' && curr.kind === prev.kind) {
        run.push({ row: r, col: c });
      } else {
        if (run.length >= 3) groups.push({ cells: run, orientation: 'v' });
        run = [{ row: r, col: c }];
      }
    }
  }

  return groups;
}

// Проверка прямого комбо при свайпе двух бонусов или радужного цветка с любой фишкой
export function getDirectCombo(
  board: Board,
  a: Pos,
  b: Pos
): { cells: Set<string>; label: string } | null {
  const ta = board[a.row][a.col];
  const tb = board[b.row][b.col];
  if (!ta || !tb) return null;

  const rows = board.length;
  const cols = board[0].length;
  const cells = new Set<string>();
  const add = (r: number, c: number) => {
    if (r >= 0 && r < rows && c >= 0 && c < cols) cells.add(`${r},${c}`);
  };

  // Радужный + Радужный -> очищает все поле
  if (ta.special === 'rainbow' && tb.special === 'rainbow') {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) add(r, c);
    return { cells, label: '✨ Садовое чудо! Все поле!' };
  }

  // Радужный + любая фишка -> убирает все фишки этого цвета
  if (ta.special === 'rainbow' || tb.special === 'rainbow') {
    const targetKind = ta.special === 'rainbow' ? tb.kind : ta.kind;
    add(a.row, a.col);
    add(b.row, b.col);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (board[r][c]?.kind === targetKind) add(r, c);
      }
    }
    return { cells: expandSpecials(board, cells), label: '🌸 Радужный цветок!' };
  }

  // Два обычных бонуса вместе
  if (ta.special !== 'none' && tb.special !== 'none') {
    const isLineA = ta.special === 'row' || ta.special === 'col';
    const isLineB = tb.special === 'row' || tb.special === 'col';

    if (isLineA && isLineB) {
      for (let c = 0; c < cols; c++) add(b.row, c);
      for (let r = 0; r < rows; r++) add(r, b.col);
      return { cells: expandSpecials(board, cells), label: '↔↕ Крест-удар!' };
    }

    if (ta.special === 'bomb' && tb.special === 'bomb') {
      for (let r = b.row - 2; r <= b.row + 2; r++) {
        for (let c = b.col - 2; c <= b.col + 2; c++) add(r, c);
      }
      return { cells: expandSpecials(board, cells), label: '✦ Мега-взрыв 5×5!' };
    }

    // Бомба + Линия -> 3 ряда и 3 столбца
    for (let dr = -1; dr <= 1; dr++) {
      for (let c = 0; c < cols; c++) add(b.row + dr, c);
    }
    for (let dc = -1; dc <= 1; dc++) {
      for (let r = 0; r < rows; r++) add(r, b.col + dc);
    }
    return { cells: expandSpecials(board, cells), label: '✦ Большой крест!' };
  }

  return null;
}

function expandSpecials(board: Board, initial: Set<string>): Set<string> {
  const rows = board.length;
  const cols = board[0].length;
  const toClear = new Set(initial);
  const queue = Array.from(toClear);

  while (queue.length > 0) {
    const [r, c] = queue.pop()!.split(',').map(Number);
    const tile = board[r][c];
    if (!tile || tile.special === 'none') continue;

    const extras: Pos[] = [];
    if (tile.special === 'row') {
      for (let x = 0; x < cols; x++) extras.push({ row: r, col: x });
    } else if (tile.special === 'col') {
      for (let y = 0; y < rows; y++) extras.push({ row: y, col: c });
    } else if (tile.special === 'bomb') {
      for (let y = Math.max(0, r - 1); y <= Math.min(rows - 1, r + 1); y++) {
        for (let x = Math.max(0, c - 1); x <= Math.min(cols - 1, c + 1); x++) {
          extras.push({ row: y, col: x });
        }
      }
    } else if (tile.special === 'rainbow') {
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (board[y][x]?.kind === tile.kind) extras.push({ row: y, col: x });
        }
      }
    }

    for (const p of extras) {
      const k = `${p.row},${p.col}`;
      if (!toClear.has(k)) {
        toClear.add(k);
        queue.push(k);
      }
    }
  }

  return toClear;
}

export function getClearingCells(board: Board, groups: MatchGroup[]): Set<string> {
  const initial = new Set<string>();
  for (const g of groups) {
    for (const cell of g.cells) initial.add(`${cell.row},${cell.col}`);
  }
  return expandSpecials(board, initial);
}

export function clearCellsAndRefill(
  board: Board,
  toClear: Set<string>,
  spawns: { pos: Pos; kind: TileKind; special: SpecialType }[] = []
): { nextBoard: Board; clearedCount: number } {
  const rows = board.length;
  const cols = board[0].length;
  const copy = board.map((r) => [...r]);

  for (const k of toClear) {
    const [r, c] = k.split(',').map(Number);
    copy[r][c] = null;
  }

  for (const s of spawns) {
    copy[s.pos.row][s.pos.col] = makeTile(s.kind, s.special);
  }

  for (let c = 0; c < cols; c++) {
    let writeRow = rows - 1;
    for (let r = rows - 1; r >= 0; r--) {
      if (copy[r][c] !== null) {
        copy[writeRow][c] = copy[r][c];
        if (writeRow !== r) copy[r][c] = null;
        writeRow--;
      }
    }
    for (let r = writeRow; r >= 0; r--) {
      copy[r][c] = makeTile();
    }
  }

  return { nextBoard: copy, clearedCount: toClear.size };
}

export function resolveMatches(
  board: Board,
  groups: MatchGroup[],
  lastMoved?: Pos
): { nextBoard: Board; clearedCount: number; spawnedLabel?: string } {
  const toClear = getClearingCells(board, groups);
  const spawns: { pos: Pos; kind: TileKind; special: SpecialType }[] = [];
  const cellCounts = new Map<string, number>();

  for (const g of groups) {
    for (const cell of g.cells) {
      const k = `${cell.row},${cell.col}`;
      cellCounts.set(k, (cellCounts.get(k) || 0) + 1);
    }
  }

  // Пересечение L/T-формы -> Бомба
  let spawnedLabel: string | undefined;
  const usedKeys = new Set<string>();
  for (const [k, count] of cellCounts.entries()) {
    if (count >= 2) {
      const [r, c] = k.split(',').map(Number);
      const baseTile = board[r][c];
      if (baseTile) {
        spawns.push({ pos: { row: r, col: c }, kind: baseTile.kind, special: 'bomb' });
        usedKeys.add(k);
        spawnedLabel = '✦ Бомба создана!';
      }
    }
  }

  for (const g of groups) {
    if (g.cells.length >= 4) {
      const anchor =
        (lastMoved && g.cells.find((p) => p.row === lastMoved.row && p.col === lastMoved.col)) ||
        g.cells[Math.floor(g.cells.length / 2)];
      const anchorKey = `${anchor.row},${anchor.col}`;
      if (usedKeys.has(anchorKey)) continue;

      const baseTile = board[anchor.row][anchor.col];
      if (baseTile) {
        const special: SpecialType =
          g.cells.length >= 5 ? 'rainbow' : g.orientation === 'h' ? 'row' : 'col';
        spawns.push({ pos: anchor, kind: baseTile.kind, special });
        usedKeys.add(anchorKey);
        spawnedLabel = special === 'rainbow' ? '🌸 Радужный цветок!' : '↔ Линейный бонус!';
      }
    }
  }

  const res = clearCellsAndRefill(board, toClear, spawns);
  return { ...res, spawnedLabel };
}

export function hasValidMoves(board: Board): boolean {
  const rows = board.length;
  const cols = board[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols) {
        const p1 = { row: r, col: c };
        const p2 = { row: r, col: c + 1 };
        if (getDirectCombo(board, p1, p2) || findMatches(swapTiles(board, p1, p2)).length > 0) {
          return true;
        }
      }
      if (r + 1 < rows) {
        const p1 = { row: r, col: c };
        const p2 = { row: r + 1, col: c };
        if (getDirectCombo(board, p1, p2) || findMatches(swapTiles(board, p1, p2)).length > 0) {
          return true;
        }
      }
    }
  }
  return false;
}
