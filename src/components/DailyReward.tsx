import React from 'react';
import { DAILY_REWARDS, DailyState, ITEM_INFO, Inventory, RewardItem } from '../game/rewards';

interface Props {
  isDark: boolean;
  colors: { text: string; muted: string; accent: string; success: string; card: string; panel: string };
  daily: DailyState;
  canClaim: boolean;
  lastReward: Partial<Inventory> | null;
  onClaim: () => void;
  onClose: () => void;
}

const ITEMS: RewardItem[] = ['moves', 'shuffle', 'rainbow'];

function rewardText(r: Partial<Inventory>): string {
  return ITEMS.filter((k) => (r[k] || 0) > 0)
    .map((k) => `${ITEM_INFO[k].icon}×${r[k]}`)
    .join('  ');
}

export const DailyReward: React.FC<Props> = ({
  isDark,
  colors,
  daily,
  canClaim,
  lastReward,
  onClaim,
  onClose,
}) => {
  const newCycle = daily.claimed >= 7;
  const doneCount = canClaim && newCycle ? 0 : daily.claimed;
  const todayIndex = canClaim ? doneCount : -1;

  return (
    <div
      className="dr-fade"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        backgroundColor: isDark ? 'rgba(20,18,16,0.72)' : 'rgba(62,56,50,0.4)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
    >
      <style>{`
        @keyframes drFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes drPop {
          0% { opacity: 0; transform: translateY(20px) scale(0.92); }
          70% { opacity: 1; transform: translateY(-3px) scale(1.02); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes drGift {
          0%, 100% { transform: rotate(-6deg) scale(1); }
          50% { transform: rotate(6deg) scale(1.1); }
        }
        @keyframes drToday {
          0%, 100% { box-shadow: 0 0 0 0 rgba(212,168,87,0.5); }
          50% { box-shadow: 0 0 0 7px rgba(212,168,87,0); }
        }
        @keyframes drGot {
          0% { opacity: 0; transform: translateY(10px) scale(0.85); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .dr-fade { animation: drFade 0.25s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .dr-fade, .dr-card, .dr-gift, .dr-today, .dr-got { animation: none !important; }
        }
      `}</style>

      <div
        className="dr-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '380px',
          padding: '22px 16px 18px',
          borderRadius: '26px',
          backgroundColor: colors.card,
          color: colors.text,
          textAlign: 'center',
          boxShadow: isDark ? '0 16px 48px rgba(0,0,0,0.55)' : '0 16px 48px rgba(62,56,50,0.25)',
          border: isDark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(62,56,50,0.07)',
          animation: 'drPop 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.1) both',
        }}
      >
        <div className="dr-gift" style={{ fontSize: '46px', lineHeight: 1, animation: 'drGift 2.4s ease-in-out infinite' }}>
          🎁
        </div>
        <div style={{ fontSize: '22px', fontWeight: 700, marginTop: '6px' }}>Подарок дня</div>
        <div style={{ fontSize: '14px', color: colors.muted, margin: '4px 0 14px', lineHeight: 1.4 }}>
          Заходите, когда удобно: пропущенные дни ничего не сбрасывают.
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          {DAILY_REWARDS.map((r, i) => {
            const done = i < doneCount;
            const today = i === todayIndex;
            const big = i === 6;
            return (
              <div
                key={i}
                className={today ? 'dr-today' : undefined}
                style={{
                  gridColumn: big ? 'span 2' : undefined,
                  padding: '8px 4px',
                  borderRadius: '14px',
                  backgroundColor: today
                    ? isDark
                      ? 'rgba(212,168,87,0.2)'
                      : 'rgba(184,125,59,0.14)'
                    : colors.panel,
                  border: today ? `2px solid ${colors.accent}` : '2px solid transparent',
                  opacity: done ? 0.55 : 1,
                  animation: today ? 'drToday 2s ease-in-out infinite' : undefined,
                  fontSize: '13px',
                }}
              >
                <div style={{ color: colors.muted, fontWeight: 600, marginBottom: '3px' }}>
                  {big ? 'День 7 · большой' : `День ${i + 1}`}
                </div>
                <div style={{ fontSize: '15px', fontWeight: 700, minHeight: '20px' }}>
                  {done ? '✓' : rewardText(r)}
                </div>
              </div>
            );
          })}
        </div>

        {lastReward && (
          <div
            className="dr-got"
            style={{
              marginTop: '14px',
              fontSize: '17px',
              fontWeight: 700,
              color: colors.success,
              animation: 'drGot 0.4s ease-out both',
            }}
          >
            Получено: {rewardText(lastReward)}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '16px', flexWrap: 'wrap' }}>
          {canClaim ? (
            <button
              onClick={onClaim}
              style={{
                padding: '13px 26px',
                borderRadius: '16px',
                border: 'none',
                backgroundColor: colors.success,
                color: '#FFFFFF',
                fontSize: '17px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 6px 16px rgba(62,56,50,0.22)',
              }}
            >
              Забрать подарок
            </button>
          ) : (
            <div style={{ fontSize: '15px', color: colors.muted, alignSelf: 'center' }}>
              Следующий подарок будет завтра 🌙
            </div>
          )}
          <button
            onClick={onClose}
            style={{
              padding: '12px 20px',
              borderRadius: '16px',
              border: 'none',
              backgroundColor: colors.panel,
              color: colors.text,
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {canClaim ? 'Позже' : 'Закрыть'}
          </button>
        </div>
      </div>
    </div>
  );
};
