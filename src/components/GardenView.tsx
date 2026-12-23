import React from 'react';

interface Props {
  loc: number;
  step: number;
  fresh: number;
  isDark: boolean;
}

type G = (t: number, key: string, el: React.ReactNode) => React.ReactNode;

const pick = (arr: string[], s: number) => arr[Math.max(0, Math.min(arr.length - 1, s))];

function weeds(prefix: string, spots: number[][]) {
  return (
    <g stroke="#7a6a4a" strokeWidth="2.5" strokeLinecap="round" fill="none">
      {spots.map(([x, y], i) => (
        <path key={`${prefix}${i}`} d={`M${x} ${y} q-4 -14 -10 -20 M${x} ${y} q2 -16 8 -22 M${x} ${y} l0 -18`} />
      ))}
    </g>
  );
}

function yard(s: number, g: G) {
  return (
    <>
      <rect width="320" height="200" fill={pick(['#cdc5b8', '#d3ccbf', '#dde2da', '#d2e4ea', '#cfe6ee', '#d3e9f0', '#d9eef2'], s)} />
      {s >= 2 && <circle cx="265" cy="38" r="17" fill="#F3D58A" opacity="0.9" />}
      <path
        d="M0 118 Q90 102 170 116 T320 110 V200 H0 Z"
        fill={pick(['#9b866a', '#a08c70', '#8aac78', '#84a870', '#7fa56c', '#7aa267', '#76a063'], s)}
      />
      <rect y="170" width="320" height="30" fill="#000" opacity="0.05" />
      {s < 1 && (
        <>
          {weeds('w', [[40, 165], [95, 150], [170, 172], [240, 158], [285, 175]])}
          <ellipse cx="130" cy="178" rx="14" ry="6" fill="#8f8577" />
          <ellipse cx="215" cy="145" rx="10" ry="5" fill="#8f8577" />
        </>
      )}
      {g(
        2,
        'grass',
        <g stroke="#5f8f5a" strokeWidth="2" strokeLinecap="round" fill="none">
          {[30, 75, 120, 190, 230, 270, 300].map((x, i) => (
            <path key={i} d={`M${x} ${150 + (i % 3) * 14} q-3 -10 -6 -13 M${x} ${150 + (i % 3) * 14} q1 -11 4 -14`} />
          ))}
        </g>
      )}
      {g(
        4,
        'fence',
        <g fill="#d9c9ac">
          <rect x="10" y="119" width="300" height="3" />
          <rect x="10" y="132" width="300" height="3" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={14 + i * 36} y="112" width="6" height="30" rx="2" />
          ))}
        </g>
      )}
      {g(
        3,
        'tree',
        <g>
          <rect x="150" y="72" width="11" height="52" rx="4" fill="#8a6a4a" />
          <circle cx="155" cy="62" r="32" fill="#6f9a65" />
          <circle cx="138" cy="72" r="18" fill="#7aa56f" />
          <circle cx="172" cy="70" r="18" fill="#7aa56f" />
          <circle cx="145" cy="58" r="4" fill="#c96a5b" />
          <circle cx="166" cy="66" r="4" fill="#c96a5b" />
          <circle cx="156" cy="78" r="4" fill="#c96a5b" />
        </g>
      )}
      {g(
        5,
        'bed',
        <g>
          <ellipse cx="78" cy="170" rx="46" ry="11" fill="#7b5b3f" />
          <text x="48" y="170" fontSize="17" textAnchor="middle">🌸</text>
          <text x="78" y="166" fontSize="17" textAnchor="middle">🌷</text>
          <text x="108" y="170" fontSize="17" textAnchor="middle">🌼</text>
        </g>
      )}
      {g(
        6,
        'bench',
        <g>
          <rect x="200" y="158" width="56" height="6" rx="2" fill="#a98763" />
          <rect x="200" y="144" width="56" height="5" rx="2" fill="#a98763" />
          <rect x="204" y="164" width="5" height="16" fill="#8a6a4a" />
          <rect x="247" y="164" width="5" height="16" fill="#8a6a4a" />
          <rect x="202" y="144" width="4" height="20" fill="#8a6a4a" />
          <rect x="282" y="108" width="4" height="62" fill="#6b5a47" />
          <circle cx="284" cy="104" r="16" fill="#F3D58A" opacity="0.28" />
          <circle cx="284" cy="104" r="7" fill="#F3D58A" />
        </g>
      )}
    </>
  );
}

