import React, { useState } from 'react';
import { ACHIEVEMENTS } from '../game/achievements';
import { LOCATIONS, STEPS_PER_LOCATION as S, TOTAL_STEPS, stepFor } from '../game/garden';
import { GardenViewPlus as GardenView } from './GardenViewPlus';
import { Theme } from './theme';

interface Props {
  theme: Theme;
  isDark: boolean;
  levelNum: number;
  musicOn: boolean;
  soundOn: boolean;
  claimable: boolean;
  unlockedCount: number;
  onPlay: () => void;
  onMusic: () => void;
  onSound: () => void;
  onTheme: () => void;
  onDaily: () => void;
  onAchievements: () => void;
  onSettings: () => void;
}

export const HomeScreen: React.FC<Props> = ({
  theme,
  isDark,
  levelNum,
  musicOn,
  soundOn,
  claimable,
  unlockedCount,
  onPlay,
  onMusic,
  onSound,
  onTheme,
  onDaily,
  onAchievements,
  onSettings,
}) => {
  const done = levelNum - 1;
  const complete = done >= TOTAL_STEPS;
  const currentLoc = complete ? LOCATIONS.length - 1 : Math.floor(done / S);
  const [viewLoc, setViewLoc] = useState<number>(currentLoc);

  const info = LOCATIONS[viewLoc];
  const step = complete ? S : stepFor(done, viewLoc);
  const isCurrent = viewLoc === currentLoc && !complete;

  const tile: React.CSSProperties = {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    padding: '12px 6px',
    borderRadius: '16px',
    border: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(62,56,50,0.08)',
    backgroundColor: theme.panel,
    color: theme.text,
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  };
  const tileIcon: React.CSSProperties = { fontSize: '24px', lineHeight: 1 };

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '420px',
        padding: '18px 16px 18px',
        borderRadius: '28px',
        backgroundColor: theme.card,
        color: theme.text,
        textAlign: 'center',
        boxShadow: isDark ? '0 16px 48px rgba(0,0,0,0.45)' : '0 16px 48px rgba(62,56,50,0.18)',
        border: isDark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(62,56,50,0.07)',
      }}
    >
      <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '12px' }}>🌿 Уютный сад</div>

      <GardenView loc={viewLoc} step={step} fresh={0} isDark={isDark} />

      <div style={{ fontSize: '19px', fontWeight: 700, marginTop: '14px' }}>
        {info.icon} {info.name}
      </div>
      <div style={{ fontSize: '14px', color: theme.muted, marginTop: '2px' }}>
        {step >= S ? 'Локация готова' : `Шаг ${step} из ${S}`}
        {isCurrent ? ' · сейчас играете здесь' : ''}
      </div>

      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', margin: '10px 0 8px' }}>
        {Array.from({ length: S }, (_, i) => (
          <span
            key={i}
            style={{
              width: '26px',
              height: '8px',
              borderRadius: '999px',
              backgroundColor: i < step ? theme.success : theme.panel,
            }}
          />
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', margin: '6px 0 10px' }}>
        {LOCATIONS.map((l, i) => {
          const active = i === viewLoc;
          return (
            <button
              key={l.name}
              onClick={() => setViewLoc(i)}
              aria-label={l.name}
              style={{
                padding: '6px 10px',
                borderRadius: '14px',
                border: active ? `2px solid ${theme.accent}` : '2px solid transparent',
                backgroundColor: theme.panel,
                color: theme.text,
                fontSize: '20px',
                cursor: 'pointer',
                opacity: stepFor(done, i) === 0 && !active ? 0.55 : 1,
              }}
            >
              {l.icon}
            </button>
          );
        })}
      </div>

      {step === 0 && (
        <div style={{ fontSize: '14px', color: theme.muted, margin: '0 6px 10px', lineHeight: 1.4 }}>
          {info.intro}
        </div>
      )}

      <div style={{ textAlign: 'left', display: 'grid', gap: '3px', margin: '0 8px 14px', fontSize: '14px' }}>
        {info.steps.map((st, i) => (
          <div key={st} style={{ color: i < step ? theme.text : theme.muted, opacity: i < step ? 1 : 0.7 }}>
            {i < step ? '✓' : '○'} {st}
          </div>
        ))}
      </div>

      <button
        onClick={onPlay}
        style={{
          width: '100%',
          padding: '16px 24px',
          borderRadius: '18px',
          border: 'none',
          backgroundColor: theme.success,
          color: '#FFFFFF',
          fontSize: '20px',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 6px 16px rgba(62,56,50,0.22)',
        }}
      >
        {levelNum > 1 ? `Продолжить · уровень ${levelNum}` : 'Играть'}
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '14px' }}>
        <button onClick={onMusic} style={{ ...tile, opacity: musicOn ? 1 : 0.55 }} aria-label={'Переключить музыку'}>
          <span style={tileIcon}>{musicOn ? '🎵' : '🎼'}</span>
          <span>Музыка: {musicOn ? 'вкл' : 'выкл'}</span>
        </button>
        <button onClick={onSound} style={{ ...tile, opacity: soundOn ? 1 : 0.55 }} aria-label={'Переключить звуки'}>
          <span style={tileIcon}>{soundOn ? '🔊' : '🔇'}</span>
          <span>Звуки: {soundOn ? 'вкл' : 'выкл'}</span>
        </button>
        <button onClick={onTheme} style={tile} aria-label={'Сменить тему'}>
          <span style={tileIcon}>{isDark ? '☀️' : '🌙'}</span>
          <span>{isDark ? 'Светлая тема' : 'Тёмная тема'}</span>
        </button>
        <button onClick={onDaily} style={tile} aria-label={'Подарок дня'}>
          <span style={tileIcon}>🎁</span>
          <span>Подарок дня</span>
          {claimable && (
            <span
              style={{
                position: 'absolute',
                top: '6px',
                right: '8px',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#C96A5B',
              }}
            />
          )}
        </button>
        <button onClick={onAchievements} style={tile} aria-label={'Значки'}>
          <span style={tileIcon}>🏅</span>
          <span>
            Значки {unlockedCount}/{ACHIEVEMENTS.length}
          </span>
        </button>
        <button onClick={onSettings} style={tile} aria-label={'Настройки'}>
          <span style={tileIcon}>⚙️</span>
          <span>Настройки</span>
        </button>
      </div>
    </div>
  );
};
