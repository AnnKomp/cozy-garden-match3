import React, { useState } from 'react';
import { GardenViewPlus as GardenView } from './GardenViewPlus';
import { LOCATIONS, STEPS_PER_LOCATION as S, TOTAL_STEPS, stepFor } from '../game/garden';

interface Props {
  mode: 'reward' | 'browse';
  gardenDone: number;
  isDark: boolean;
  colors: { text: string; muted: string; accent: string; success: string; card: string; panel: string };
  onClose: () => void;
}

interface View {
  loc: number;
  step: number;
  fresh: number;
}

function initialView(mode: 'reward' | 'browse', done: number): View {
  const last = LOCATIONS.length - 1;
  if (mode === 'reward' && done > 0) {
    const j = done - 1;
    if (j >= TOTAL_STEPS) return { loc: last, step: S, fresh: 0 };
    const step = (j % S) + 1;
    return { loc: Math.floor(j / S), step, fresh: step };
  }
  if (done >= TOTAL_STEPS) return { loc: last, step: S, fresh: 0 };
  const loc = Math.floor(done / S);
  return { loc, step: stepFor(done, loc), fresh: 0 };
}

export const GardenScreen: React.FC<Props> = ({ mode, gardenDone, isDark, colors, onClose }) => {
  const [view, setView] = useState<View>(() => initialView(mode, gardenDone));
  const [banner, setBanner] = useState('');

  const info = LOCATIONS[view.loc];
  const isLast = view.loc === LOCATIONS.length - 1;
  const finished = mode === 'reward' && view.fresh === S;
  const gardenComplete = finished && isLast;
  const newStep = mode === 'reward' && view.fresh > 0 ? info.steps[view.fresh - 1] : '';

  const title = gardenComplete
    ? 'Сад готов! 🎉'
    : finished
      ? 'Локация готова! 🎉'
      : mode === 'reward'
        ? 'Сад расцветает 🌱'
        : 'Мой сад';

  const goNext = () => {
    const next = view.loc + 1;
    setView({ loc: next, step: 0, fresh: 0 });
    setBanner(`Новая локация: ${LOCATIONS[next].name}. ${LOCATIONS[next].intro}`);
  };

  const pickLocation = (i: number) => {
    setView({ loc: i, step: stepFor(gardenDone, i), fresh: 0 });
    setBanner('');
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px',
        backgroundColor: isDark ? 'rgba(20,18,16,0.74)' : 'rgba(62,56,50,0.42)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
    >
      <style>{`
        @keyframes gsPop {
          0% { opacity: 0; transform: translateY(20px) scale(0.93); }
          70% { opacity: 1; transform: translateY(-3px) scale(1.01); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes gsFade {
          0% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .gs-card, .gs-fade { animation: none !important; }
        }
      `}</style>

      <div
        className="gs-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '420px',
          maxHeight: '94dvh',
          overflowY: 'auto',
          padding: '16px',
          borderRadius: '26px',
          backgroundColor: colors.card,
          color: colors.text,
          textAlign: 'center',
          boxShadow: isDark ? '0 16px 48px rgba(0,0,0,0.55)' : '0 16px 48px rgba(62,56,50,0.25)',
          border: isDark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(62,56,50,0.07)',
          animation: 'gsPop 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.1) both',
        }}
      >
        <div style={{ fontSize: '22px', fontWeight: 700, marginBottom: '10px' }}>{title}</div>

        <GardenView loc={view.loc} step={view.step} fresh={view.fresh} isDark={isDark} />

        <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '12px' }}>
          {info.icon} {info.name}
        </div>
        <div style={{ fontSize: '14px', color: colors.muted, marginTop: '2px' }}>
          Шаг {view.step} из {S}
        </div>

        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', margin: '8px 0 10px' }}>
          {Array.from({ length: S }, (_, i) => (
            <span
              key={i}
              style={{
                width: '26px',
                height: '8px',
                borderRadius: '999px',
                backgroundColor: i < view.step ? colors.success : colors.panel,
              }}
            />
          ))}
        </div>

        {newStep && (
          <div
            className="gs-fade"
            style={{
              fontSize: '16px',
              fontWeight: 700,
              color: colors.success,
              marginBottom: '8px',
              animation: 'gsFade 0.6s 0.3s ease-out both',
            }}
          >
            🌱 Новое в саду: {newStep}
          </div>
        )}

        {banner && (
          <div className="gs-fade" style={{ fontSize: '15px', color: colors.accent, fontWeight: 600, marginBottom: '8px', lineHeight: 1.4, animation: 'gsFade 0.5s ease-out both' }}>
            {banner}
          </div>
        )}

        {gardenComplete && (
          <div style={{ fontSize: '15px', color: colors.muted, marginBottom: '8px', lineHeight: 1.4 }}>
            Все места расцвели. Играйте в своё удовольствие, новые локации появятся позже.
          </div>
        )}

        <div style={{ textAlign: 'left', display: 'grid', gap: '4px', margin: '6px 4px 12px', fontSize: '14px' }}>
          {info.steps.map((st, i) => {
            const done = i < view.step;
            const isNew = view.fresh === i + 1;
            return (
              <div
                key={st}
                style={{
                  color: done ? colors.text : colors.muted,
                  opacity: done ? 1 : 0.7,
                  fontWeight: isNew ? 700 : 500,
                }}
              >
                {done ? '✓' : '○'} {st}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '14px' }}>
          {LOCATIONS.map((l, i) => {
            const active = i === view.loc;
            return (
              <button
                key={l.name}
                onClick={() => pickLocation(i)}
                aria-label={l.name}
                style={{
                  padding: '8px 12px',
                  borderRadius: '14px',
                  border: active ? `2px solid ${colors.accent}` : '2px solid transparent',
                  backgroundColor: colors.panel,
                  color: colors.text,
                  fontSize: '20px',
                  cursor: 'pointer',
                  opacity: stepFor(gardenDone, i) === 0 && !active ? 0.55 : 1,
                }}
              >
                {l.icon}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {finished && !isLast && (
            <button
              onClick={goNext}
              style={{
                padding: '13px 24px',
                borderRadius: '16px',
                border: 'none',
                backgroundColor: colors.accent,
                color: '#FFFFFF',
                fontSize: '17px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              К новой локации →
            </button>
          )}
          <button
            onClick={onClose}
            style={{
              padding: '13px 24px',
              borderRadius: '16px',
              border: 'none',
              backgroundColor: finished && !isLast ? colors.panel : colors.success,
              color: finished && !isLast ? colors.text : '#FFFFFF',
              fontSize: '17px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {mode === 'reward' ? 'Продолжить' : 'Закрыть'}
          </button>
        </div>
      </div>
    </div>
  );
};
