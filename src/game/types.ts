export type TileKind = 'flower' | 'berry' | 'leaf' | 'sun' | 'drop' | 'gem';

export type SpecialType = 'none' | 'row' | 'col' | 'bomb' | 'rainbow';

export interface Tile {
  id: string;
  kind: TileKind;
  special: SpecialType;
}

export type Board = (Tile | null)[][];

export interface Pos {
  row: number;
  col: number;
}

export interface MatchGroup {
  cells: Pos[];
  orientation: 'h' | 'v';
}
