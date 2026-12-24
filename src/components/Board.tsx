import React, { useEffect, useRef, useState } from 'react';
import {
  ACHIEVEMENTS,
  loadStats,
  loadUnlocked,
  newlyUnlocked,
  registerVisit,
  saveStats,
  saveUnlocked,
  Stats,
} from '../game/achievements';
import {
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
import { getLevel } from '../game/levels';
import {
  canClaimToday,
  claimDaily,
  DailyState,
  ITEM_INFO,
  Inventory,
  loadDaily,
  loadInventory,
  RewardItem,
  saveDaily,
  saveInventory,
  todayKey,
} from '../game/rewards';
import { clearSave, loadSave, saveGame } from '../game/save';
import { isNewPlayer, loadSettings, markTutorialSeen, saveSettings, Settings } from '../game/settings';
import { music, setVolumes, sound } from '../game/sound';
import { Board as BoardType, GoalProgress, IceGrid, LevelGoal, Pos, TileKind } from '../game/types';
import { AchievementsScreen } from './AchievementsScreen';
import { DailyReward } from './DailyReward';
import { GardenScreen } from './GardenScreen';
import { ResultScreen } from './ResultScreen';
import { SettingsScreen } from './SettingsScreen';
import { TileIcon } from './TileIcon';
import { Tutorial } from './Tutorial';

const GRID_SIZE = 6;
const HINT_DELAY_MS = 9000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const BOOSTERS: RewardItem[] = ['moves', 'shuffle', 'rainbow'];

const KIND_EMOJI: Record<TileKind, string> = {
  flower: '🌸',
  berry: '🍇',
  leaf: '🌿',
  sun: '☀️',
  drop: '💧',
  gem: '💎',
};

interface FloatingPopup {
  id: number;
  text: string;
}

interface UndoSnap {
  board: BoardType;
  ice: IceGrid;
  movesLeft: number;
  progress: GoalProgress;
  score: number;
  stats: Stats;
}

function getGoalCurrent(goal: LevelGoal, progress: GoalProgress): number {
  if (goal.type === 'collect') return Math.min(goal.target, progress.collected[goal.kind] || 0);
  if (goal.type === 'ice') return Math.min(goal.target, progress.iceCleared);
  return Math.min(goal.target, progress.dropped);
}

function getGoalIcon(goal: LevelGoal): string {
  return goal.type === 'collect' ? KIND_EMOJI[goal.kind] : goal.type === 'ice' ? '❄️' : '🧺';
}

function isAllGoalsMet(goals: LevelGoal[], progress: GoalProgress): boolean {
  return goals.every((g) => getGoalCurrent(g, progress) >= g.target);
}

function mergeDelta(prev: GoalProgress, delta: StepDelta): GoalProgress {
  const nextCollected = { ...prev.collected };
  for (const [k, v] of Object.entries(delta.collected)) {
    const kind = k as TileKind;
    nextCollected[kind] = (nextCollected[kind] || 0) + (v || 0);
  }
  return {
    collected: nextCollected,
    iceCleared: prev.iceCleared + delta.iceCleared,
    dropped: prev.dropped + delta.dropped,
  };
}

function findHint(board: BoardType): [Pos, Pos] | null {
  const rows = board.length;
  const cols = board[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a: Pos = { row: r, col: c };
      const targets: Pos[] = [];
      if (c + 1 < cols) targets.push({ row: r, col: c + 1 });
      if (r + 1 < rows) targets.push({ row: r + 1, col: c });
      for (const b of targets) {
        if (getDirectCombo(board, a, b) || findMatches(swapTiles(board, a, b)).length > 0) {
          return [a, b];
        }
      }
    }
  }
  return null;
}

