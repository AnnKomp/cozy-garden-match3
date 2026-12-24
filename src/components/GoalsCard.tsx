import React from 'react';
import { getGoalCurrent, getGoalIcon } from '../game/goals';
import { GoalProgress, LevelGoal } from '../game/types';
import { Theme } from './theme';

interface Props {
  theme: Theme;
  isDark: boolean;
  zoomStyle: React.CSSProperties;
  goals: LevelGoal[];
  progress: GoalProgress;
  movesLeft: number;
}

export const GoalsCard: React.FC<Props> = ({ theme, isDark, zoomStyle, goals, progress, movesLeft }) => (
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
      {goals.map((g, idx) => {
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
);
