export type TileKind = 'flower' | 'berry' | 'leaf' | 'sun' | 'drop' | 'gem';

export type SpecialType = 'none' | 'row' | 'col' | 'bomb' | 'rainbow';

export interface Tile {
  id: string;
  kind: TileKind;
  special: SpecialType;
  isDropItem?: boolean;
}

export type Board = (Tile | null)[][];
export type IceGrid = number[][];

export interface Pos {
  row: number;
  col: number;
}

export interface MatchGroup {
  cells: Pos[];
  orientation: 'h' | 'v';
}

export type LevelGoal =
  | { type: 'collect'; kind: TileKind; target: number }
  | { type: 'ice'; target: number }
  | { type: 'drop'; target: number };

export interface LevelConfig {
  id: number;
  title: string;
  moves: number;
  goals: LevelGoal[];
  iceLayout?: number[][];
  dropCount?: number;
  rows?: number;
  cols?: number;
}

export interface GoalProgress {
  collected: Record<TileKind, number>;
  iceCleared: number;
  dropped: number;
}
