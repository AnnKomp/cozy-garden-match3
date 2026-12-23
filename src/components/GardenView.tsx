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

function flower(key: string, x: number, y: number, s: number, petal: string, center: string) {
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-5.5" rx="3.8" ry="6" fill={petal} transform={`rotate(${a})`} />
      ))}
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={`i${a}`} cx="0" cy="-6.5" rx="1.6" ry="3" fill="#fff" opacity="0.35" transform={`rotate(${a})`} />
      ))}
      <circle r="3.2" fill={center} />
      <circle cx="-0.8" cy="-0.8" r="1" fill="#fff" opacity="0.5" />
    </g>
  );
}

function tulip(key: string, x: number, y: number, s: number, color: string) {
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 V-17" stroke="#5f8f5a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M0 -3 Q-9 -6 -10 -17 Q-2 -13 0 -3 Z" fill="#6f9a65" />
      <path d="M0 -3 Q8 -6 9 -15 Q2 -12 0 -3 Z" fill="#7aa56f" />
      <path d="M-6 -17 Q-8 -29 -3 -31 L0 -25 L3 -31 Q8 -29 6 -17 Q0 -12 -6 -17 Z" fill={color} />
      <path d="M-2 -28 Q0 -22 -1 -16" stroke="#fff" strokeWidth="1.4" opacity="0.35" fill="none" strokeLinecap="round" />
    </g>
  );
}

function sunflower(key: string, x: number, y: number, s: number) {
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 V-20" stroke="#5f8f5a" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M0 -6 Q-10 -8 -12 -17 Q-3 -15 0 -6 Z" fill="#6f9a65" />
      <g transform="translate(0 -24)">
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cx="0" cy="-8" rx="2.8" ry="5.5" fill="#f0c04d" transform={`rotate(${i * 30})`} />
        ))}
        <circle r="6" fill="#7a5636" />
        <circle r="3.4" fill="#946a43" />
      </g>
    </g>
  );
}

function daisyOnStem(key: string, x: number, y: number, s: number) {
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 V-18" stroke="#5f8f5a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M0 -5 Q9 -7 10 -15 Q2 -13 0 -5 Z" fill="#6f9a65" />
      <g transform="translate(0 -22)">
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse key={i} cx="0" cy="-7" rx="2.4" ry="5.5" fill="#fbf6ea" transform={`rotate(${i * 36})`} />
        ))}
        <circle r="4" fill="#e8b94e" />
      </g>
    </g>
  );
}

function lily(key: string, x: number, y: number, s: number, petal: string) {
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="13" ry="4.4" fill="#6f9a65" />
      <ellipse cx="0" cy="-0.6" rx="10" ry="3" fill="#7fae74" />
      <path d="M0 0 L11 -2" stroke="#5f8f5a" strokeWidth="0.8" />
      <g transform="translate(0 -1)">
        {[-52, -26, 26, 52].map((a) => (
          <ellipse key={a} cx="0" cy="-4.5" rx="2.6" ry="5.6" fill={petal} opacity="0.9" transform={`rotate(${a})`} />
        ))}
        <ellipse cx="0" cy="-5.5" rx="2.8" ry="6.2" fill={petal} />
        <ellipse cx="0" cy="-6" rx="1.2" ry="3" fill="#fff" opacity="0.45" />
        <circle cx="0" cy="-1.6" r="1.6" fill="#f0c04d" />
      </g>
    </g>
  );
}

function duck(key: string, x: number, y: number, s: number, flip: boolean) {
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="0" cy="5" rx="15" ry="3.2" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.55" />
      <path d="M-11 -1 Q-15 -7 -12 -9 Q-9 -4 -6 -3 Z" fill="#a68f72" />
      <path d="M-11 -2 Q-10 5 0 5 Q10 5 11 -2 Q4 -4 -11 -2 Z" fill="#cdbd9f" />
      <path d="M-8 -2 Q0 2 8 -2" stroke="#a68f72" strokeWidth="1" fill="none" opacity="0.7" />
      <path d="M-7 0 Q-1 -6 6 -2 Q0 4 -7 0 Z" fill="#8f7b5e" />
      <path d="M6 -3 Q8 -6 9 -9" stroke="#3f7f6b" strokeWidth="4.4" strokeLinecap="round" fill="none" />
      <circle cx="9.5" cy="-10" r="4.3" fill="#3f7f6b" />
      <path d="M7.8 -6.2 L11.4 -6.6" stroke="#fbf6ea" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M13 -11 L18 -9.5 Q16.5 -8 13 -8.4 Z" fill="#e8a94e" />
      <circle cx="10.6" cy="-11.2" r="0.9" fill="#2d2a26" />
    </g>
  );
}