export const Board: React.FC = () => {
  const [levelNum, setLevelNum] = useState<number>(() =>
    Math.max(1, Number(localStorage.getItem('mom_level') || 1))
  );
  const level = getLevel(levelNum);

  const [initial] = useState(() => {
    const saved = loadSave(levelNum, GRID_SIZE);
    if (saved) return saved;
    const fresh = createLevelState(level, GRID_SIZE, GRID_SIZE);
    return {
      level: levelNum,
      board: fresh.board,
      ice: fresh.ice,
      movesLeft: level.moves,
      progress: createEmptyProgress(),
    };
  });
  const [board, setBoard] = useState<BoardType>(initial.board);
  const [ice, setIce] = useState<IceGrid>(initial.ice);
  const [movesLeft, setMovesLeft] = useState<number>(initial.movesLeft);
  const [progress, setProgress] = useState<GoalProgress>(initial.progress);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [undo, setUndo] = useState<UndoSnap | null>(null);

  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [showSettings, setShowSettings] = useState(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(() => isNewPlayer());

  const [inv, setInv] = useState<Inventory>(() => loadInventory());
  const [daily, setDaily] = useState<DailyState>(() => loadDaily());
  const [showDaily, setShowDaily] = useState<boolean>(() => !isNewPlayer() && canClaimToday(loadDaily()));
  const [lastReward, setLastReward] = useState<Partial<Inventory> | null>(null);
  const [gardenMode, setGardenMode] = useState<'reward' | 'browse' | null>(null);
  const claimable = canClaimToday(daily);
  const gardenDone = levelNum - 1;

  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [unlocked, setUnlocked] = useState<string[]>(() => loadUnlocked());
  const [showAch, setShowAch] = useState(false);
  const statsRef = useRef<Stats>(stats);
  const unlockedRef = useRef<string[]>(unlocked);

  const [clearingKeys, setClearingKeys] = useState<Set<string>>(() => new Set());
  const [score, setScore] = useState<number>(() => Number(localStorage.getItem('mom_score') || 0));
  const [displayScore, setDisplayScore] = useState<number>(() =>
    Number(localStorage.getItem('mom_score') || 0)
  );
  const [scoreBump, setScoreBump] = useState(false);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [isDark, setIsDark] = useState<boolean>(() => localStorage.getItem('mom_theme') === 'dark');
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem('mom_sound') !== 'off');
  const [musicOn, setMusicOn] = useState<boolean>(() => localStorage.getItem('mom_music') !== 'off');
  const [selected, setSelected] = useState<Pos | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState<string>('');
  const [hint, setHint] = useState<[Pos, Pos] | null>(null);

  const pointerStart = useRef<{ pos: Pos; x: number; y: number } | null>(null);
  const popupId = useRef(1);

  useEffect(() => {
    return () => music.stop();
  }, []);

  useEffect(() => {
    saveSettings(settings);
    setVolumes(settings.sfxVol, settings.musicVol);
  }, [settings]);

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
    if (!settings.hints) return;
    if (status !== 'playing' || isBusy || selected) return;
    if (showDaily || gardenMode || showAch || showSettings || showTutorial) return;
    const timer = window.setTimeout(() => setHint(findHint(board)), HINT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [board, status, isBusy, selected, showDaily, gardenMode, showAch, showSettings, showTutorial, settings.hints]);

  const updateSettings = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));

  const closeTutorial = () => {
    markTutorialSeen();
    setShowTutorial(false);
    if (canClaimToday(daily)) setShowDaily(true);
  };

  const loadLevel = (num: number) => {
    const cfg = getLevel(num);
    const state = createLevelState(cfg, GRID_SIZE, GRID_SIZE);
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
    const text = comboStep > 0 ? `+${points} ×${comboStep + 1}` : `+${points}`;
    setPopups((prev) => [...prev, { id, text }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 950);
  };

  const showNotice = (text: string, ms = 1200) => {
    setNotice(text);
    window.setTimeout(() => {
      setNotice((curr) => (curr === text ? '' : curr));
    }, ms);
  };

  const commitStats = (next: Stats, levels: number) => {
    statsRef.current = next;
    setStats(next);
    saveStats(next);

    const fresh = newlyUnlocked(next, levels, unlockedRef.current);
    if (fresh.length === 0) return;

    const ids = [...unlockedRef.current, ...fresh.map((a) => a.id)];
    unlockedRef.current = ids;
    setUnlocked(ids);
    saveUnlocked(ids);

    const rewards = fresh.map((a) => a.reward).filter((r): r is RewardItem => !!r);
    if (rewards.length > 0) {
      setInv((prev) => {
        const n = { ...prev };
        rewards.forEach((r) => {
          n[r] += 1;
        });
        saveInventory(n);
        return n;
      });
    }

    const first = fresh[0];
    const extra = first.reward ? ` · ${ITEM_INFO[first.reward].icon}` : '';
    const more = fresh.length > 1 ? ` (+${fresh.length - 1})` : '';
    showNotice(`🏅 Новый значок: ${first.name}${extra}${more}`, 3500);
  };

  useEffect(() => {
    commitStats(registerVisit(statsRef.current, todayKey()), levelNum - 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ensureMusicStarted = () => {
    if (musicOn && !music.isRunning()) music.start();
  };

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem('mom_theme', next ? 'dark' : 'light');
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    localStorage.setItem('mom_sound', next ? 'on' : 'off');
    if (next) sound.select(true);
  };

  const toggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    localStorage.setItem('mom_music', next ? 'on' : 'off');
    if (next) music.start();
    else music.stop();
  };

  const openDaily = () => {
    setLastReward(null);
    setShowDaily(true);
  };

  const handleClaim = () => {
    const res = claimDaily(daily, inv);
    setDaily(res.daily);
    setInv(res.inventory);
    saveDaily(res.daily);
    saveInventory(res.inventory);
    setLastReward(res.reward);
    sound.win(soundOn);
    commitStats({ ...statsRef.current, gifts: statsRef.current.gifts + 1 }, levelNum - 1);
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
    showNotice('↩️ Ход возвращён', 1200);
  };

  const useBooster = (item: RewardItem) => {
    if (isBusy || status !== 'playing' || inv[item] <= 0) return;

    if (item === 'moves') {
      setMovesLeft((m) => m + 3);
      showNotice('⏳ +3 хода', 1200);
    } else if (item === 'shuffle') {
      let next = board;
      for (let i = 0; i < 12; i++) {
        next = shuffleNormalTiles(next);
        if (findMatches(next).length === 0 && hasValidMoves(next)) break;
      }
      setBoard(next);
      showNotice('🔀 Поле перемешано', 1200);
    } else {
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
      if (t) next[pick.row][pick.col] = { ...t, special: 'rainbow' };
      setBoard(next);
      showNotice('🌈 Радужный цветок на поле', 1400);
    }

    setUndo(null);
    sound.bonus(soundOn);
    const nextInv = { ...inv, [item]: inv[item] - 1 };
    setInv(nextInv);
    saveInventory(nextInv);
  };

  const trySwap = async (a: Pos, b: Pos) => {
    if (isBusy || status !== 'playing' || !isAdjacent(a, b)) return;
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

    setUndo({
      board,
      ice,
      movesLeft,
      progress,
      score,
      stats: statsRef.current,
    });

    const nextMoves = movesLeft - 1;
    setMovesLeft(nextMoves);

    if (directCombo) {
      sound.bonus(soundOn);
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
      if (!directCombo.label.includes('Радужный цветок')) acc.combos += 1;
      if (directCombo.label.includes('Садовое чудо')) acc.wonders += 1;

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
      sound.match(soundOn, comboStep);
      setClearingKeys(getClearingCells(current, matches));
      await sleep(260);

      setClearingKeys(new Set());
      const res = resolveMatches(current, currentIce, matches, movedPos);
      if (res.spawnedLabel) {
        sound.bonus(soundOn);
        showNotice(res.spawnedLabel, 1100);
        if (res.spawnedLabel.includes('Бомба')) acc.bombs += 1;
        else if (res.spawnedLabel.includes('Радужный')) acc.rainbows += 1;
        else if (res.spawnedLabel.includes('Линейный')) acc.lines += 1;
      }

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
      setNotice('Перемешиваем сад...');
      await sleep(650);
      setBoard(shuffleNormalTiles(current));
      setNotice('');
    }

    setIsBusy(false);
  };

  const handlePointerDown = (pos: Pos, e: React.PointerEvent) => {
    if (isBusy || status !== 'playing') return;
    ensureMusicStarted();
    pointerStart.current = { pos, x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (pos: Pos, e: React.PointerEvent) => {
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

      if (target.row >= 0 && target.row < GRID_SIZE && target.col >= 0 && target.col < GRID_SIZE) {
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

  const theme = {
    bg: isDark
      ? 'radial-gradient(circle at top, #2E2A25 0%, #201E1B 100%)'
      : 'radial-gradient(circle at top, #FAF5EC 0%, #EDE3D3 100%)',
    card: isDark ? '#2D2A26' : '#FBF7F0',
    panel: isDark ? '#2B2824' : '#E3D7C4',
    cell: isDark ? '#38342F' : '#FAF6EE',
    text: isDark ? '#EDE6DC' : '#3E3832',
    muted: isDark ? '#B2A89C' : '#7A7065',
    accent: isDark ? '#D4A857' : '#B87D3B',
    success: isDark ? '#7CAD89' : '#4E855D',
  };

  const buttonStyle: React.CSSProperties = {
    padding: '9px 13px',
    borderRadius: '14px',
    border: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(62,56,50,0.08)',
    backgroundColor: theme.card,
    color: theme.text,
    fontSize: '15px',
    cursor: 'pointer',
    boxShadow: isDark ? '0 2px 6px rgba(0,0,0,0.28)' : '0 2px 6px rgba(62,56,50,0.08)',
  };

  const boosterActive = !isBusy && status === 'playing';
  const canUndo = !!undo && boosterActive;
  const zoomStyle: React.CSSProperties = settings.textScale !== 1 ? { zoom: settings.textScale } : {};
  const popupColors = {
    text: theme.text,
    muted: theme.muted,
    accent: theme.accent,
    success: theme.success,
    card: theme.card,
    panel: theme.panel,
  };
  const boosterButtonBase: React.CSSProperties = {
    flex: 1,
    position: 'relative',
    padding: '10px 4px',
    borderRadius: '16px',
    border: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(62,56,50,0.08)',
    backgroundColor: theme.card,
    color: theme.text,
    fontSize: '13px',
    fontWeight: 600,
    boxShadow: isDark ? '0 2px 6px rgba(0,0,0,0.28)' : '0 2px 6px rgba(62,56,50,0.08)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
  };

  return (
    <div
      className={settings.calm ? 'calm' : undefined}
      style={{
        minHeight: '100dvh',
        background: theme.bg,
        color: theme.text,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        transition: 'background 0.35s ease, color 0.3s ease',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      <style>{`
        @keyframes scoreFloatUp {
          0% { opacity: 0; transform: translateY(6px) scale(0.92); }
          20% { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-28px) scale(1.04); }
        }
        @keyframes tileDropIn {
          0% { opacity: 0; transform: translateY(-18px) scale(0.86); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes tileVanish {
          0% { opacity: 1; transform: scale(1); }
          35% { opacity: 0.95; transform: scale(1.12); }
          100% { opacity: 0; transform: scale(0.32); }
        }
        @keyframes hintPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hint-cell { animation: none !important; }
        }
        .calm *, .calm *::before, .calm *::after {
          animation: none !important;
          transition: none !important;
        }
        .calm .rs-star { opacity: 1 !important; }
      `}</style>

      {/* Верхняя панель */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
          ...zoomStyle,
        }}
      >
        <div>
          <div style={{ fontSize: '18px', fontWeight: 700 }}>
            Уровень {level.id} · {level.title}
          </div>
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'baseline' }}>
            <span
              style={{
                fontSize: '14px',
                color: theme.muted,
                fontVariantNumeric: 'tabular-nums',
                transform: scoreBump ? 'scale(1.08)' : 'scale(1)',
                transition: 'transform 0.2s ease-out',
              }}
            >
              Очки: {displayScore}
            </span>
            {popups.map((p) => (
              <span
                key={p.id}
                style={{
                  position: 'absolute',
                  left: '100%',
                  top: '-2px',
                  marginLeft: '8px',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: theme.accent,
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                  animation: 'scoreFloatUp 0.9s ease-out forwards',
                }}
              >
                {p.text}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '7px' }}>
          <button onClick={() => setGardenMode('browse')} style={buttonStyle} aria-label="Мой сад">
            🌱
          </button>
          <button onClick={openDaily} style={{ ...buttonStyle, position: 'relative' }} aria-label="Подарок дня">
            🎁
            {claimable && (
              <span
                style={{
                  position: 'absolute',
                  top: '-3px',
                  right: '-3px',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: '#C96A5B',
                  border: `2px solid ${theme.card}`,
                }}
              />
            )}
          </button>
          <button
            onClick={toggleMusic}
            style={{ ...buttonStyle, opacity: musicOn ? 1 : 0.45 }}
            aria-label="Переключить музыку"
          >
            🎵
          </button>
          <button onClick={toggleSound} style={buttonStyle} aria-label="Переключить звуки">
            {soundOn ? '🔊' : '🔇'}
          </button>
          <button onClick={toggleTheme} style={buttonStyle}>
            {isDark ? '☀' : '☾'}
          </button>
        </div>
      </div>

      {/* Карточка целей и ходов */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: theme.card,
          borderRadius: '18px',
          padding: '10px 14px',
          marginBottom: '12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.3)' : '0 4px 14px rgba(62,56,50,0.08)',
          border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(62,56,50,0.06)',
          ...zoomStyle,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          {level.goals.map((g, idx) => {
            const curr = getGoalCurrent(g, progress);
            const done = curr >= g.target;
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 10px',
                  borderRadius: '12px',
                  backgroundColor: done
                    ? isDark
                      ? 'rgba(124,173,137,0.22)'
                      : 'rgba(95,141,107,0.16)'
                    : theme.panel,
                  fontSize: '15px',
                  fontWeight: 600,
                  color: done ? theme.success : theme.text,
                }}
              >
                <span>{getGoalIcon(g)}</span>
                <span>{done ? '✓' : `${curr}/${g.target}`}</span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            padding: '6px 12px',
            borderRadius: '12px',
            backgroundColor: movesLeft <= 5 ? 'rgba(201,106,91,0.2)' : theme.panel,
            color: movesLeft <= 5 ? '#C96A5B' : theme.text,
            fontSize: '15px',
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          Ходов: {movesLeft}
        </div>
      </div>

      {/* Игровое поле */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '460px',
          aspectRatio: '1 / 1',
          backgroundColor: theme.panel,
          borderRadius: '24px',
          padding: '12px',
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gap: '9px',
          touchAction: 'none',
          overscrollBehavior: 'none',
          boxShadow: isDark
            ? 'inset 0 2px 10px rgba(0,0,0,0.45), 0 8px 24px rgba(0,0,0,0.35)'
            : 'inset 0 2px 8px rgba(62,56,50,0.12), 0 10px 24px rgba(62,56,50,0.1)',
          border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(255,255,255,0.6)',
        }}
      >
        {board.map((row, r) =>
          row.map((tile, c) => {
            const isSelected = selected?.row === r && selected?.col === c;
            const isClearing = clearingKeys.has(`${r},${c}`);
            const isHint =
              !!hint && hint.some((h) => h.row === r && h.col === c) && !isClearing && !isSelected;
            const isBonus = tile && tile.special !== 'none';
            const iceLevel = ice[r]?.[c] || 0;

            return (
              <div
                key={tile?.id ?? `${r}-${c}`}
                className={isHint ? 'hint-cell' : undefined}
                onPointerDown={(e) => handlePointerDown({ row: r, col: c }, e)}
                onPointerUp={(e) => handlePointerUp({ row: r, col: c }, e)}
                style={{
                  position: 'relative',
                  backgroundColor:
                    iceLevel === 2
                      ? isDark
                        ? '#3E5363'
                        : '#CFE4F2'
                      : iceLevel === 1
                        ? isDark
                          ? '#374652'
                          : '#E1EFF7'
                        : isBonus
                          ? isDark
                            ? '#433C31'
                            : '#FFF8EA'
                          : theme.cell,
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: isSelected
                    ? `3px solid ${theme.accent}`
                    : isClearing
                      ? `2px solid ${theme.accent}`
                      : isHint
                        ? `2px solid ${theme.accent}`
                        : iceLevel > 0
                          ? `2px solid ${isDark ? '#8AB8D6' : '#85B4D1'}`
                          : isBonus
                            ? `2px solid ${theme.accent}99`
                            : isDark
                              ? '1px solid rgba(255,255,255,0.06)'
                              : '1px solid rgba(255,255,255,0.85)',
                  boxShadow: isSelected
                    ? `0 0 0 2px ${theme.accent}33`
                    : isClearing
                      ? `0 0 14px ${theme.accent}66`
                      : isHint
                        ? `0 0 0 3px ${theme.accent}55, 0 0 16px ${theme.accent}55`
                        : isDark
                          ? '0 3px 6px rgba(0,0,0,0.32)'
                          : '0 3px 6px rgba(62,56,50,0.09)',
                  transition: 'transform 0.18s ease, border-color 0.18s ease, background-color 0.25s ease',
                  transform: isSelected ? 'scale(0.93)' : 'scale(1)',
                  animation: isClearing
                    ? 'tileVanish 0.26s ease-in forwards'
                    : isHint
                      ? 'hintPulse 2.2s ease-in-out infinite'
                      : 'tileDropIn 0.24s ease-out',
                  cursor: 'pointer',
                }}
              >
                {tile && (
                  <TileIcon
                    kind={tile.kind}
                    special={tile.special}
                    isDark={isDark}
                    isDropItem={tile.isDropItem}
                  />
                )}
                {iceLevel === 2 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '3px',
                      right: '5px',
                      fontSize: '11px',
                      opacity: 0.85,
                      pointerEvents: 'none',
                    }}
                  >
                    ❄️
                  </span>
                )}
              </div>
            );
          })
        )}

        {status !== 'playing' && (
          <ResultScreen
            status={status}
            levelId={level.id}
            movesLeft={movesLeft}
            totalMoves={level.moves}
            score={displayScore}
            goals={level.goals.map((g) => ({
              icon: getGoalIcon(g),
              curr: getGoalCurrent(g, progress),
              target: g.target,
            }))}
            isDark={isDark}
            colors={popupColors}
            onNext={() => {
              loadLevel(levelNum + 1);
              setGardenMode('reward');
            }}
            onExtra={() => {
              setMovesLeft(5);
              setStatus('playing');
            }}
            onRetry={() => loadLevel(levelNum)}
          />
        )}
      </div>

      {/* Панель помощников */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          gap: '7px',
          marginTop: '12px',
          ...zoomStyle,
        }}
      >
        <button
          onClick={undoMove}
          disabled={!canUndo}
          aria-label="Вернуть ход"
          style={{
            ...boosterButtonBase,
            cursor: canUndo ? 'pointer' : 'default',
            opacity: canUndo ? 1 : 0.45,
          }}
        >
          <span style={{ fontSize: '22px', lineHeight: 1 }}>↩️</span>
          <span>Вернуть</span>
        </button>
        {BOOSTERS.map((item) => {
          const count = inv[item];
          const enabled = boosterActive && count > 0;
          return (
            <button
              key={item}
              onClick={() => useBooster(item)}
              disabled={!enabled}
              style={{
                ...boosterButtonBase,
                cursor: enabled ? 'pointer' : 'default',
                opacity: enabled ? 1 : 0.45,
              }}
            >
              <span style={{ fontSize: '22px', lineHeight: 1 }}>{ITEM_INFO[item].icon}</span>
              <span>{ITEM_INFO[item].short}</span>
              <span
                style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-4px',
                  minWidth: '22px',
                  padding: '1px 6px',
                  borderRadius: '999px',
                  backgroundColor: count > 0 ? theme.accent : theme.panel,
                  color: count > 0 ? '#FFFFFF' : theme.muted,
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          minHeight: '40px',
          marginTop: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          ...zoomStyle,
        }}
      >
        <div style={{ flex: 1, fontSize: '16px', fontWeight: 600, color: theme.accent }}>{notice}</div>
        <button onClick={() => setShowSettings(true)} style={buttonStyle} aria-label="Настройки">
          ⚙️
        </button>
        <button
          onClick={() => setShowAch(true)}
          style={{ ...buttonStyle, fontSize: '14px', whiteSpace: 'nowrap' }}
          aria-label="Значки"
        >
          🏅 {unlocked.length}/{ACHIEVEMENTS.length}
        </button>
      </div>

      {showDaily && (
        <DailyReward
          isDark={isDark}
          colors={popupColors}
          daily={daily}
          canClaim={claimable}
          lastReward={lastReward}
          onClaim={handleClaim}
          onClose={() => setShowDaily(false)}
        />
      )}

      {gardenMode && (
        <GardenScreen
          mode={gardenMode}
          gardenDone={gardenDone}
          isDark={isDark}
          colors={popupColors}
          onClose={() => setGardenMode(null)}
        />
      )}

      {showAch && (
        <AchievementsScreen
          isDark={isDark}
          colors={popupColors}
          stats={stats}
          levels={status === 'won' ? levelNum : levelNum - 1}
          unlocked={unlocked}
          onClose={() => setShowAch(false)}
        />
      )}

      {showSettings && (
        <SettingsScreen
          isDark={isDark}
          colors={popupColors}
          settings={settings}
          onChange={updateSettings}
          onTutorial={() => {
            setShowSettings(false);
            setShowTutorial(true);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showTutorial && <Tutorial isDark={isDark} colors={popupColors} onClose={closeTutorial} />}
    </div>
  );
};
