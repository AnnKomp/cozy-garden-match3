import { MutableRefObject, PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { Stats } from '../game/achievements';
import {
  ComboType,
  clearCellsAndRefill,
  createEmptyProgress,
  createLevelState,
  findMatches,
  getClearingCells,
  getDirectCombo,
  hasValidMoves,
  isAdjacent,
  resolveMatches,
  shuffleNormalTiles,
  StepDelta,
  swapTiles,
} from '../game/engine';
import { isAllGoalsMet, mergeDelta } from '../game/goals';
import { findHint } from '../game/hint';
import { getLevel } from '../game/levels';
import { Inventory, RewardItem } from '../game/rewards';
import { clearSave, loadSave, saveGame } from '../game/save';
import { BonusSoundKind, sound } from '../game/sound';
import { Board, GoalProgress, IceGrid, Pos, SpecialType } from '../game/types';

export const GRID_SIZE = 6;
const HINT_DELAY_MS = 9000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const SPECIAL_RANK: Record<SpecialType, number> = { none: 0, row: 1, col: 1, bomb: 2, rainbow: 3 };

const COMBO_SOUND: Record<ComboType, BonusSoundKind> = {
  wonder: 'wonder',
  rainbow: 'rainbow',
  cross: 'line',
  mega: 'bomb',
  bigCross: 'bomb',
};

function pickStrongest(list: SpecialType[]): SpecialType {
  let best: SpecialType = 'none';
  list.forEach((s) => {
    if (SPECIAL_RANK[s] > SPECIAL_RANK[best]) best = s;
  });
  return best;
}

function strongestInCells(board: Board, keys: Set<string>): SpecialType {
  const found: SpecialType[] = [];
  keys.forEach((k) => {
    const [r, c] = k.split(',').map(Number);
    const t = board[r]?.[c];
    if (t) found.push(t.special);
  });
  return pickStrongest(found);
}

function toSoundKind(special: SpecialType): BonusSoundKind | null {
  if (special === 'row' || special === 'col') return 'line';
  if (special === 'bomb') return 'bomb';
  if (special === 'rainbow') return 'rainbow';
  return null;
}

function shuffleClean(board: Board): Board {
  let noMatchOnly: Board | null = null;
  for (let i = 0; i < 60; i++) {
    const next = shuffleNormalTiles(board);
    if (findMatches(next).length === 0) {
      if (hasValidMoves(next)) return next;
      if (!noMatchOnly) noMatchOnly = next;
    }
  }
  return noMatchOnly ?? shuffleNormalTiles(board);
}

export interface FloatingPopup {
  id: number;
  text: string;
}

interface UndoSnap {
  board: Board;
  ice: IceGrid;
  movesLeft: number;
  progress: GoalProgress;
  score: number;
  stats: Stats;
}

interface Options {
  soundOn: boolean;
  isDark: boolean;
  hintsOn: boolean;
  paused: boolean;
  statsRef: MutableRefObject<Stats>;
  commitStats: (next: Stats, levels: number) => void;
  showNotice: (text: string, ms?: number) => void;
  setNotice: (text: string) => void;
  inv: Inventory;
  spendItem: (item: RewardItem) => void;
  ensureMusicStarted: () => void;
}

export function useGame(o: Options) {
  const {
    soundOn,
    isDark,
    hintsOn,
    paused,
    statsRef,
    commitStats,
    showNotice,
    setNotice,
    inv,
    spendItem,
    ensureMusicStarted,
  } = o;

  const [levelNum, setLevelNum] = useState<number>(() =>
    Math.max(1, Number(localStorage.getItem('mom_level') || 1))
  );
  const level = getLevel(levelNum);

  const [initial] = useState(() => {
    const startRows = level.rows ?? GRID_SIZE;
    const startCols = level.cols ?? GRID_SIZE;
    const saved = loadSave(levelNum, startRows, startCols);
    if (saved) return saved;
    const fresh = createLevelState(level, startRows, startCols);
    return {
      level: levelNum,
      board: fresh.board,
      ice: fresh.ice,
      movesLeft: level.moves,
      progress: createEmptyProgress(),
    };
  });

  const [board, setBoard] = useState<Board>(initial.board);
  const [ice, setIce] = useState<IceGrid>(initial.ice);
  const [movesLeft, setMovesLeft] = useState<number>(initial.movesLeft);
  const [progress, setProgress] = useState<GoalProgress>(initial.progress);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [undo, setUndo] = useState<UndoSnap | null>(null);

  const [clearingKeys, setClearingKeys] = useState<Set<string>>(() => new Set());
  const [score, setScore] = useState<number>(() => Number(localStorage.getItem('mom_score') || 0));
  const [displayScore, setDisplayScore] = useState<number>(() =>
    Number(localStorage.getItem('mom_score') || 0)
  );
  const [scoreBump, setScoreBump] = useState(false);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [selected, setSelected] = useState<Pos | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [hint, setHint] = useState<[Pos, Pos] | null>(null);

  const pointerStart = useRef<{ pos: Pos; x: number; y: number } | null>(null);
  const popupId = useRef(1);

  useEffect(() => {
    if (isBusy) return;
    if (status === 'playing') {
      saveGame({ level: levelNum, board, ice, movesLeft, progress });
    } else {
      clearSave();
    }
  }, [board, ice, movesLeft, progress, status, isBusy, levelNum]);

  useEffect(() => {
    setHint(null);
    if (!hintsOn || paused) return;
    if (status !== 'playing' || isBusy || selected) return;
    const timer = window.setTimeout(() => setHint(findHint(board)), HINT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [board, status, isBusy, selected, paused, hintsOn]);

  useEffect(() => {
    if (displayScore === score) return;
    const startVal = displayScore;
    const diff = score - startVal;
    const duration = 360;
    const startTime = performance.now();
    let frameId = 0;

    setScoreBump(true);
    const bumpTimer = window.setTimeout(() => setScoreBump(false), 260);

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayScore(Math.round(startVal + diff * eased));
      if (p < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(bumpTimer);
    };
  }, [score]);

  const spawnPopup = (points: number, comboStep: number) => {
    const id = popupId.current++;
    const times = String.fromCharCode(215);
    const text = comboStep > 0 ? `+${points} ${times}${comboStep + 1}` : `+${points}`;
    setPopups((prev) => [...prev, { id, text }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 950);
  };

  const loadLevel = (num: number) => {
    const cfg = getLevel(num);
    const state = createLevelState(cfg, cfg.rows ?? GRID_SIZE, cfg.cols ?? GRID_SIZE);
    setLevelNum(num);
    localStorage.setItem('mom_level', String(num));
    setBoard(state.board);
    setIce(state.ice);
    setMovesLeft(cfg.moves);
    setProgress(createEmptyProgress());
    setStatus('playing');
    setUndo(null);
    setSelected(null);
    setClearingKeys(new Set());
    setNotice('');
  };

  const takeExtraMoves = () => {
    setMovesLeft(5);
    setStatus('playing');
  };

  const undoMove = () => {
    if (!undo || isBusy || status !== 'playing') return;
    setBoard(undo.board);
    setIce(undo.ice);
    setMovesLeft(undo.movesLeft);
    setProgress(undo.progress);
    setScore(undo.score);
    setDisplayScore(undo.score);
    localStorage.setItem('mom_score', String(undo.score));

    const cur = statsRef.current;
    const s = undo.stats;
    commitStats(
      {
        ...cur,
        flowers: s.flowers,
        ice: s.ice,
        dropped: s.dropped,
        lines: s.lines,
        bombs: s.bombs,
        rainbows: s.rainbows,
        combos: s.combos,
        wonders: s.wonders,
        maxCascade: s.maxCascade,
        calmWins: s.calmWins,
        darkWins: s.darkWins,
      },
      levelNum - 1
    );

    setUndo(null);
    setSelected(null);
    sound.select(soundOn);
    showNotice('\u21a9\ufe0f \u0425\u043e\u0434 \u0432\u043e\u0437\u0432\u0440\u0430\u0449\u0451\u043d', 1200);
  };

  const applyBooster = (item: RewardItem) => {
    if (isBusy || status !== 'playing' || inv[item] <= 0) return;

    if (item === 'shuffle') {
      setBoard(shuffleClean(board));
      showNotice('\ud83d\udd00 \u041f\u043e\u043b\u0435 \u043f\u0435\u0440\u0435\u043c\u0435\u0448\u0430\u043d\u043e', 1200);
    } else {
      const special: SpecialType = item === 'rainbow' ? 'rainbow' : 'bomb';
      const candidates: Pos[] = [];
      board.forEach((row, r) =>
        row.forEach((t, c) => {
          if (t && !t.isDropItem && t.special === 'none') candidates.push({ row: r, col: c });
        })
      );
      if (candidates.length === 0) return;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      const next = board.map((row) => [...row]);
      const t = next[pick.row][pick.col];
      if (t) next[pick.row][pick.col] = { ...t, special };
      setBoard(next);
      showNotice(
        special === 'rainbow'
          ? '\ud83c\udf08 \u0420\u0430\u0434\u0443\u0436\u043d\u044b\u0439 \u0446\u0432\u0435\u0442\u043e\u043a \u043d\u0430 \u043f\u043e\u043b\u0435'
          : '\ud83d\udca5 \u0412\u0437\u0440\u044b\u0432\u043d\u043e\u0439 \u0446\u0432\u0435\u0442\u043e\u043a \u043d\u0430 \u043f\u043e\u043b\u0435',
        1400
      );
    }

    setUndo(null);
    if (item === 'shuffle') sound.bonus(soundOn);
    else sound.spawn(soundOn, item === 'rainbow' ? 'rainbow' : 'bomb');
    spendItem(item);
  };

  const trySwap = async (a: Pos, b: Pos) => {
    if (isBusy || status !== 'playing' || !isAdjacent(a, b)) return;
    if (!board[a.row]?.[a.col] || !board[b.row]?.[b.col]) return;
    setIsBusy(true);
    setSelected(null);
    sound.swap(soundOn);

    let runningScore = score;
    let runningProgress = progress;
    let currentIce = ice;
    let comboStep = 0;

    const acc = { flowers: 0, ice: 0, dropped: 0, lines: 0, bombs: 0, rainbows: 0, combos: 0, wonders: 0 };
    const addDelta = (d: StepDelta) => {
      acc.flowers += d.collected.flower || 0;
      acc.ice += d.iceCleared;
      acc.dropped += d.dropped;
    };

    const directCombo = getDirectCombo(board, a, b);
    let current = swapTiles(board, a, b);
    setBoard(current);
    await sleep(200);

    if (!directCombo && findMatches(current).length === 0) {
      sound.invalid(soundOn);
      setBoard(board);
      await sleep(200);
      setIsBusy(false);
      return;
    }

    setUndo({ board, ice, movesLeft, progress, score, stats: statsRef.current });

    const nextMoves = movesLeft - 1;
    setMovesLeft(nextMoves);

    if (directCombo) {
      sound.activate(soundOn, COMBO_SOUND[directCombo.type]);
      showNotice(directCombo.label, 1400);
      setClearingKeys(directCombo.cells);
      await sleep(300);

      setClearingKeys(new Set());
      const res = clearCellsAndRefill(current, currentIce, directCombo.cells);
      current = res.nextBoard;
      currentIce = res.nextIce;
      runningProgress = mergeDelta(runningProgress, res.delta);
      setProgress(runningProgress);
      setIce(currentIce);
      addDelta(res.delta);
      if (directCombo.type !== 'rainbow') acc.combos += 1;
      if (directCombo.type === 'wonder') acc.wonders += 1;

      const pts = res.delta.clearedCount * 15;
      runningScore += pts;
      setScore(runningScore);
      localStorage.setItem('mom_score', String(runningScore));
      spawnPopup(pts, 1);

      comboStep = 1;
      setBoard(current);
      await sleep(260);
    }

    let matches = findMatches(current);
    let movedPos: Pos | undefined = b;

    while (matches.length > 0) {
      const clearing = getClearingCells(current, matches);
      sound.match(soundOn, comboStep);
      const triggered = toSoundKind(strongestInCells(current, clearing));
      if (triggered) sound.activate(soundOn, triggered);
      setClearingKeys(clearing);
      await sleep(260);

      setClearingKeys(new Set());
      const res = resolveMatches(current, currentIce, matches, movedPos);
      if (res.spawnedLabel) {
        sound.spawn(soundOn, pickStrongest(res.spawned));
        showNotice(res.spawnedLabel, 1100);
      }
      res.spawned.forEach((s) => {
        if (s === 'bomb') acc.bombs += 1;
        else if (s === 'rainbow') acc.rainbows += 1;
        else if (s === 'row' || s === 'col') acc.lines += 1;
      });

      current = res.nextBoard;
      currentIce = res.nextIce;
      runningProgress = mergeDelta(runningProgress, res.delta);
      setProgress(runningProgress);
      setIce(currentIce);
      addDelta(res.delta);

      const stepPoints = res.delta.clearedCount * 10 * (comboStep + 1);
      runningScore += stepPoints;
      setScore(runningScore);
      localStorage.setItem('mom_score', String(runningScore));
      spawnPopup(stepPoints, comboStep);

      comboStep += 1;
      movedPos = undefined;
      setBoard(current);
      await sleep(250);
      matches = findMatches(current);
    }

    const won = isAllGoalsMet(level.goals, runningProgress);
    const base = statsRef.current;
    commitStats(
      {
        ...base,
        flowers: base.flowers + acc.flowers,
        ice: base.ice + acc.ice,
        dropped: base.dropped + acc.dropped,
        lines: base.lines + acc.lines,
        bombs: base.bombs + acc.bombs,
        rainbows: base.rainbows + acc.rainbows,
        combos: base.combos + acc.combos,
        wonders: base.wonders + acc.wonders,
        maxCascade: Math.max(base.maxCascade, comboStep),
        calmWins: base.calmWins + (won && nextMoves / level.moves >= 0.4 ? 1 : 0),
        darkWins: base.darkWins + (won && isDark ? 1 : 0),
      },
      won ? levelNum : levelNum - 1
    );

    if (won) {
      sound.win(soundOn);
      await sleep(350);
      setUndo(null);
      setStatus('won');
      setIsBusy(false);
      return;
    }

    if (nextMoves <= 0) {
      await sleep(350);
      setUndo(null);
      setStatus('lost');
      setIsBusy(false);
      return;
    }

    if (!hasValidMoves(current)) {
      sound.shuffle(soundOn);
      setNotice('\u041f\u0435\u0440\u0435\u043c\u0435\u0448\u0438\u0432\u0430\u0435\u043c \u0441\u0430\u0434...');
      await sleep(650);
      setBoard(shuffleClean(current));
      setNotice('');
    }

    setIsBusy(false);
  };

  const handlePointerDown = (pos: Pos, e: ReactPointerEvent) => {
    if (isBusy || status !== 'playing') return;
    ensureMusicStarted();
    pointerStart.current = { pos, x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (pos: Pos, e: ReactPointerEvent) => {
    if (isBusy || status !== 'playing' || !pointerStart.current) return;
    const { pos: startPos, x, y } = pointerStart.current;
    pointerStart.current = null;

    const dx = e.clientX - x;
    const dy = e.clientY - y;
    const threshold = 24;

    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
      const target: Pos =
        Math.abs(dx) > Math.abs(dy)
          ? { row: startPos.row, col: startPos.col + (dx > 0 ? 1 : -1) }
          : { row: startPos.row + (dy > 0 ? 1 : -1), col: startPos.col };

      const rowsNow = board.length;
      const colsNow = board[0].length;
      if (target.row >= 0 && target.row < rowsNow && target.col >= 0 && target.col < colsNow) {
        trySwap(startPos, target);
      }
      return;
    }

    if (!selected) {
      sound.select(soundOn);
      setSelected(pos);
    } else if (selected.row === pos.row && selected.col === pos.col) {
      setSelected(null);
    } else if (isAdjacent(selected, pos)) {
      trySwap(selected, pos);
    } else {
      sound.select(soundOn);
      setSelected(pos);
    }
  };

  const boosterActive = !isBusy && status === 'playing';

  return {
    level,
    levelNum,
    board,
    ice,
    movesLeft,
    progress,
    status,
    selected,
    isBusy,
    clearingKeys,
    hint,
    displayScore,
    scoreBump,
    popups,
    boosterActive,
    canUndo: !!undo && boosterActive,
    loadLevel,
    takeExtraMoves,
    undoMove,
    applyBooster,
    handlePointerDown,
    handlePointerUp,
  };
}
