import React, { useEffect, useRef, useState } from 'react';
import {
  createBoard,
  findMatches,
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

export const Board: React.FC = () => {
  const [board, setBoard] = useState<BoardType>(() => createBoard(GRID_SIZE, GRID_SIZE));
  const [score, setScore] = useState<number>(() => Number(localStorage.getItem('mom_score') || 0));
  const [isDark, setIsDark] = useState<boolean>(() => localStorage.getItem('mom_theme') === 'dark');
  const [soundOn, setSoundOn] = useState<boolean>(() => localStorage.getItem('mom_sound') !== 'off');
  const [musicOn, setMusicOn] = useState<boolean>(() => localStorage.getItem('mom_music') !== 'off');
  const [selected, setSelected] = useState<Pos | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState<string>('');

  const pointerStart = useRef<{ pos: Pos; x: number; y: number } | null>(null);

  useEffect(() => {
    return () => music.stop();
  }, []);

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

    let current = swapTiles(board, a, b);
    setBoard(current);
    await sleep(220);

    let matches = findMatches(current);
    if (matches.length === 0) {
      sound.invalid(soundOn);
      setBoard(board);
      await sleep(200);
      setIsBusy(false);
      return;
    }

    let gained = 0;
    let comboStep = 0;
    let movedPos: Pos | undefined = b;

    while (matches.length > 0) {
      sound.match(soundOn, comboStep);
      const { nextBoard, clearedCount } = resolveMatches(current, matches, movedPos);
      gained += clearedCount * 10;
      comboStep += 1;
      current = nextBoard;
      movedPos = undefined;
      setBoard(current);
      await sleep(280);
      matches = findMatches(current);
    }

    const newScore = score + gained;
    setScore(newScore);
    localStorage.setItem('mom_score', String(newScore));

    if (!hasValidMoves(current)) {
      sound.shuffle(soundOn);
      setNotice('Перемешиваем поле...');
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

  const theme = {
    bg: isDark ? '#24221F' : '#F4EFE6',
    panel: isDark ? '#2E2B27' : '#EAE1D3',
    cell: isDark ? '#38342F' : '#FAF6EF',
    text: isDark ? '#EDE6DC' : '#3E3832',
    accent: isDark ? '#D4A857' : '#B87D3B',
  };

  const buttonStyle: React.CSSProperties = {
    padding: '10px 14px',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: theme.panel,
    color: theme.text,
    fontSize: '16px',
    cursor: 'pointer',
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        backgroundColor: theme.bg,
        color: theme.text,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        transition: 'background-color 0.3s ease, color 0.3s ease',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
        }}
      >
        <div style={{ fontSize: '22px', fontWeight: 600 }}>Очки: {score}</div>
        <div style={{ display: 'flex', gap: '8px' }}>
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

      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          aspectRatio: '1 / 1',
          backgroundColor: theme.panel,
          borderRadius: '20px',
          padding: '10px',
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gap: '8px',
          touchAction: 'none',
          overscrollBehavior: 'none',
        }}
      >
        {board.map((row, r) =>
          row.map((tile, c) => {
            const isSelected = selected?.row === r && selected?.col === c;
            return (
              <div
                key={tile?.id ?? `${r}-${c}`}
                onPointerDown={(e) => handlePointerDown({ row: r, col: c }, e)}
                onPointerUp={(e) => handlePointerUp({ row: r, col: c }, e)}
                style={{
                  backgroundColor: theme.cell,
                  borderRadius: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: isSelected ? `3px solid ${theme.accent}` : '3px solid transparent',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                  transform: isSelected ? 'scale(0.94)' : 'scale(1)',
                  cursor: 'pointer',
                }}
              >
                {tile && <TileIcon kind={tile.kind} special={tile.special} isDark={isDark} />}
              </div>
            );
          })
        )}
      </div>

      <div style={{ height: '28px', marginTop: '14px', fontSize: '16px', opacity: 0.85 }}>
        {notice}
      </div>
    </div>
  );
};