function pond(s: number, g: G) {
  const ground = pick(['#a39475', '#a39a78', '#9db17f', '#98ae7c', '#93ab78', '#8fa874', '#8aa570'], s);
  return (
    <>
      <rect width="320" height="200" fill={pick(['#cfc8bb', '#d5cfc2', '#dce3da', '#d0e4ea', '#cde6ee', '#d1e8f0', '#d8edf2'], s)} />
      {s >= 2 && <circle cx="50" cy="34" r="15" fill="#F3D58A" opacity="0.85" />}
      <path d="M0 112 Q100 94 180 108 T320 104 V200 H0 Z" fill={ground} />
      {s < 1 && weeds('pw', [[40, 165], [70, 130], [260, 170], [285, 132], [150, 188]])}
      <ellipse cx="160" cy="152" rx="88" ry="26" fill={s >= 2 ? '#7fb2c9' : '#85705a'} />
      <ellipse cx="160" cy="152" rx="88" ry="26" fill="none" stroke="#8c7a5f" strokeWidth="4" />
      {s < 2 && (
        <path d="M110 150 l18 6 l10 -8 M170 146 l12 10 l16 -6 M205 156 l12 -4" stroke="#6b5a47" strokeWidth="2" fill="none" />
      )}
      {s >= 2 && <ellipse cx="140" cy="146" rx="40" ry="7" fill="#a9d0e0" opacity="0.6" />}
      {g(
        1,
        'reeds',
        <g>
          {[72, 84, 236, 248].map((x, i) => (
            <g key={x}>
              <line x1={x} y1="152" x2={x + (i % 2 ? 3 : -3)} y2="112" stroke="#6f9560" strokeWidth="2.5" />
              <ellipse cx={x + (i % 2 ? 3 : -3)} cy="108" rx="3" ry="8" fill="#8a6a4a" />
            </g>
          ))}
        </g>
      )}
      {g(
        3,
        'lilies',
        <g>
          <ellipse cx="125" cy="156" rx="11" ry="4" fill="#6f9a65" />
          <ellipse cx="178" cy="162" rx="12" ry="4" fill="#6f9a65" />
          <ellipse cx="208" cy="148" rx="10" ry="3.5" fill="#6f9a65" />
          <text x="125" y="155" fontSize="13" textAnchor="middle">🪷</text>
          <text x="178" y="161" fontSize="13" textAnchor="middle">🪷</text>
        </g>
      )}
      {g(
        4,
        'bridge',
        <g fill="none" strokeLinecap="round">
          <path d="M98 152 Q160 104 222 152" stroke="#9b7653" strokeWidth="9" />
          <path d="M102 143 Q160 96 218 143" stroke="#7a5a3c" strokeWidth="2.5" />
          <line x1="112" y1="136" x2="112" y2="146" stroke="#7a5a3c" strokeWidth="2.5" />
          <line x1="208" y1="136" x2="208" y2="146" stroke="#7a5a3c" strokeWidth="2.5" />
        </g>
      )}
      {g(
        5,
        'willow',
        <g>
          <rect x="40" y="78" width="10" height="58" rx="4" fill="#7d5f43" />
          <ellipse cx="45" cy="74" rx="36" ry="18" fill="#86ad72" />
          <g stroke="#8fb878" strokeWidth="2.5" strokeLinecap="round" fill="none">
            {[14, 24, 34, 44, 54, 64, 74].map((x, i) => (
              <path key={x} d={`M${x} 78 q-4 ${22 + (i % 3) * 6} ${i % 2 ? 3 : -3} ${40 + (i % 3) * 5}`} />
            ))}
          </g>
        </g>
      )}
      {g(
        6,
        'ducks',
        <g>
          <text x="130" y="150" fontSize="16" textAnchor="middle">🦆</text>
          <text x="192" y="166" fontSize="16" textAnchor="middle">🦆</text>
        </g>
      )}
    </>
  );
}

