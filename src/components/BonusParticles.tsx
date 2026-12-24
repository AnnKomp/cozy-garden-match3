import React from 'react';
import { SpecialType } from '../game/types';

const GOLD = ['#E8B858', '#D49A3A', '#F3D58F'];
const RAINBOW = ['#C96A5B', '#D49A3A', '#5F8D6B', '#4E8C8A', '#5A7FA3', '#8B5E83'];

interface Particle {
  dx: number;
  dy: number;
  color: string;
  size: number;
  delay: number;
}

function buildParticles(special: SpecialType): Particle[] {
  const list: Particle[] = [];

  if (special === 'row' || special === 'col') {
    const horizontal = special === 'row';
    for (let i = 0; i < 8; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const step = Math.floor(i / 2);
      const dist = 26 + step * 14;
      const drift = (step % 2 === 0 ? 1 : -1) * 4;
      list.push({
        dx: horizontal ? dir * dist : drift,
        dy: horizontal ? drift : dir * dist,
        color: GOLD[i % GOLD.length],
        size: 6,
        delay: step * 15,
      });
    }
    return list;
  }

  const isRainbow = special === 'rainbow';
  const count = isRainbow ? 12 : 10;
  const colors = isRainbow ? RAINBOW : GOLD;
  const dist = isRainbow ? 50 : 44;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (isRainbow ? 0 : 0.3);
    list.push({
      dx: Math.round(Math.cos(angle) * dist),
      dy: Math.round(Math.sin(angle) * dist),
      color: colors[i % colors.length],
      size: isRainbow ? 7 : 6,
      delay: 0,
    });
  }
  return list;
}

interface Props {
  special: SpecialType;
}

export const BonusParticles: React.FC<Props> = ({ special }) => {
  if (special === 'none') return null;
  const particles = buildParticles(special);

  return (
    <>
      {particles.map((p, i) => (
        <span
          key={i}
          className="bonus-particle"
          aria-hidden="true"
          style={
            {
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              marginLeft: `${-p.size / 2}px`,
              marginTop: `${-p.size / 2}px`,
              backgroundColor: p.color,
              animationDelay: `${p.delay}ms`,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
};
