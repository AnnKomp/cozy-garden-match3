import React from 'react';
import { Board as BoardType, IceGrid, Pos } from '../game/types';
import { BonusParticles } from './BonusParticles';
import { Theme } from './theme';
import { TileIcon } from './TileIcon';
import './halo.css';

interface Props {
  board: BoardType;
  ice: IceGrid;
  selected: Pos | null;
  clearingKeys: Set<string>;
  hint: [Pos, Pos] | null;
  theme: Theme;
  isDark: boolean;
  size: number;
  onPointerDown: (pos: Pos, e: React.PointerEvent) => void;
  onPointerUp: (pos: Pos, e: React.PointerEvent) => void;
  children?: React.ReactNode;
}

export const GameGrid: React.FC<Props> = ({
  board,
  ice,
  selected,
  clearingKeys,
  hint,
  theme,
  isDark,
  onPointerDown,
  onPointerUp,
  children,
}) => {
  const gridRows = board.length;
  const gridCols = board[0]?.length ?? 6;
  const sources: Pos[] = [];
  if (clearingKeys.size > 0) {
    board.forEach((row, r) =>
      row.forEach((t, c) => {
        if (t && t.special !== 'none' && clearingKeys.has(`${r},${c}`)) {
          sources.push({ row: r, col: c });
        }
      })
    );
  }

  const sweepDelay = (r: number, c: number): number => {
    if (sources.length === 0) return 0;
    const d = Math.min(...sources.map((s) => Math.abs(s.row - r) + Math.abs(s.col - c)));
    return Math.min(d * 18, 72);
  };

  const previewKeys = new Set<string>();
  if (selected) {
    const chosen = board[selected.row]?.[selected.col];
    if (chosen && !chosen.isDropItem) {
      const addPreview = (r: number, c: number) => {
        if (r < 0 || r >= gridRows || c < 0 || c >= gridCols) return;
        if (r === selected.row && c === selected.col) return;
        if (!board[r][c] || board[r][c]?.isDropItem) return;
        previewKeys.add(`${r},${c}`);
      };
      if (chosen.special === 'row') {
        for (let c = 0; c < gridCols; c++) addPreview(selected.row, c);
      } else if (chosen.special === 'col') {
        for (let r = 0; r < gridRows; r++) addPreview(r, selected.col);
      } else if (chosen.special === 'bomb') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) addPreview(selected.row + dr, selected.col + dc);
        }
      }
    }
  }

  const widthFactor = Math.min(1, gridCols / gridRows);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: `${Math.round(460 * widthFactor)}px`,
        aspectRatio: `${gridCols} / ${gridRows}`,
        backgroundColor: theme.panel,
        borderRadius: '24px',
        padding: '12px',
        display: 'grid',
        gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
        gridTemplateRows: `repeat(${gridRows}, 1fr)`,
        gap: gridCols >= 7 || gridRows >= 7 ? '6px' : '9px',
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
          const iceLevel = ice[r]?.[c] || 0;
          if (iceLevel < 0) {
            return <div key={`hole-${r}-${c}`} aria-hidden="true" style={{ visibility: 'hidden' }} />;
          }

          const isSelected = selected?.row === r && selected?.col === c;
          const isClearing = clearingKeys.has(`${r},${c}`);
          const isHint = !!hint && hint.some((h) => h.row === r && h.col === c) && !isClearing && !isSelected;
          const isBonus = !!tile && tile.special !== 'none';
          const isBursting = isClearing && isBonus;
          const isPreview = previewKeys.has(`${r},${c}`) && !isClearing;

          let className: string | undefined;
          let animation = 'tileDropIn 0.24s ease-out';
          if (isClearing) {
            if (isBonus) {
              className = 'bonus-burst';
              animation = 'bonusBurst 0.28s ease-out forwards';
            } else {
              const delay = sweepDelay(r, c);
              animation =
                delay > 0
                  ? `tileVanish 0.2s ease-in ${delay}ms forwards`
                  : 'tileVanish 0.26s ease-in forwards';
            }
          } else if (isHint) {
            className = 'hint-cell';
            animation = 'hintPulse 2.2s ease-in-out infinite';
          } else if (isBonus) {
            className = 'bonus-spawn';
            animation = 'bonusSpawn 0.55s ease-out';
          }

          return (
            <div
              key={tile ? `${tile.id}-${tile.special}` : `${r}-${c}`}
              className={className}
              onPointerDown={(e) => onPointerDown({ row: r, col: c }, e)}
              onPointerUp={(e) => onPointerUp({ row: r, col: c }, e)}
              style={{
                position: 'relative',
                zIndex: isBursting ? 5 : undefined,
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
                animation,
                cursor: 'pointer',
              }}
            >
              {isBonus && !isClearing && tile && (
                <span className={`bonus-halo bonus-halo-${tile.special}`} aria-hidden="true" />
              )}
              {tile && (
                <TileIcon kind={tile.kind} special={tile.special} isDark={isDark} isDropItem={tile.isDropItem} />
              )}
              {isPreview && (
                <span className="bonus-preview" aria-hidden="true" style={{ borderColor: theme.accent }} />
              )}
              {isBursting && tile && <BonusParticles special={tile.special} />}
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
      {children}
    </div>
  );
};
