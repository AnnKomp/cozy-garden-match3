import React, { useEffect, useRef, useState } from 'react';
import {
  clearCellsAndRefill,
  createBoard,
  findMatches,
  getClearingCells,
  getDirectCombo,
  hasValidMoves,
  isAdjacent,
  resolveMatches,
  swapTiles,
} from '../game/engine';
import { music, sound } from '../game/sound';
import { Board as BoardType, Pos } from '../game/types';
import { TileIcon } from './TileIcon';

const GRID_SIZE = 6;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const GARDEN_STAGES = [
  { min: 0, icon: '🌱', title: 'Первые ростки' },
  { min: 400, icon: '🌷', title: 'Весенняя клумба' },
  { min: 1000, icon: '🌼', title: 'Солнечная поляна' },
  { min: 2000, icon: '🍓', title: 'Ягодный уголок' },
  { min: 3500, icon: '🏡', title: 'Уютная беседка' },
  { min: 5500, icon: '🌸', title: 'Цветущий сад' },
];

function getGardenStage(score: number) {
  let idx = 0;
  for (let i = 0; i < GARDEN_STAGES.length; i++) {
    if (score >= GARDEN_STAGES[i].min) idx = i;
  }
  const current = GARDEN_STAGES[idx];
  const next = GARDEN_STAGES[idx + 1] ?? null;
  const progress = next
    ? Math.min(100, Math.round(((score - current.min) / (next.min - current.min)) * 100))
    : 100;
  return { current, next, progress };
}

interface FloatingPopup {
  id: number;
  text: string;
}

