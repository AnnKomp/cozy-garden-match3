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
      if (curr && prev && curr.kind === prev.kind) {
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
      if (curr && prev && curr.kind === prev.kind) {
        run.push({ row: r, col: c });
      } else {
        if (run.length >= 3) groups.push({ cells: run, orientation: 'v' });
        run = [{ row: r, col: c }];
      }
    }
  }

  return groups;
}

export function getClearingCells(board: Board, groups: MatchGroup[]): Set<string> {
  const rows = board.length;
  const cols = board[0].length;
  const toClear = new Set<string>();
  const key = (r: number, c: number) => `${r},${c}`;

  for (const g of groups) {
    for (const cell of g.cells) toClear.add(key(cell.row, cell.col));
  }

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
    }

    for (const p of extras) {
      const k = key(p.row, p.col);
      if (!toClear.has(k)) {
        toClear.add(k);
        queue.push(k);
      }
    }
  }

  return toClear;
}

export function resolveMatches(
  board: Board,
  groups: MatchGroup[],
  lastMoved?: Pos
): { nextBoard: Board; clearedCount: number } {
  const rows = board.length;
  const cols = board[0].length;
  const copy = board.map((r) => [...r]);
  const toClear = getClearingCells(board, groups);

  const spawns: { pos: Pos; kind: TileKind; special: SpecialType }[] = [];

  for (const g of groups) {
    if (g.cells.length >= 4) {
      const anchor =
        (lastMoved && g.cells.find((p) => p.row === lastMoved.row && p.col === lastMoved.col)) ||
        g.cells[Math.floor(g.cells.length / 2)];
      const baseTile = copy[anchor.row][anchor.col];
      if (baseTile) {
        const special: SpecialType =
          g.cells.length >= 5 ? 'bomb' : g.orientation === 'h' ? 'row' : 'col';
        spawns.push({ pos: anchor, kind: baseTile.kind, special });
      }
    }
  }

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

export function hasValidMoves(board: Board): boolean {
  const rows = board.length;
  const cols = board[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols && findMatches(swapTiles(board, { row: r, col: c }, { row: r, col: c + 1 })).length > 0) {
        return true;
      }
      if (r + 1 < rows && findMatches(swapTiles(board, { row: r, col: c }, { row: r + 1, col: c })).length > 0) {
        return true;
      }
    }
  }
  return false;
}
