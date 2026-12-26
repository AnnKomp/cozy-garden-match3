import React from 'react';
import { EXTRA_LOCATIONS } from '../game/gardenDefs';
import { GardenView } from './GardenView';
import { renderScene } from './gardenKit';

interface Props {
  loc: number;
  step: number;
  fresh: number;
  isDark: boolean;
}

const BASE_COUNT = 6;
const LABEL = '\u0421\u0430\u0434';

export const GardenViewPlus: React.FC<Props> = ({ loc, step, fresh, isDark }) => {
  const extra = EXTRA_LOCATIONS[loc - BASE_COUNT];
  if (!extra) return <GardenView loc={loc} step={step} fresh={fresh} isDark={isDark} />;

  return (
    <>
      <style>{`
        @keyframes gvPop2 {
          0% { opacity: 0; transform: translateY(10px) scale(0.85); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .gv-new {
          animation: gvPop2 1s ease-out both;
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
        aria-label={LABEL}
        style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '18px' }}
      >
        {renderScene(extra.scene, step, fresh)}
        <rect width="320" height="200" fill="#141a28" opacity={isDark ? 0.25 : 0} />
      </svg>
    </>
  );
};
