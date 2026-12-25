import React from 'react';
import { Prop, SceneDef } from '../game/gardenDefs';

function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => {
    const x = (pa >> shift) & 255;
    const y = (pb >> shift) & 255;
    return Math.round(x + (y - x) * t);
  };
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

const dots = (pts: number[][], r: number, fill: string) =>
  pts.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} fill={fill} />);

const LEAVES: [number, number, string][] = [
  [-10, -3, '#c9763d'],
  [0, -5, '#e0a63d'],
  [9, -3, '#b8603a'],
  [-3, -1, '#e0a63d'],
];

const BULBS = ['#f3c27a', '#e9929b', '#8fb8e0'];

function drawProp(name: string, c?: string): React.ReactNode {
  switch (name) {
    case 'tuft':
      return <path d="M0 0 q-3 -10 -6 -13 M0 0 q1 -11 4 -14 M0 0 q6 -8 9 -10" stroke={c ?? '#5f8f5a'} strokeWidth="2" strokeLinecap="round" fill="none" />;
    case 'weed':
      return <path d="M0 0 q-4 -14 -10 -20 M0 0 q2 -16 8 -22 M0 0 l0 -18" stroke="#7a6a4a" strokeWidth="2.5" strokeLinecap="round" fill="none" />;
    case 'rock':
      return (
        <g>
          <ellipse cy="-5" rx="14" ry="8" fill={c ?? '#9a9288'} />
          <ellipse cx="-4" cy="-8" rx="7" ry="3" fill="#fff" opacity="0.2" />
        </g>
      );
    case 'tree':
      return (
        <g>
          <rect x="-3" y="-30" width="6" height="30" fill="#8a6a4a" />
          <circle cy="-42" r="22" fill={c ?? '#6f9a65'} />
          <circle cx="-12" cy="-34" r="13" fill={c ?? '#7aa56f'} />
          <circle cx="13" cy="-35" r="13" fill={c ?? '#7aa56f'} />
          <circle cx="-5" cy="-50" r="9" fill="#fff" opacity="0.14" />
        </g>
      );
    case 'apple':
      return (
        <g>
          {drawProp('tree', c)}
          {dots([[-10, -38], [8, -48], [14, -32], [-2, -30], [-16, -30]], 3.6, '#c9505b')}
        </g>
      );
    case 'pine':
      return (
        <g>
          <rect x="-3" y="-6" width="6" height="8" fill="#7d5f43" />
          <path d="M0 -58 L-18 -24 H-8 L-24 0 H24 L8 -24 H18 Z" fill={c ?? '#5f8f6a'} />
        </g>
      );
    case 'snowpine':
      return (
        <g>
          {drawProp('pine', c)}
          <path d="M0 -58 L-9 -40 H9 Z M-12 -26 L-17 -16 H17 L12 -26 Z" fill="#fff" opacity="0.9" />
        </g>
      );
    case 'bush':
      return (
        <g fill={c ?? '#6f9a65'}>
          <circle cx="-9" cy="-8" r="9" />
          <circle cx="8" cy="-9" r="10" />
          <circle cy="-15" r="10" />
        </g>
      );
    case 'berry':
      return (
        <g>
          {drawProp('bush', c)}
          {dots([[-8, -10], [6, -16], [11, -6], [-1, -20], [-14, -4]], 2.8, '#c9505b')}
        </g>
      );
    case 'rose':
      return (
        <g>
          {drawProp('bush', c)}
          {dots([[-8, -10], [6, -16], [11, -6], [-1, -20], [-14, -4]], 3, '#e9929b')}
        </g>
      );
    case 'flower':
      return (
        <g>
          <path d="M0 0 V-8" stroke="#5f8f5a" strokeWidth="2" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cy="-13" rx="3.8" ry="6" fill={c ?? '#e9929b'} transform={`rotate(${a} 0 -9)`} />
          ))}
          <circle cy="-9" r="3.2" fill="#f6d98b" />
        </g>
      );
    case 'tulip':
      return (
        <g>
          <path d="M0 0 V-14" stroke="#5f8f5a" strokeWidth="2" strokeLinecap="round" />
          <path d="M-6 -14 Q-8 -26 -3 -28 L0 -22 L3 -28 Q8 -26 6 -14 Q0 -9 -6 -14 Z" fill={c ?? '#e07a9a'} />
        </g>
      );
    case 'daisy':
      return (
        <g>
          <path d="M0 0 V-14" stroke="#5f8f5a" strokeWidth="2" strokeLinecap="round" />
          <g transform="translate(0 -18)">
            {Array.from({ length: 10 }, (_, i) => (
              <ellipse key={i} cy="-5" rx="2" ry="4.4" fill="#fbf6ea" transform={`rotate(${i * 36})`} />
            ))}
            <circle r="3" fill="#e8b94e" />
          </g>
        </g>
      );
    case 'sunflower':
      return (
        <g>
          <path d="M0 0 V-22" stroke="#5f8f5a" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M0 -7 Q-10 -9 -12 -18 Q-3 -16 0 -7 Z" fill="#6f9a65" />
          <g transform="translate(0 -27)">
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse key={i} cy="-7" rx="2.6" ry="5" fill="#f0c04d" transform={`rotate(${i * 30})`} />
            ))}
            <circle r="5.5" fill="#7a5636" />
          </g>
        </g>
      );
    case 'lavender':
      return (
        <g>
          {[-8, 0, 8].map((dx) => (
            <g key={dx}>
              <path d={`M${dx} 0 V-18`} stroke="#5f8f5a" strokeWidth="1.6" />
              {[-18, -14, -10].map((y) => (
                <ellipse key={y} cx={dx} cy={y - 2} rx="2.6" ry="3.6" fill={c ?? '#9b7fc4'} />
              ))}
            </g>
          ))}
        </g>
      );
    case 'lamp':
      return (
        <g>
          <rect x="-1.5" y="-34" width="3" height="34" fill="#6b5a47" />
          <circle cy="-37" r="12" fill="#F3D58A" opacity="0.28" />
          <rect x="-4" y="-43" width="8" height="10" rx="2" fill="#F3D58A" />
        </g>
      );
    case 'bench':
      return (
        <g>
          <rect x="-26" y="-14" width="52" height="5" rx="2" fill="#a98763" />
          <rect x="-26" y="-24" width="52" height="4" rx="2" fill="#a98763" />
          <rect x="-23" y="-9" width="4" height="9" fill="#8a6a4a" />
          <rect x="19" y="-9" width="4" height="9" fill="#8a6a4a" />
          <rect x="-24" y="-24" width="3" height="15" fill="#8a6a4a" />
        </g>
      );
    case 'fence':
      return (
        <g fill="#d9c9ac">
          <rect x="-48" y="-14" width="96" height="3" />
          <rect x="-48" y="-6" width="96" height="3" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${-46 + i * 13} 0 V-20 L${-43.5 + i * 13} -23 L${-41 + i * 13} -20 V0 Z`} />
          ))}
        </g>
      );
    case 'hut':
      return (
        <g>
          <rect x="-22" y="-26" width="44" height="26" fill="#eadfc8" />
          <path d="M-27 -26 L0 -48 L27 -26 Z" fill={c ?? '#b8704a'} />
          <rect x="-5" y="-16" width="10" height="16" rx="1" fill="#8a6a4a" />
          <rect x="9" y="-21" width="9" height="8" fill="#bfe0e6" stroke="#8a6a4a" strokeWidth="1" />
          <rect x="-18" y="-21" width="9" height="8" fill="#bfe0e6" stroke="#8a6a4a" strokeWidth="1" />
        </g>
      );
    case 'gazebo':
      return (
        <g>
          <rect x="-26" y="-32" width="3" height="32" fill="#cbbfae" />
          <rect x="23" y="-32" width="3" height="32" fill="#cbbfae" />
          <rect x="-8" y="-32" width="3" height="32" fill="#d9cfbf" />
          <rect x="5" y="-32" width="3" height="32" fill="#d9cfbf" />
          <path d="M-32 -32 L0 -56 L32 -32 Z" fill="#e9e1d2" />
          <rect x="-32" y="-34" width="64" height="3" fill="#cbbfae" />
        </g>
      );
    case 'lighthouse':
      return (
        <g>
          <path d="M-9 0 L-6 -50 H6 L9 0 Z" fill="#f4efe6" />
          <path d="M-8 -14 H8 L7.4 -22 H-7.6 Z M-6.6 -34 H6.6 L6 -42 H-6 Z" fill="#c95b4f" />
          <rect x="-8" y="-56" width="16" height="7" fill="#4a4a4a" />
          <path d="M-9 -56 L0 -66 L9 -56 Z" fill="#c95b4f" />
        </g>
      );
    case 'glow':
      return <circle cy="-52" r="20" fill="#F3D58A" opacity="0.35" />;
    case 'well':
      return (
        <g>
          <rect x="-14" y="-14" width="28" height="14" fill="#a39d90" />
          <ellipse cy="-14" rx="14" ry="4" fill="#6b6a66" />
          <rect x="-14" y="-34" width="3" height="22" fill="#7d5f43" />
          <rect x="11" y="-34" width="3" height="22" fill="#7d5f43" />
          <path d="M-18 -34 L0 -46 L18 -34 Z" fill="#b8704a" />
        </g>
      );
    case 'scarecrow':
      return (
        <g>
          <rect x="-1.5" y="-40" width="3" height="40" fill="#7d5f43" />
          <rect x="-18" y="-32" width="36" height="3" fill="#7d5f43" />
          <circle cy="-44" r="6" fill="#e8d3a0" />
          <path d="M-9 -46 H9 L5 -56 H-5 Z" fill="#8a6a4a" />
          <path d="M-18 -30 l-4 8 M18 -30 l4 8" stroke="#c9a24f" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'pumpkin':
      return (
        <g>
          <ellipse cy="-7" rx="10" ry="8" fill="#e0893d" />
          <ellipse cx="-4" cy="-7" rx="4" ry="8" fill="#c9742f" opacity="0.5" />
          <rect x="-1.5" y="-17" width="3" height="5" fill="#6f8a4a" />
        </g>
      );
    case 'snowman':
      return (
        <g>
          <circle cy="-9" r="11" fill="#fff" />
          <circle cy="-26" r="8" fill="#fff" />
          <circle cx="-3" cy="-28" r="1" fill="#2d2a26" />
          <circle cx="3" cy="-28" r="1" fill="#2d2a26" />
          <path d="M0 -26 L7 -25 L0 -24 Z" fill="#e0893d" />
          <path d="M-8 -32 H8 L5 -40 H-5 Z" fill="#5a4a3a" />
        </g>
      );
    case 'boat':
      return (
        <g>
          <path d="M-18 -6 H18 L12 4 H-12 Z" fill="#a85f48" />
          <rect x="-1" y="-30" width="2" height="24" fill="#7d5f43" />
          <path d="M1 -30 L16 -10 H1 Z" fill="#fbf6ea" />
        </g>
      );
    case 'dock':
      return (
        <g>
          <rect x="-40" y="-6" width="80" height="6" fill="#a98763" />
          {[-34, -12, 10, 32].map((x) => (
            <rect key={x} x={x} y="0" width="4" height="12" fill="#7d5f43" />
          ))}
        </g>
      );
    case 'palm':
      return (
        <g>
          <path d="M0 0 Q6 -24 2 -48" stroke="#8a6a4a" strokeWidth="5" fill="none" strokeLinecap="round" />
          {[-60, -25, 10, 45, 80].map((a) => (
            <path key={a} d="M2 -48 Q16 -58 30 -46 Q16 -50 2 -48 Z" fill="#5f9a65" transform={`rotate(${a} 2 -48)`} />
          ))}
        </g>
      );
    case 'bamboo':
      return (
        <g stroke="#7aa56f" strokeWidth="4" strokeLinecap="round">
          {[-8, 0, 8].map((dx, i) => (
            <path key={dx} d={`M${dx} 0 V${-40 - i * 8}`} />
          ))}
        </g>
      );
    case 'wave':
      return <path d="M-30 0 q10 -6 20 0 t20 0 t20 0" stroke="#fff" strokeWidth="1.6" fill="none" opacity="0.6" strokeLinecap="round" />;
    case 'bird':
      return <path d="M-6 0 q3 -5 6 0 q3 -5 6 0" stroke={c ?? '#5a4a3a'} strokeWidth="1.8" fill="none" strokeLinecap="round" />;
    case 'cloud':
      return (
        <g fill="#fff" opacity="0.85">
          <ellipse rx="16" ry="6" />
          <ellipse cx="-9" cy="-3" rx="8" ry="6" />
          <ellipse cx="7" cy="-5" rx="9" ry="7" />
        </g>
      );
    case 'star':
      return <path d="M0 -4.5 L1.1 -1.1 L4.5 0 L1.1 1.1 L0 4.5 L-1.1 1.1 L-4.5 0 L-1.1 -1.1 Z" fill="#fff7d6" />;
    case 'firefly':
      return (
        <g>
          <circle r="6" fill="#f7f0a0" opacity="0.3" />
          <circle r="2" fill="#f7f0a0" />
        </g>
      );
    case 'path':
      return <path d="M-30 0 Q-10 -30 -4 -60 L12 -60 Q10 -28 40 0 Z" fill="#d6c3a0" />;
    case 'bridge':
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M-30 0 Q0 -26 30 0" stroke="#9b7653" strokeWidth="7" />
          <path d="M-30 -4 Q0 -30 30 -4" stroke="#7a5a3c" strokeWidth="2" />
        </g>
      );
    case 'basket':
      return (
        <g>
          <path d="M-10 -10 H10 L7 0 H-7 Z" fill="#c48b4e" />
          <path d="M-8 -10 Q0 -24 8 -10" stroke="#9c6b3b" strokeWidth="2" fill="none" />
          <circle cx="-3" cy="-11" r="3" fill="#c9505b" />
          <circle cx="3" cy="-12" r="3" fill="#e0a15a" />
        </g>
      );
    case 'bed':
      return (
        <g>
          <ellipse cy="-3" rx="26" ry="7" fill="#7b5b3f" />
          {[-14, 0, 14].map((x) => (
            <path key={x} d={`M${x} -4 q-3 -6 -6 -7 M${x} -4 q3 -7 6 -8`} stroke="#6f9a65" strokeWidth="2" fill="none" strokeLinecap="round" />
          ))}
        </g>
      );
    case 'snow':
      return <ellipse cy="-4" rx="22" ry="6" fill="#fff" opacity="0.9" />;
    case 'leaves':
      return (
        <g>
          {LEAVES.map(([x, y, f]) => (
            <ellipse key={`${x}${y}`} cx={x} cy={y} rx="5" ry="2.6" fill={f} />
          ))}
        </g>
      );
    case 'rows':
      return (
        <g fill="#7b5b3f" opacity="0.55">
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${-100 + i * 8} ${-i * 12} H${100 - i * 8} v5 H${-100 + i * 8} Z`} />
          ))}
        </g>
      );
    case 'sand':
      return (
        <g stroke="#bfb497" strokeWidth="1.6" fill="none" opacity="0.85">
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M-110 ${-i * 14} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0`} />
          ))}
        </g>
      );
    case 'butterfly':
      return (
        <g transform="rotate(-12)">
          <ellipse cx="-5" cy="-3" rx="5" ry="4" fill={c ?? '#e8a0b8'} />
          <ellipse cx="5" cy="-3" rx="5" ry="4" fill={c ?? '#e8a0b8'} />
          <ellipse cx="-3.5" cy="3" rx="3.5" ry="3" fill="#fff" opacity="0.5" />
          <ellipse cx="3.5" cy="3" rx="3.5" ry="3" fill="#fff" opacity="0.5" />
          <ellipse rx="1" ry="5" fill="#5a4a3a" />
        </g>
      );
    case 'shell':
      return (
        <g>
          <ellipse cy="-3" rx="5" ry="4" fill="#f3c9c0" />
          <path d="M-3 -3 q3 -4 6 0" stroke="#d9a79d" strokeWidth="1" fill="none" />
        </g>
      );
    case 'lights':
      return (
        <g>
          <path d="M-70 0 Q0 18 70 0" stroke="#6b5a47" strokeWidth="1.2" fill="none" />
          {[-56, -28, 0, 28, 56].map((x, i) => {
            const t = (x + 70) / 140;
            return <circle key={x} cx={x} cy={36 * t * (1 - t) + 2} r="3" fill={BULBS[i % 3]} />;
          })}
        </g>
      );
    case 'flakes':
      return <g>{dots([[-40, -10], [-15, -40], [10, -5], [35, -35], [55, -15], [-60, -30], [0, -25]], 2, '#fff')}</g>;
    case 'pond':
      return (
        <g>
          <ellipse rx="30" ry="9" fill="#7fb2c9" />
          <ellipse cx="-6" cy="-1" rx="14" ry="3" fill="#fff" opacity="0.3" />
        </g>
      );
    default:
      return null;
  }
}

const WEEDS: Prop[] = [
  ['weed', 40, 165],
  ['weed', 95, 150],
  ['weed', 170, 176],
  ['weed', 240, 158],
  ['weed', 285, 175],
];

function place(p: Prop, key: string) {
  const [name, x, y, s = 1, c] = p;
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      {drawProp(name, c)}
    </g>
  );
}

export function renderScene(def: SceneDef, step: number, fresh: number): React.ReactNode {
  const t = Math.min(1, step / 4);
  const sky = mix(def.sky[0], def.sky[1], t);
  const water = def.water;
  return (
    <>
      <rect width="320" height="200" fill={sky} />
      {def.body === 'sun' && step >= 2 && <circle cx="262" cy="36" r="16" fill="#F3D58A" opacity="0.9" />}
      {def.body === 'moon' && step >= 2 && (
        <g>
          <circle cx="262" cy="36" r="14" fill="#f5f1dc" />
          <circle cx="268" cy="32" r="12" fill={sky} />
        </g>
      )}
      <path d="M0 108 Q50 82 120 98 T230 92 T320 100 V130 H0 Z" fill={mix(def.far[0], def.far[1], t)} />
      <path d="M0 112 Q100 96 180 110 T320 104 V200 H0 Z" fill={mix(def.ground[0], def.ground[1], t)} />
      <rect y="170" width="320" height="30" fill="#000" opacity="0.05" />
      {water && (
        <g>
          <rect y={water[0]} width="320" height={water[1]} fill={step >= 2 ? water[2] : '#85705a'} />
          {step >= 2 && (
            <path
              d={`M20 ${water[0] + 12} q10 -5 20 0 t20 0 M180 ${water[0] + water[1] - 14} q10 -5 20 0 t20 0`}
              stroke="#fff"
              strokeWidth="1.4"
              fill="none"
              opacity="0.5"
              strokeLinecap="round"
            />
          )}
        </g>
      )}
      {step < 1 && WEEDS.map((p, i) => place(p, `w${i}`))}
      {def.steps.map((list, i) =>
        step >= i + 1 ? (
          <g key={`s${i}`} className={fresh === i + 1 ? 'gv-new' : undefined}>
            {list.map((p, j) => place(p, `${i}-${j}`))}
          </g>
        ) : null
      )}
    </>
  );
}
