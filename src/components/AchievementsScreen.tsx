import React from 'react';
import { ACHIEVEMENTS, AchGroup, GROUP_NAMES, GROUP_ORDER, Stats } from '../game/achievements';
import { ITEM_INFO } from '../game/rewards';

interface Props {
  isDark: boolean;
  colors: { text: string; muted: string; accent: string; success: string; card: string; panel: string };
  stats: Stats;
  levels: number;
  unlocked: string[];
  onClose: () => void;
}

const GROUP_COLORS: Record<AchGroup, { m: string; d: string }> = {
  garden: { m: '#8fae7a', d: '#4e7a58' },
  bonus: { m: '#e8b858', d: '#a8751f' },
  goal: { m: '#8fc0d6', d: '#3f7592' },
  calm: { m: '#b9a0d6', d: '#6f548f' },
  cozy: { m: '#efa3b0', d: '#b05a6c' },
};

const LEAF = 'M0 0 Q5 -7 13 0 Q5 7 0 0 Z';

function Glyph({ kind, m, d }: { kind: string; m: string; d: string }) {
  switch (kind) {
    case 'sprout':
      return (
        <g>
          <path d="M20 30 V19" stroke={d} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M20 21 Q11 20 10 12 Q19 12 20 21 Z" fill={m} />
          <path d="M20 18 Q29 17 30 9 Q21 9 20 18 Z" fill={d} opacity="0.7" />
        </g>
      );
    case 'leaves':
      return (
        <g>
          {[-125, -90, -55].map((a) => (
            <path key={a} d={LEAF} fill={a === -90 ? d : m} transform={`translate(20 29) rotate(${a}) scale(1.35)`} />
          ))}
        </g>
      );
    case 'house':
      return (
        <g>
          <path d="M9 21 L20 11 L31 21 Z" fill={d} />
          <path d="M12 21 H28 V30 H12 Z" fill={m} />
          <rect x="17.5" y="23" width="5" height="7" rx="1" fill={d} />
        </g>
      );
    case 'pond':
      return (
        <g>
          <ellipse cx="20" cy="27" rx="12" ry="5" fill={m} />
          {[-30, 0, 30].map((a) => (
            <ellipse key={a} cx="20" cy="20" rx="2.6" ry="6" fill={d} opacity={a === 0 ? 1 : 0.7} transform={`rotate(${a} 20 26)`} />
          ))}
        </g>
      );
    case 'glass':
      return (
        <g>
          <path d="M10 30 V20 Q20 7 30 20 V30 Z" fill={m} opacity="0.55" stroke={d} strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 11 V30 M10 23 H30" stroke={d} strokeWidth="1.6" />
        </g>
      );
    case 'sunset':
      return (
        <g>
          <path d="M12 27 A8 8 0 0 1 28 27 Z" fill={m} />
          <path d="M8 27 H32" stroke={d} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M20 12 V15 M10 16 L12 18 M30 16 L28 18" stroke={d} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'bigflower':
      return (
        <g>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="20" cy="13.5" rx="4.2" ry="6.5" fill={m} transform={`rotate(${a} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="4.6" fill={d} />
        </g>
      );
    case 'stripe':
      return (
        <g>
          <rect x="9" y="9" width="22" height="22" rx="6" fill={m} opacity="0.6" />
          <path d="M12 20 H28 M24 16 L28 20 L24 24 M16 16 L12 20 L16 24" stroke={d} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );
    case 'bomb':
      return (
        <g>
          <circle cx="19" cy="23" r="9" fill={m} />
          <path d="M24 15 Q27 11 31 12" stroke={d} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M32 7 L33 10 L36 11 L33 12 L32 15 L31 12 L28 11 L31 10 Z" fill={d} />
          <circle cx="16" cy="20" r="2.2" fill="#fff" opacity="0.5" />
        </g>
      );
    case 'rainbow':
      return (
        <g fill="none" strokeWidth="3" strokeLinecap="round">
          <path d="M8 29 A12 12 0 0 1 32 29" stroke="#e9929b" />
          <path d="M12 29 A8 8 0 0 1 28 29" stroke="#f0c04d" />
          <path d="M16 29 A4 4 0 0 1 24 29" stroke="#8fae7a" />
        </g>
      );
    case 'wonder':
      return (
        <g>
          <g fill="none" strokeWidth="2.6" strokeLinecap="round">
            <path d="M8 30 A11 11 0 0 1 30 30" stroke="#e9929b" />
            <path d="M12 30 A7 7 0 0 1 26 30" stroke="#f0c04d" />
          </g>
          <path d="M30 6 L31.4 10.6 L36 12 L31.4 13.4 L30 18 L28.6 13.4 L24 12 L28.6 10.6 Z" fill={d} />
        </g>
      );
    case 'cross':
      return <path d="M20 9 V31 M9 20 H31" stroke={d} strokeWidth="5" strokeLinecap="round" />;
    case 'flower':
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="20" cy="13.5" rx="4.6" ry="6.6" fill={m} transform={`rotate(${a} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="4" fill={d} />
        </g>
      );
    case 'snow':
      return (
        <g stroke={d} strokeWidth="2.2" strokeLinecap="round">
          {[0, 60, 120].map((a) => (
            <path key={a} d="M20 8 V32 M16.5 11.5 L20 15 L23.5 11.5" transform={`rotate(${a} 20 20)`} fill="none" />
          ))}
        </g>
      );
    case 'basket':
      return (
        <g>
          <path d="M13 20 Q20 6 27 20" stroke={d} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M9 20 H31 L27.5 31 H12.5 Z" fill={m} />
          <path d="M15 20 L16 31 M20 20 V31 M25 20 L24 31" stroke={d} strokeWidth="1.4" opacity="0.7" />
        </g>
      );
    case 'leaf':
      return (
        <g>
          <path d="M10 30 Q9 12 30 10 Q31 29 10 30 Z" fill={m} />
          <path d="M11 29 Q18 20 27 13" stroke={d} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'feather':
      return (
        <g>
          <path d="M11 30 Q12 13 30 10 Q30 26 11 30 Z" fill={m} />
          <path d="M11 30 L25 15" stroke={d} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'cascade':
      return (
        <g fill={m}>
          <circle cx="12" cy="12" r="4" opacity="0.5" />
          <circle cx="20" cy="20" r="5" opacity="0.75" />
          <circle cx="28" cy="28" r="6" fill={d} />
        </g>
      );
    case 'gift':
      return (
        <g>
          <rect x="10" y="18" width="20" height="13" rx="2" fill={m} />
          <rect x="8" y="14" width="24" height="6" rx="2" fill={d} />
          <path d="M20 14 V31" stroke="#fff" strokeWidth="2.2" opacity="0.8" />
          <path d="M20 14 Q13 6 13 11 Q13 14 20 14 Q27 14 27 11 Q27 6 20 14 Z" fill={d} />
        </g>
      );
    case 'week':
      return (
        <g>
          <rect x="8" y="11" width="24" height="20" rx="4" fill={m} opacity="0.6" />
          <rect x="8" y="11" width="24" height="6" rx="3" fill={d} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <circle key={i} cx={12 + (i % 4) * 5.3} cy={i < 4 ? 22 : 27} r="1.7" fill={d} />
          ))}
        </g>
      );
    case 'moon':
      return <path d="M25 9 A12 12 0 1 0 31 27 A9.5 9.5 0 1 1 25 9 Z" fill={m} />;
    case 'heart':
      return <path d="M20 31 C7 22 11 10 20 17 C29 10 33 22 20 31 Z" fill={m} />;
    default:
      return <circle cx="20" cy="20" r="8" fill={m} />;
  }
}

function Badge({ glyph, group, locked }: { glyph: string; group: AchGroup; locked: boolean }) {
  const c = GROUP_COLORS[group];
  return (
    <svg
      viewBox="0 0 40 40"
      width="54"
      height="54"
      aria-hidden="true"
      style={{ filter: locked ? 'grayscale(1)' : 'none', opacity: locked ? 0.45 : 1 }}
    >
      <circle cx="20" cy="20" r="18.5" fill={c.m} opacity="0.22" />
      <circle cx="20" cy="20" r="18.5" fill="none" stroke={c.m} strokeWidth="1.8" />
      <Glyph kind={glyph} m={c.m} d={c.d} />
    </svg>
  );
}

export const AchievementsScreen: React.FC<Props> = ({ isDark, colors, stats, levels, unlocked, onClose }) => {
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
        @keyframes achPop {
          0% { opacity: 0; transform: translateY(18px) scale(0.94); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) { .ach-card { animation: none !important; } }
      `}</style>

      <div
        className="ach-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '440px',
          maxHeight: '94dvh',
          overflowY: 'auto',
          padding: '18px 16px',
          borderRadius: '26px',
          backgroundColor: colors.card,
          color: colors.text,
          boxShadow: isDark ? '0 16px 48px rgba(0,0,0,0.55)' : '0 16px 48px rgba(62,56,50,0.25)',
          border: isDark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(62,56,50,0.07)',
          animation: 'achPop 0.4s ease-out both',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '14px' }}>
          <div style={{ fontSize: '22px', fontWeight: 700 }}>Мои значки 🏅</div>
          <div style={{ fontSize: '14px', color: colors.muted, marginTop: '2px' }}>
            Получено {unlocked.length} из {ACHIEVEMENTS.length}. Значки нельзя потерять или пропустить.
          </div>
        </div>

        {GROUP_ORDER.map((group) => (
          <div key={group} style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, color: colors.accent, margin: '4px 2px 8px' }}>
              {GROUP_NAMES[group]}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {ACHIEVEMENTS.filter((a) => a.group === group).map((a) => {
                const done = unlocked.includes(a.id);
                const v = Math.min(a.goal, a.value(stats, levels));
                const rewardIcon = a.reward ? ITEM_INFO[a.reward].icon : '';
                return (
                  <div
                    key={a.id}
                    style={{
                      padding: '10px 8px',
                      borderRadius: '16px',
                      backgroundColor: colors.panel,
                      textAlign: 'center',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '3px',
                    }}
                  >
                    <Badge glyph={a.glyph} group={a.group} locked={!done} />
                    <div style={{ fontSize: '14px', fontWeight: 700, opacity: done ? 1 : 0.75 }}>{a.name}</div>
                    <div style={{ fontSize: '13px', color: colors.muted, lineHeight: 1.3 }}>{a.desc}</div>
                    {done ? (
                      <div style={{ fontSize: '13px', fontWeight: 700, color: colors.success }}>
                        ✓ получено{rewardIcon ? ` · ${rewardIcon}` : ''}
                      </div>
                    ) : (
                      <>
                        {a.goal > 1 && (
                          <div style={{ width: '80%', height: '6px', borderRadius: '999px', backgroundColor: isDark ? '#38342F' : '#F3EBDD', overflow: 'hidden' }}>
                            <div style={{ width: `${(v / a.goal) * 100}%`, height: '100%', backgroundColor: colors.success }} />
                          </div>
                        )}
                        <div style={{ fontSize: '13px', color: colors.muted }}>
                          {a.goal > 1 ? `${v} из ${a.goal}` : 'ещё впереди'}
                          {rewardIcon ? ` · награда ${rewardIcon}` : ''}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div style={{ textAlign: 'center' }}>
          <button
            onClick={onClose}
            style={{
              padding: '13px 28px',
              borderRadius: '16px',
              border: 'none',
              backgroundColor: colors.success,
              color: '#FFFFFF',
              fontSize: '17px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
