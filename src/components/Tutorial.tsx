import React, { useState } from 'react';
import { SpecialType, TileKind } from '../game/types';
import { TileIcon } from './TileIcon';

interface Props {
  isDark: boolean;
  colors: { text: string; muted: string; accent: string; success: string; card: string; panel: string };
  onClose: () => void;
}

function Cell({
  kind,
  special = 'none',
  drop = false,
  isDark,
}: {
  kind: TileKind;
  special?: SpecialType;
  drop?: boolean;
  isDark: boolean;
}) {
  return (
    <div
      style={{
        width: '58px',
        height: '58px',
        borderRadius: '15px',
        backgroundColor: isDark ? '#38342F' : '#FAF6EE',
        border: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(255,255,255,0.85)',
        boxShadow: isDark ? '0 3px 6px rgba(0,0,0,0.32)' : '0 3px 6px rgba(62,56,50,0.09)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <TileIcon kind={kind} special={special} isDark={isDark} isDropItem={drop} />
    </div>
  );
}

export const Tutorial: React.FC<Props> = ({ isDark, colors, onClose }) => {
  const [index, setIndex] = useState(0);
  const total = 4;
  const last = index === total - 1;

  const row = (children: React.ReactNode) => (
    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', margin: '4px 0 10px', flexWrap: 'wrap' }}>
      {children}
    </div>
  );

  const caption = (text: string) => (
    <div style={{ fontSize: '14px', color: colors.muted, textAlign: 'center', marginBottom: '8px' }}>{text}</div>
  );

  let title = '';
  let body: React.ReactNode = null;

  if (index === 0) {
    title = 'Меняйте фишки местами';
    body = (
      <>
        {row(
          <>
            <Cell kind="flower" isDark={isDark} />
            <Cell kind="leaf" isDark={isDark} />
            <Cell kind="flower" isDark={isDark} />
            <Cell kind="flower" isDark={isDark} />
          </>
        )}
        {caption('Поменяйте листик и соседний цветок, и три цветка встанут рядом')}
        <p style={{ margin: 0, lineHeight: 1.5 }}>
          Коснитесь фишки, потом соседней, или просто проведите пальцем в нужную сторону. Три и больше одинаковых в ряд исчезают, а сверху падают новые. Торопиться не нужно.
        </p>
      </>
    );
  } else if (index === 1) {
    title = 'Цели уровня';
    body = (
      <>
        {row(
          <>
            <Cell kind="flower" isDark={isDark} />
            <Cell kind="flower" drop isDark={isDark} />
          </>
        )}
        {caption('Собрать цветочки и спустить корзинку вниз')}
        <p style={{ margin: 0, lineHeight: 1.5 }}>
          Вверху показано, что нужно сделать: собрать нужные фишки, растопить лёд ❄️ (он тает, когда убирают фишку на его клетке) или опустить корзинку 🧺 до самого низа. Ходов хватает с запасом, а если нет, можно бесплатно взять ещё 5.
        </p>
      </>
    );
  } else if (index === 2) {
    title = 'Бонусы';
    body = (
      <>
        {row(
          <>
            <Cell kind="flower" special="row" isDark={isDark} />
            <Cell kind="berry" special="bomb" isDark={isDark} />
            <Cell kind="leaf" special="rainbow" isDark={isDark} />
          </>
        )}
        {caption('полоса · бомба · радужный цветок')}
        <p style={{ margin: 0, lineHeight: 1.5 }}>
          Четыре в ряд дают полосу, которая убирает целый ряд или столбец. Буква L или T даёт бомбу, пять в ряд, Радужный цветок. Бонус срабатывает, когда входит в совпадение: сложите его в ряд с двумя такими же фишками. Если поменять местами два бонуса, действие будет ещё сильнее. Радужный цветок можно поменять с любой фишкой.
        </p>
      </>
    );
  } else {
    title = 'Помощники, подарки и сад';
    body = (
      <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.6, textAlign: 'left' }}>
        <li>⏳ даёт 3 хода, 🔀 перемешивает поле, 🌈 ставит Радужный цветок.</li>
        <li>⬅️ «Вернуть» отменяет последний ход, без штрафа.</li>
        <li>🎁 каждый день можно забрать подарок. Пропуски ничего не сбрасывают.</li>
        <li>🌱 с каждым пройденным уровнём сад становится красивее.</li>
        <li>🏅 значки даются за успехи, их нельзя потерять.</li>
        <li>Если задуматься, через несколько секунд две фишки сами мягко засветятся.</li>
      </ul>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px',
        backgroundColor: isDark ? 'rgba(20,18,16,0.8)' : 'rgba(62,56,50,0.5)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
    >
      <style>{`
        @keyframes tutIn {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) { .tut-card { animation: none !important; } }
      `}</style>

      <div
        key={index}
        className="tut-card"
        style={{
          width: '100%',
          maxWidth: '400px',
          maxHeight: '94dvh',
          overflowY: 'auto',
          padding: '22px 20px 18px',
          borderRadius: '26px',
          backgroundColor: colors.card,
          color: colors.text,
          fontSize: '16px',
          boxShadow: isDark ? '0 16px 48px rgba(0,0,0,0.55)' : '0 16px 48px rgba(62,56,50,0.25)',
          border: isDark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(62,56,50,0.07)',
          animation: 'tutIn 0.35s ease-out both',
        }}
      >
        <div style={{ fontSize: '22px', fontWeight: 700, textAlign: 'center', marginBottom: '12px' }}>{title}</div>
        {body}

        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', margin: '16px 0 12px' }}>
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              style={{
                width: i === index ? '22px' : '8px',
                height: '8px',
                borderRadius: '999px',
                backgroundColor: i === index ? colors.success : colors.panel,
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {index > 0 && (
            <button
              onClick={() => setIndex(index - 1)}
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
              Назад
            </button>
          )}
          <button
            onClick={() => (last ? onClose() : setIndex(index + 1))}
            style={{
              padding: '12px 26px',
              borderRadius: '16px',
              border: 'none',
              backgroundColor: colors.success,
              color: '#FFFFFF',
              fontSize: '17px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {last ? 'Начать игру' : 'Дальше'}
          </button>
        </div>
        {!last && (
          <div style={{ textAlign: 'center', marginTop: '10px' }}>
            <button
              onClick={onClose}
              style={{
                border: 'none',
                background: 'none',
                color: colors.muted,
                fontSize: '14px',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Пропустить
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