function greenhouse(s: number, g: G) {
  const frame = s >= 1 ? '#6f8479' : '#8a8478';
  const dash = s >= 1 ? undefined : '14 10';
  return (
    <>
      <rect width="320" height="200" fill={pick(['#cdc5b8', '#d3ccbf', '#dde2da', '#d6e7e8', '#d0e6ec', '#d0e6ec', '#d3e9ee'], s)} />
      <rect y="165" width="320" height="35" fill={s >= 2 ? '#8fae7a' : '#9b866a'} />
      <rect x="52" y="62" width="216" height="108" fill={s >= 2 ? '#e8f1ec' : '#6b655c'} />
      <rect x="52" y="150" width="216" height="20" fill={s >= 2 ? '#cdbf9f' : '#7b7061'} />
      {s < 2 && (
        <g fill="#bfd3d6" opacity="0.6">
          <path d="M70 168 l10 -14 l8 14 z" />
          <path d="M190 168 l12 -10 l6 10 z" />
        </g>
      )}
      {g(
        3,
        'pots',
        <g>
          {[100, 160, 220].map((x) => (
            <g key={x}>
              <path d={`M${x - 14} 138 h28 l-4 24 h-20 z`} fill="#c07a55" />
              <path d={`M${x} 138 q-8 -10 -14 -12 M${x} 138 q8 -12 14 -14`} stroke="#5f8f5a" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}
      {g(
        4,
        'blooms',
        <g>
          <text x="100" y="126" fontSize="22" textAnchor="middle">🌷</text>
          <text x="160" y="122" fontSize="22" textAnchor="middle">🌻</text>
          <text x="220" y="126" fontSize="22" textAnchor="middle">🌸</text>
        </g>
      )}
      {g(
        2,
        'glass',
        <g>
          <rect x="52" y="62" width="216" height="108" fill="#bfe0e6" opacity="0.4" />
          {[88, 124, 160, 196, 232].map((x) => (
            <line key={x} x1={x} y1="62" x2={x} y2="170" stroke="#7b8b84" strokeWidth="1.5" />
          ))}
          <path d="M62 74 L100 74 L62 112 Z" fill="#fff" opacity="0.35" />
        </g>
      )}
      {g(
        5,
        'lamps',
        <g>
          {[110, 160, 210].map((x, i) => (
            <g key={x}>
              <line x1={x} y1="50" x2={x} y2={80 + (i === 1 ? -10 : 0)} stroke="#6f8479" strokeWidth="1.5" />
              <circle cx={x} cy={84 + (i === 1 ? -10 : 0)} r="14" fill="#F3D58A" opacity="0.25" />
              <circle cx={x} cy={84 + (i === 1 ? -10 : 0)} r="6" fill="#F3D58A" />
            </g>
          ))}
        </g>
      )}
      {g(
        6,
        'butterflies',
        <g>
          <text x="125" y="108" fontSize="16" textAnchor="middle">🦋</text>
          <text x="200" y="102" fontSize="16" textAnchor="middle">🦋</text>
        </g>
      )}
      <path d="M40 70 L160 22 L280 70" fill="none" stroke={frame} strokeWidth="5" strokeLinecap="round" strokeDasharray={dash} />
      <rect x="52" y="62" width="216" height="108" fill="none" stroke={frame} strokeWidth="4" strokeDasharray={dash} />
    </>
  );
}

function terrace(s: number, g: G) {
  return (
    <>
      <rect width="320" height="200" fill={pick(['#d8cbbf', '#dccbbd', '#e3cbb8', '#e8c9b0', '#ecc7a6', '#efc6a0', '#e7b894'], s)} />
      <circle cx="238" cy="100" r="22" fill="#f2c27a" opacity="0.9" />
      <rect y="100" width="320" height="36" fill="#b5c9d1" opacity="0.85" />
      <rect y="135" width="320" height="65" fill={s >= 1 ? '#cfc3b0' : '#8d8579'} />
      {s < 1 && (
        <>
          <path d="M40 160 l20 8 l-6 14 M200 150 l18 10 l14 -4" stroke="#6b6459" strokeWidth="2" fill="none" />
          {weeds('tw', [[90, 172], [250, 168], [160, 190]])}
        </>
      )}
      {g(
        1,
        'tiles',
        <g stroke="#b5a891" strokeWidth="1">
          {[150, 168, 186].map((y) => (
            <line key={y} x1="0" y1={y} x2="320" y2={y} />
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={i * 32} y1="135" x2={i * 32 - 20} y2="200" />
          ))}
        </g>
      )}
      {g(
        2,
        'rail',
        <g fill="#e9e1d2">
          <rect y="124" width="320" height="5" />
          <rect y="138" width="320" height="3" />
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={i} x={i * 30 + 8} y="124" width="5" height="18" />
          ))}
        </g>
      )}
      {g(
        3,
        'vines',
        <g>
          {[30, 100, 190, 280].map((x) => (
            <text key={x} x={x} y="132" fontSize="18" textAnchor="middle">🌿</text>
          ))}
          {[70, 150, 240].map((x) => (
            <text key={x} x={x} y="130" fontSize="14" textAnchor="middle">🌺</text>
          ))}
        </g>
      )}
      {g(
        4,
        'lanterns',
        <g>
          {[60, 160, 260].map((x) => (
            <g key={x}>
              <line x1={x} y1="92" x2={x} y2="106" stroke="#6b5a47" strokeWidth="1.5" />
              <circle cx={x} cy="112" r="15" fill="#F3D58A" opacity="0.25" />
              <circle cx={x} cy="112" r="6" fill="#F3D58A" />
            </g>
          ))}
        </g>
      )}
      {g(
        5,
        'table',
        <g>
          <rect x="58" y="170" width="16" height="20" rx="3" fill="#8a6a4a" />
          <rect x="146" y="170" width="16" height="20" rx="3" fill="#8a6a4a" />
          <rect x="107" y="172" width="6" height="18" fill="#8a6a4a" />
          <ellipse cx="110" cy="172" rx="32" ry="8" fill="#a98763" />
          <text x="110" y="171" fontSize="14" textAnchor="middle">☕</text>
        </g>
      )}
      {g(
        6,
        'stars',
        <g fill="#fff7d6" opacity="0.9">
          {[[40, 20], [90, 40], [150, 18], [200, 45], [280, 25], [300, 62], [120, 64]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="1.9" />
          ))}
        </g>
      )}
    </>
  );
}

export const GardenView: React.FC<Props> = ({ loc, step, fresh, isDark }) => {
  const g: G = (t, key, el) =>
    step >= t ? (
      <g key={key} className={fresh === t ? 'gv-new' : undefined}>
        {el}
      </g>
    ) : null;

  const scenes = [yard, pond, greenhouse, terrace];
  const scene = scenes[Math.max(0, Math.min(scenes.length - 1, loc))](step, g);

  return (
    <>
      <style>{`
        @keyframes gvPop {
          0% { opacity: 0; transform: translateY(10px) scale(0.85); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .gv-new {
          animation: gvPop 1s ease-out both;
          transform-box: fill-box;
          transform-origin: 50% 100%;
        }
        @media (prefers-reduced-motion: reduce) {
          .gv-new { animation: none !important; }
        }
      `}</style>
      <svg
        viewBox="0 0 320 200"
        role="img"
        aria-label="Сад"
        style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '18px' }}
      >
        {scene}
        <rect width="320" height="200" fill="#141a28" opacity={isDark ? 0.25 : 0} />
      </svg>
    </>
  );
};
