import React, { useMemo } from 'react';

export interface GoalChip {
  icon: string;
  curr: number;
  target: number;
}

interface Props {
  status: 'won' | 'lost';
  levelId: number;
  movesLeft: number;
  totalMoves: number;
  score: number;
  goals: GoalChip[];
  isDark: boolean;
  colors: { text: string; muted: string; accent: string; success: string; card: string; panel: string };
  onNext: () => void;
  onExtra: () => void;
  onRetry: () => void;
}

const WIN_PARTICLES = ['🌸', '🌷', '🌼', '🍃', '🌸', '🌺'];

export const ResultScreen: React.FC<Props> = ({
  status,
  levelId,
  movesLeft,
  totalMoves,
  score,
  goals,
  isDark,
  colors,
  onNext,
  onExtra,
  onRetry,
}) => {
  const won = status === 'won';

  const particles = useMemo(() => {
    const count = won ? 22 : 12;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: (i * 37 + 11) % 100,
      delay: (i % 7) * 0.35,
      duration: won ? 3.4 + (i % 5) * 0.6 : 2.8 + (i % 4) * 0.5,
      size: won ? 16 + (i % 4) * 5 : 13 + (i % 3) * 3,
      glyph: won ? WIN_PARTICLES[i % WIN_PARTICLES.length] : '💧',
    }));
  }, [won]);

  const ratio = totalMoves > 0 ? movesLeft / totalMoves : 0;
  const stars = ratio >= 0.4 ? 3 : ratio >= 0.2 ? 2 : 1;

  const primaryBtn: React.CSSProperties = {
    padding: '13px 26px',
    borderRadius: '16px',
    border: 'none',
    color: '#FFFFFF',
    fontSize: '17px',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 6px 16px rgba(62,56,50,0.22)',
  };

  return (
    <div
      className="rs-fade"
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: '24px',
        overflow: 'hidden',
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        backgroundColor: isDark ? 'rgba(28,26,23,0.84)' : 'rgba(250,245,236,0.86)',
        backdropFilter: 'blur(5px)',
        WebkitBackdropFilter: 'blur(5px)',
      }}
    >
      <style>{`
        @keyframes rsFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes rsCardPop {
          0% { opacity: 0; transform: translateY(18px) scale(0.9); }
          70% { opacity: 1; transform: translateY(-3px) scale(1.02); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes rsFall {
          0% { transform: translate3d(0, -12%, 0) rotate(0deg); opacity: 0; }
          10% { opacity: 0.95; }
          50% { transform: translate3d(14px, 55%, 0) rotate(160deg); }
          100% { transform: translate3d(-10px, 118%, 0) rotate(340deg); opacity: 0; }
        }
        @keyframes rsRain {
          0% { transform: translate3d(0, -10%, 0); opacity: 0; }
          15% { opacity: 0.5; }
          100% { transform: translate3d(-6px, 115%, 0); opacity: 0; }
        }
        @keyframes rsStar {
          0% { transform: scale(0) rotate(-40deg); opacity: 0; }
          60% { transform: scale(1.35) rotate(8deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes rsPulse {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 0 rgba(232,184,88,0)); }
          50% { transform: scale(1.12); filter: drop-shadow(0 0 14px rgba(232,184,88,0.65)); }
        }
        @keyframes rsSway {
          0%, 100% { transform: rotate(-9deg) translateY(0); }
          50% { transform: rotate(9deg) translateY(4px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .rs-fade, .rs-card, .rs-particle, .rs-star, .rs-hero { animation: none !important; }
          .rs-star { opacity: 1 !important; }
        }
      `}</style>

      {particles.map((p) => (
        <span
          key={p.id}
          className="rs-particle"
          style={{
            position: 'absolute',
            top: 0,
            left: `${p.left}%`,
            height: '100%',
            fontSize: `${p.size}px`,
            pointerEvents: 'none',
            opacity: 0,
            animation: `${won ? 'rsFall' : 'rsRain'} ${p.duration}s ${p.delay}s ${won ? 'infinite ease-in-out' : 'infinite linear'}`,
          }}
        >
          {p.glyph}
        </span>
      ))}

      <div
        className="rs-card"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '330px',
          padding: '24px 20px 20px',
          borderRadius: '26px',
          backgroundColor: colors.card,
          color: colors.text,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px',
          boxShadow: isDark ? '0 14px 40px rgba(0,0,0,0.5)' : '0 14px 40px rgba(62,56,50,0.2)',
          border: isDark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(62,56,50,0.07)',
          animation: 'rsCardPop 0.55s cubic-bezier(0.2, 0.9, 0.3, 1.1) both',
        }}
      >
        <div
          className="rs-hero"
          style={{
            fontSize: '54px',
            lineHeight: 1,
            animation: won ? 'rsPulse 2.2s ease-in-out infinite' : 'rsSway 3.2s ease-in-out infinite',
            transformOrigin: '50% 90%',
          }}
        >
          {won ? '🌸' : '🍂'}
        </div>

        <div style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.01em' }}>
          {won ? `Уровень ${levelId} пройден!` : 'Ходы закончились'}
        </div>

        {won ? (
          <>
            <div style={{ display: 'flex', gap: '8px', margin: '2px 0' }}>
              {[0, 1, 2].map((i) => {
                const filled = i < stars;
                return (
                  <span
                    key={i}
                    className="rs-star"
                    style={{
                      fontSize: '36px',
                      lineHeight: 1,
                      opacity: 0,
                      filter: filled ? 'none' : 'grayscale(1) opacity(0.35)',
                      animation: `rsStar 0.5s ${0.45 + i * 0.28}s cubic-bezier(0.2, 0.9, 0.3, 1.3) forwards`,
                    }}
                  >
                    ⭐
                  </span>
                );
              })}
            </div>
            <div style={{ fontSize: '15px', color: colors.muted }}>
              Очки: <b style={{ color: colors.accent }}>{score}</b> · осталось ходов: {movesLeft}
            </div>
            <div style={{ fontSize: '15px', color: colors.muted }}>
              Прекрасная работа, сад расцветает!
            </div>
            <button onClick={onNext} style={{ ...primaryBtn, backgroundColor: colors.success, marginTop: '6px' }}>
              Следующий уровень →
            </button>
          </>
        ) : (
          <>
            <div style={{ fontSize: '15px', color: colors.muted, lineHeight: 1.4 }}>
              Совсем чуть-чуть не хватило. Можно спокойно попробовать ещё раз.
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
              {goals.map((g, i) => {
                const done = g.curr >= g.target;
                return (
                  <span
                    key={i}
                    style={{
                      padding: '5px 11px',
                      borderRadius: '12px',
                      backgroundColor: colors.panel,
                      color: done ? colors.success : colors.text,
                      fontSize: '15px',
                      fontWeight: 600,
                    }}
                  >
                    {g.icon} {done ? '✓' : `${g.curr}/${g.target}`}
                  </span>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '6px' }}>
              <button onClick={onExtra} style={{ ...primaryBtn, padding: '12px 20px', fontSize: '16px', backgroundColor: colors.accent }}>
                +5 ходов
              </button>
              <button
                onClick={onRetry}
                style={{
                  ...primaryBtn,
                  padding: '12px 20px',
                  fontSize: '16px',
                  backgroundColor: colors.panel,
                  color: colors.text,
                  boxShadow: 'none',
                }}
              >
                Начать заново
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