export const Board: React.FC = () => {
  const [board, setBoard] = useState<BoardType>(() => createBoard(GRID_SIZE, GRID_SIZE));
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

  const pointerStart = useRef<{ pos: Pos; x: number; y: number } | null>(null);
  const popupId = useRef(1);

  useEffect(() => {
    return () => music.stop();
  }, []);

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
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(startVal + diff * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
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

  const ensureMusicStarted = () => {
    if (musicOn && !music.isRunning()) {
      music.start();
    }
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
    if (next) {
      music.start();
    } else {
      music.stop();
    }
  };

  const trySwap = async (a: Pos, b: Pos) => {
    if (isBusy || !isAdjacent(a, b)) return;
    setIsBusy(true);
    setSelected(null);
    sound.swap(soundOn);

    let runningScore = score;
    let comboStep = 0;

    // 1. Проверяем прямое комбо бонусов (например, Радужный + фишка, Бомба + Линия и т.д.)
    const directCombo = getDirectCombo(board, a, b);
    let current = swapTiles(board, a, b);
    setBoard(current);
    await sleep(200);

    if (directCombo) {
      sound.bonus(soundOn);
      showNotice(directCombo.label, 1400);
      setClearingKeys(directCombo.cells);
      await sleep(320);

      setClearingKeys(new Set());
      const { nextBoard, clearedCount } = clearCellsAndRefill(current, directCombo.cells);
      const pts = clearedCount * 15;
      runningScore += pts;
      setScore(runningScore);
      localStorage.setItem('mom_score', String(runningScore));
      spawnPopup(pts, 1);

      current = nextBoard;
      comboStep = 1;
      setBoard(current);
      await sleep(260);
    }

    let matches = findMatches(current);
    if (!directCombo && matches.length === 0) {
      sound.invalid(soundOn);
      setBoard(board);
      await sleep(200);
      setIsBusy(false);
      return;
    }

    let movedPos: Pos | undefined = b;

    while (matches.length > 0) {
      sound.match(soundOn, comboStep);
      setClearingKeys(getClearingCells(current, matches));
      await sleep(270);

      setClearingKeys(new Set());
      const { nextBoard, clearedCount, spawnedLabel } = resolveMatches(current, matches, movedPos);
      if (spawnedLabel) {
        sound.bonus(soundOn);
        showNotice(spawnedLabel, 1100);
      }

      const stepPoints = clearedCount * 10 * (comboStep + 1);
      runningScore += stepPoints;
      setScore(runningScore);
      localStorage.setItem('mom_score', String(runningScore));
      spawnPopup(stepPoints, comboStep);

      comboStep += 1;
      current = nextBoard;
      movedPos = undefined;
      setBoard(current);
      await sleep(260);
      matches = findMatches(current);
    }

    if (!hasValidMoves(current)) {
      sound.shuffle(soundOn);
      setNotice('Перемешиваем сад...');
      await sleep(700);
      setBoard(createBoard(GRID_SIZE, GRID_SIZE));
      setNotice('');
    }

    setIsBusy(false);
  };

  const handlePointerDown = (pos: Pos, e: React.PointerEvent) => {
    if (isBusy) return;
    ensureMusicStarted();
    pointerStart.current = { pos, x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (pos: Pos, e: React.PointerEvent) => {
    if (isBusy || !pointerStart.current) return;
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

  const garden = getGardenStage(score);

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
    progressBg: isDark ? '#3D3933' : '#E5DAC8',
    progressFill: isDark ? '#7CAD89' : '#5F8D6B',
  };

  const buttonStyle: React.CSSProperties = {
    padding: '9px 13px',
    borderRadius: '14px',
    border: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(62,56,50,0.08)',
    backgroundColor: theme.card,
    color: theme.text,
    fontSize: '15px',
    cursor: 'pointer',
    boxShadow: isDark
      ? '0 2px 6px rgba(0,0,0,0.28)'
      : '0 2px 6px rgba(62,56,50,0.08)',
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: theme.bg,
        color: theme.text,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px 16px',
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
      `}</style>

      {/* Верхняя панель */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '24px' }}>{garden.current.icon}</span>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.01em' }}>
              Уютный сад
            </div>
            <div style={{ fontSize: '13px', color: theme.muted }}>{garden.current.title}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '7px' }}>
          <button
            onClick={toggleMusic}
            style={{ ...buttonStyle, opacity: musicOn ? 1 : 0.45 }}
            aria-label="Переключить музыку"
            title="Фоновая музыка"
          >
            🎵
          </button>
          <button
            onClick={toggleSound}
            style={buttonStyle}
            aria-label="Переключить звуки"
            title="Звуки эффектов"
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
          <button onClick={toggleTheme} style={buttonStyle}>
            {isDark ? '☀ День' : '☾ Вечер'}
          </button>
        </div>
      </div>

      {/* Карточка счета и прогресса сада */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: theme.card,
          borderRadius: '18px',
          padding: '12px 16px',
          marginBottom: '14px',
          boxShadow: isDark
            ? '0 4px 14px rgba(0,0,0,0.3)'
            : '0 4px 14px rgba(62,56,50,0.08)',
          border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(62,56,50,0.06)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: '8px',
          }}
        >
          <div style={{ position: 'relative', display: 'flex', alignItems: 'baseline' }}>
            <div
              style={{
                fontSize: '22px',
                fontWeight: 700,
                fontVariantNumeric: 'tabular-nums',
                transform: scoreBump ? 'scale(1.08)' : 'scale(1)',
                transition: 'transform 0.22s ease-out',
                transformOrigin: 'left center',
              }}
            >
              {displayScore}
            </div>
            <span style={{ fontSize: '14px', color: theme.muted, marginLeft: '6px' }}>очков</span>

            {popups.map((p) => (
              <span
                key={p.id}
                style={{
                  position: 'absolute',
                  left: '100%',
                  top: '-4px',
                  marginLeft: '10px',
                  fontSize: '17px',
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

          <div style={{ fontSize: '13px', color: theme.muted }}>
            {garden.next ? `Дальше: ${garden.next.icon} ${garden.next.title}` : 'Сад в полном цвету'}
          </div>
        </div>

        <div
          style={{
            width: '100%',
            height: '8px',
            borderRadius: '999px',
            backgroundColor: theme.progressBg,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${garden.progress}%`,
              height: '100%',
              borderRadius: '999px',
              backgroundColor: theme.progressFill,
              transition: 'width 0.45s ease-out',
            }}
          />
        </div>
      </div>

      {/* Игровое поле */}
      <div
        style={{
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
            const isBonus = tile && tile.special !== 'none';
            return (
              <div
                key={tile?.id ?? `${r}-${c}`}
                onPointerDown={(e) => handlePointerDown({ row: r, col: c }, e)}
                onPointerUp={(e) => handlePointerUp({ row: r, col: c }, e)}
                style={{
                  backgroundColor: isBonus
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
                      : isBonus
                        ? `2px solid ${theme.accent}99`
                        : isDark
                          ? '1px solid rgba(255,255,255,0.06)'
                          : '1px solid rgba(255,255,255,0.85)',
                  boxShadow: isSelected
                    ? `0 0 0 2px ${theme.accent}33`
                    : isClearing
                      ? `0 0 14px ${theme.accent}66`
                      : isBonus
                        ? `0 0 10px ${theme.accent}33`
                        : isDark
                          ? '0 3px 6px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.06)'
                          : '0 3px 6px rgba(62,56,50,0.09), inset 0 1px 0 rgba(255,255,255,0.9)',
                  transition: 'transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease',
                  transform: isSelected ? 'scale(0.93)' : 'scale(1)',
                  animation: isClearing
                    ? 'tileVanish 0.27s ease-in forwards'
                    : 'tileDropIn 0.24s ease-out',
                  cursor: 'pointer',
                }}
              >
                {tile && <TileIcon kind={tile.kind} special={tile.special} isDark={isDark} />}
              </div>
            );
          })
        )}
      </div>

      <div
        style={{
          height: '30px',
          marginTop: '14px',
          fontSize: '16px',
          fontWeight: 600,
          color: theme.accent,
        }}
      >
        {notice}
      </div>
    </div>
  );
};
