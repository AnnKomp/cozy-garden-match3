import React from 'react';
import { ITEM_INFO, Inventory, RewardItem } from '../game/rewards';
import { Theme } from './theme';

const BOOSTERS: RewardItem[] = ['moves', 'shuffle', 'rainbow'];

interface Props {
  theme: Theme;
  isDark: boolean;
  zoomStyle: React.CSSProperties;
  inv: Inventory;
  boosterActive: boolean;
  canUndo: boolean;
  onUndo: () => void;
  onUse: (item: RewardItem) => void;
}

export const BoosterBar: React.FC<Props> = ({
  theme,
  isDark,
  zoomStyle,
  inv,
  boosterActive,
  canUndo,
  onUndo,
  onUse,
}) => {
  const base: React.CSSProperties = {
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
        onClick={onUndo}
        disabled={!canUndo}
        aria-label="Вернуть ход"
        style={{ ...base, cursor: canUndo ? 'pointer' : 'default', opacity: canUndo ? 1 : 0.45 }}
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
            onClick={() => onUse(item)}
            disabled={!enabled}
            style={{ ...base, cursor: enabled ? 'pointer' : 'default', opacity: enabled ? 1 : 0.45 }}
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
  );
};
