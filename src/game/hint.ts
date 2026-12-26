import { findMatches, getDirectCombo, swapTiles } from './engine';
import { Board, Pos } from './types';

export function findHint(board: Board): [Pos, Pos] | null {
  const rows = board.length;
  const cols = board[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!board[r][c]) continue;
      const a: Pos = { row: r, col: c };
      const targets: Pos[] = [];
      if (c + 1 < cols && board[r][c + 1]) targets.push({ row: r, col: c + 1 });
      if (r + 1 < rows && board[r + 1][c]) targets.push({ row: r + 1, col: c });
      for (const b of targets) {
        if (getDirectCombo(board, a, b) || findMatches(swapTiles(board, a, b)).length > 0) {
          return [a, b];
        }
      }
    }
  }
  return null;
}