function butterfly(key: string, x: number, y: number, s: number, wing: string, wing2: string) {
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s}) rotate(-12)`}>
      <ellipse cx="-6" cy="-3" rx="6" ry="4.4" fill={wing} transform="rotate(-28 -6 -3)" />
      <ellipse cx="6" cy="-3" rx="6" ry="4.4" fill={wing} transform="rotate(28 6 -3)" />
      <ellipse cx="-4.6" cy="3.2" rx="4" ry="3.2" fill={wing2} transform="rotate(20 -4.6 3.2)" />
      <ellipse cx="4.6" cy="3.2" rx="4" ry="3.2" fill={wing2} transform="rotate(-20 4.6 3.2)" />
      <circle cx="-6.5" cy="-3.4" r="1.2" fill="#fff" opacity="0.55" />
      <circle cx="6.5" cy="-3.4" r="1.2" fill="#fff" opacity="0.55" />
      <ellipse cx="0" cy="0" rx="1" ry="5.4" fill="#5a4a3a" />
      <path d="M0 -5 Q-3 -9 -5 -9 M0 -5 Q3 -9 5 -9" stroke="#5a4a3a" strokeWidth="0.8" fill="none" strokeLinecap="round" />
    </g>
  );
}

function leaf(key: string, x: number, y: number, rot: number, s: number, color: string) {
  return (
    <path
      key={key}
      d="M0 0 Q5 -6.5 13 0 Q5 6.5 0 0 Z"
      fill={color}
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
    />
  );
}

function teaSet(x: number, y: number) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform="translate(-12 0)">
        <ellipse cx="0" cy="0" rx="8" ry="2" fill="#fbf6ea" stroke="#cbbfae" strokeWidth="0.8" />
        <path d="M-5.5 -6 H5.5 Q5.5 0 0 0 Q-5.5 0 -5.5 -6 Z" fill="#fbf6ea" stroke="#cbbfae" strokeWidth="0.8" />
        <path d="M5.2 -5 Q9.5 -5 8 -1.5 Q6.8 0 5 -0.6" stroke="#cbbfae" strokeWidth="1.2" fill="none" />
        <ellipse cx="0" cy="-6" rx="5.5" ry="1.2" fill="#a9743f" />
      </g>
      <g transform="translate(11 0)">
        <ellipse cx="0" cy="0" rx="9" ry="2" fill="#e9e1d2" />
        <path d="M-8 -3 Q-9 -12 0 -12 Q9 -12 8 -3 Q8 0 0 0 Q-8 0 -8 -3 Z" fill="#8fb3a8" />
        <path d="M-6 -8 Q0 -10 6 -8" stroke="#fff" strokeWidth="1" opacity="0.5" fill="none" />
        <path d="M-2 -12 Q0 -16 2 -12 Z" fill="#6f9a96" />
        <circle cx="0" cy="-16" r="1.6" fill="#6f9a96" />
        <path d="M7 -8 Q15 -11 12 -3 L8 -4" fill="#8fb3a8" />
        <path d="M-8 -8 Q-15 -9 -13 -2" stroke="#6f9a96" strokeWidth="1.6" fill="none" />
      </g>
      <path d="M-12 -10 q-3 -5 0 -9 q3 -4 0 -8" stroke="#fff" strokeWidth="1.4" opacity="0.55" fill="none" strokeLinecap="round" />
      <path d="M-8 -10 q3 -5 0 -9" stroke="#fff" strokeWidth="1.2" opacity="0.4" fill="none" strokeLinecap="round" />
    </g>
  );
}

function sparkle(key: string, x: number, y: number, s: number) {
  return (
    <path
      key={key}
      d="M0 -4.5 L1.1 -1.1 L4.5 0 L1.1 1.1 L0 4.5 L-1.1 1.1 L-4.5 0 L-1.1 -1.1 Z"
      fill="#fff7d6"
      transform={`translate(${x} ${y}) scale(${s})`}
    />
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
            <path key={i} d={`M${14 + i * 36} 142 V115 L${17 + i * 36} 111 L${20 + i * 36} 115 V142 Z`} />
          ))}
        </g>
      )}
      {g(
        3,
        'tree',
        <g>
          <path d="M149 124 Q151 100 150 78 H161 Q160 100 163 124 Z" fill="#8a6a4a" />
          <path d="M155 96 L146 86 M156 90 L166 80" stroke="#8a6a4a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="155" cy="62" r="32" fill="#6f9a65" />
          <circle cx="138" cy="72" r="18" fill="#7aa56f" />
          <circle cx="172" cy="70" r="18" fill="#7aa56f" />
          <circle cx="150" cy="50" r="14" fill="#86b07a" opacity="0.8" />
          {[[145, 58], [166, 66], [156, 78], [136, 70]].map(([ax, ay]) => (
            <g key={`${ax}${ay}`}>
              <circle cx={ax} cy={ay} r="4.2" fill="#c96a5b" />
              <circle cx={ax - 1.2} cy={ay - 1.2} r="1.2" fill="#fff" opacity="0.5" />
            </g>
          ))}
        </g>
      )}
      {g(
        5,
        'bed',
        <g>
          <ellipse cx="78" cy="170" rx="46" ry="11" fill="#7b5b3f" />
          <ellipse cx="78" cy="168" rx="42" ry="8" fill="#8d6a49" />
          {leaf('l1', 44, 168, -150, 0.9, '#6f9a65')}
          {leaf('l2', 112, 168, -30, 0.9, '#6f9a65')}
          {leaf('l3', 64, 172, -120, 0.8, '#7aa56f')}
          {leaf('l4', 94, 172, -60, 0.8, '#7aa56f')}
          {flower('b1', 50, 160, 1, '#e9929b', '#f6d98b')}
          {tulip('b2', 78, 172, 0.95, '#e6a15c')}
          {flower('b3', 106, 160, 0.95, '#f5ecd2', '#e6b84e')}
          {flower('b4', 66, 163, 0.75, '#b9a0d6', '#f6d98b')}
          {flower('b5', 92, 164, 0.75, '#f0b6c8', '#f6d98b')}
        </g>
      )}
      {g(
        6,
        'bench',
        <g>
          <rect x="200" y="158" width="56" height="6" rx="2" fill="#a98763" />
          <rect x="200" y="144" width="56" height="5" rx="2" fill="#a98763" />
          <rect x="200" y="151" width="56" height="3" rx="1.5" fill="#9b7a57" />
          <rect x="204" y="164" width="5" height="16" fill="#8a6a4a" />
          <rect x="247" y="164" width="5" height="16" fill="#8a6a4a" />
          <rect x="202" y="144" width="4" height="20" fill="#8a6a4a" />
          <rect x="282" y="108" width="4" height="62" fill="#6b5a47" />
          <path d="M277 104 L291 104 L289 94 L279 94 Z" fill="#6b5a47" />
          <circle cx="284" cy="102" r="16" fill="#F3D58A" opacity="0.28" />
          <rect x="279.5" y="96" width="9" height="10" rx="2" fill="#F3D58A" />
          {butterfly('yb', 232, 128, 0.9, '#e8a0b8', '#f3c7d4')}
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
      {s >= 2 && (
        <>
          <ellipse cx="140" cy="146" rx="40" ry="7" fill="#a9d0e0" opacity="0.6" />
          <path d="M100 160 q12 -3 24 0 M190 142 q10 -2 20 0" stroke="#fff" strokeWidth="1.2" opacity="0.5" fill="none" strokeLinecap="round" />
        </>
      )}
      {g(
        1,
        'reeds',
        <g>
          {[72, 84, 236, 248].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 152 Q${x + (i % 2 ? 6 : -6)} 130 ${x + (i % 2 ? 3 : -3)} 112`} stroke="#6f9560" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <ellipse cx={x + (i % 2 ? 3 : -3)} cy="108" rx="3" ry="8" fill="#8a6a4a" />
              {leaf(`r${x}`, x, 148, i % 2 ? -60 : -120, 1, '#6f9560')}
            </g>
          ))}
        </g>
      )}
      {g(
        3,
        'lilies',
        <g>
          {lily('p1', 125, 156, 1, '#f0b6c8')}
          {lily('p2', 178, 163, 1.1, '#fbf1f3')}
          {lily('p3', 208, 148, 0.9, '#f0b6c8')}
        </g>
      )}
      {g(
        4,
        'bridge',
        <g fill="none" strokeLinecap="round">
          <path d="M98 152 Q160 104 222 152" stroke="#9b7653" strokeWidth="9" />
          <path d="M98 152 Q160 104 222 152" stroke="#b08a63" strokeWidth="3" />
          <path d="M102 143 Q160 96 218 143" stroke="#7a5a3c" strokeWidth="2.5" />
          <line x1="112" y1="136" x2="112" y2="146" stroke="#7a5a3c" strokeWidth="2.5" />
          <line x1="136" y1="118" x2="136" y2="130" stroke="#7a5a3c" strokeWidth="2.5" />
          <line x1="184" y1="118" x2="184" y2="130" stroke="#7a5a3c" strokeWidth="2.5" />
          <line x1="208" y1="136" x2="208" y2="146" stroke="#7a5a3c" strokeWidth="2.5" />
        </g>
      )}
      {g(
        5,
        'willow',
        <g>
          <path d="M39 136 Q42 105 40 78 H51 Q49 105 53 136 Z" fill="#7d5f43" />
          <ellipse cx="45" cy="74" rx="36" ry="18" fill="#86ad72" />
          <ellipse cx="40" cy="68" rx="22" ry="10" fill="#93bb80" opacity="0.8" />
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
          {duck('d1', 132, 150, 1.05, false)}
          {duck('d2', 196, 168, 0.9, true)}
          {butterfly('pb', 250, 100, 0.9, '#8fb8e0', '#bcd6ee')}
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
              <rect x={x - 15} y="136" width="30" height="5" rx="2" fill="#d08c66" />
              <path d={`M${x} 136 q-8 -10 -14 -12 M${x} 136 q8 -12 14 -14`} stroke="#5f8f5a" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}
      {g(
        4,
        'blooms',
        <g>
          {tulip('gt', 100, 137, 1.15, '#e07a9a')}
          {sunflower('gs', 160, 137, 1.1)}
          {daisyOnStem('gd', 220, 137, 1.2)}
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
          <path d="M206 74 L232 74 L206 100 Z" fill="#fff" opacity="0.25" />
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
              <path d={`M${x - 5} ${86 + (i === 1 ? -10 : 0)} Q${x} ${70 + (i === 1 ? -10 : 0)} ${x + 5} ${86 + (i === 1 ? -10 : 0)} Z`} fill="#F3D58A" />
            </g>
          ))}
        </g>
      )}
      {g(
        6,
        'butterflies',
        <g>
          {butterfly('b1', 128, 106, 1.3, '#e8a0b8', '#f3c7d4')}
          {butterfly('b2', 204, 98, 1.15, '#8fb8e0', '#bcd6ee')}
          {butterfly('b3', 246, 128, 0.9, '#f0c070', '#f7dca6')}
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
      <path d="M214 108 H262 M222 114 H254 M228 120 H248" stroke="#f6d9a0" strokeWidth="1.6" opacity="0.7" strokeLinecap="round" />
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
            <path key={i} d={`M${i * 30 + 8} 142 V128 Q${i * 30 + 10.5} 124 ${i * 30 + 13} 128 V142 Z`} />
          ))}
        </g>
      )}
      {g(
        3,
        'vines',
        <g>
          <path
            d="M0 134 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0"
            stroke="#5f8f5a"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
          />
          {[14, 46, 70, 104, 134, 166, 198, 226, 260, 292].map((x, i) =>
            leaf(`v${x}`, x, 131 + (i % 2) * 5, i % 2 ? 50 : -50, 0.9, i % 3 ? '#6f9a65' : '#7fae74')
          )}
          {flower('vf1', 30, 128, 0.6, '#e9929b', '#f6d98b')}
          {flower('vf2', 120, 130, 0.6, '#b9a0d6', '#f6d98b')}
          {flower('vf3', 210, 128, 0.6, '#f0b6c8', '#f6d98b')}
          {flower('vf4', 282, 130, 0.6, '#e9929b', '#f6d98b')}
        </g>
      )}
      {g(
        4,
        'lanterns',
        <g>
          {[60, 160, 260].map((x) => (
            <g key={x}>
              <line x1={x} y1="92" x2={x} y2="104" stroke="#6b5a47" strokeWidth="1.5" />
              <circle cx={x} cy="112" r="15" fill="#F3D58A" opacity="0.25" />
              <path d={`M${x - 4} 104 H${x + 4} L${x + 6} 112 Q${x} 120 ${x - 6} 112 Z`} fill="#F3D58A" stroke="#c9a24f" strokeWidth="1" />
            </g>
          ))}
        </g>
      )}
      {g(
        5,
        'table',
        <g>
          <path d="M58 170 h16 v20 h-3 v-16 h-10 v16 h-3 z" fill="#8a6a4a" />
          <path d="M146 170 h16 v20 h-3 v-16 h-10 v16 h-3 z" fill="#8a6a4a" />
          <rect x="107" y="172" width="6" height="18" fill="#8a6a4a" />
          <ellipse cx="110" cy="172" rx="32" ry="8" fill="#a98763" />
          <ellipse cx="110" cy="171" rx="28" ry="6" fill="#b8966f" />
          {teaSet(110, 171)}
        </g>
      )}
      {g(
        6,
        'stars',
        <g opacity="0.9">
          {[[40, 20], [150, 18], [280, 25], [120, 64]].map(([x, y]) => sparkle(`s${x}${y}`, x, y, 1))}
          {[[90, 40], [200, 45], [300, 62], [60, 62]].map(([x, y]) => (
            <circle key={`c${x}${y}`} cx={x} cy={y} r="1.8" fill="#fff7d6" />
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
