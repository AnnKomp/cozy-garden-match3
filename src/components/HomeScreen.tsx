import React from 'react';
import { GardenView } from './GardenView';
import { LOCATIONS, STEPS_PER_LOCATION as S, TOTAL_STEPS, stepFor } from '../game/garden';
import { getTheme } from './theme';

interface Props {
  onPlay: () => void;
}

export const HomeScreen: React.FC<Props> = ({ onPlay }) => {
  const isDark = localStorage.getItem('mom_theme') === 'dark';
  const theme = getTheme(isDark);
  const levelNum = Math.max(1, Number(localStorage.getItem('mom_level') || 1));
  const done = levelNum - 1;
  const complete = done >= TOTAL_STEPS;
  const loc = complete ? LOCATIONS.length - 1 : Math.floor(done / S);
  const step = complete ? S : stepFor(done, loc);
  const info = LOCATIONS[loc];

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
        padding: '20px 16px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      <style>{`
        @keyframes homeFade {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .home-card { animation: none !important; }
        }
      `}</style>

      <div
        className="home-card"
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '18px 16px 20px',
          borderRadius: '28px',
          backgroundColor: theme.card,
          textAlign: 'center',
          boxShadow: isDark ? '0 16px 48px rgba(0,0,0,0.45)' : '0 16px 48px rgba(62,56,50,0.18)',
          border: isDark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(62,56,50,0.07)',
          animation: 'homeFade 0.6s ease-out both',
        }}
      >
        <div style={{ fontSize: '26px', fontWeight: 700, marginBottom: '12px' }}>🌿 Уютный сад</div>

        <GardenView loc={loc} step={step} fresh={0} isDark={isDark} />

        <div style={{ fontSize: '19px', fontWeight: 700, marginTop: '14px' }}>
          {info.icon} {info.name}
        </div>
        <div style={{ fontSize: '14px', color: theme.muted, marginTop: '2px' }}>
          {complete ? 'Сад готов!' : `Шаг ${step} из ${S}`}
        </div>

        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', margin: '10px 0 6px' }}>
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

        <div style={{ fontSize: '15px', color: theme.muted, margin: '8px 6px 16px', lineHeight: 1.4 }}>
          {step === 0 && !complete ? info.intro : `Уровень ${levelNum}`}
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
          {levelNum > 1 ? 'Продолжить' : 'Играть'}
        </button>
      </div>
    </div>
  );
};
