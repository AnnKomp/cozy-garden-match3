import { StepDelta } from './engine';
import { GoalProgress, LevelGoal, TileKind } from './types';

export const KIND_EMOJI: Record<TileKind, string> = {
  flower: '🌸',
  berry: '🍇',
  leaf: '🌿',
  sun: '☀️',
  drop: '💧',
  gem: '💎',
};

export function getGoalCurrent(goal: LevelGoal, progress: GoalProgress): number {
  if (goal.type === 'collect') return Math.min(goal.target, progress.collected[goal.kind] || 0);
  if (goal.type === 'ice') return Math.min(goal.target, progress.iceCleared);
  return Math.min(goal.target, progress.dropped);
}

export function getGoalIcon(goal: LevelGoal): string {
  return goal.type === 'collect' ? KIND_EMOJI[goal.kind] : goal.type === 'ice' ? '❄️' : '🧺';
}

export function isAllGoalsMet(goals: LevelGoal[], progress: GoalProgress): boolean {
  return goals.every((g) => getGoalCurrent(g, progress) >= g.target);
}

export function mergeDelta(prev: GoalProgress, delta: StepDelta): GoalProgress {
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
