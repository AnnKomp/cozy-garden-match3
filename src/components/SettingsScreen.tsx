import React, { useRef, useState } from 'react';
import { exportProgress, importProgress } from '../game/backup';
import { Settings } from '../game/settings';

interface Props {
  isDark: boolean;
  colors: { text: string; muted: string; accent: string; success: string; card: string; panel: string };
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onTutorial: () => void;
  onClose: () => void;
}

const SCALES: { value: number; label: string }[] = [
  { value: 1, label: 'Обычный' },
  { value: 1.15, label: 'Крупный' },
  { value: 1.3, label: 'Очень крупный' },
];

export const SettingsScreen: React.FC<Props> = ({ isDark, colors, settings, onChange, onTutorial, onClose }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  const section: React.CSSProperties = {
    padding: '12px',
    borderRadius: '16px',
    backgroundColor: colors.panel,
    marginBottom: '10px',
    textAlign: 'left',
  };
  const label: React.CSSProperties = { fontSize: '15px', fontWeight: 700, marginBottom: '8px' };
  const smallButton: React.CSSProperties = {
    padding: '11px 16px',
    borderRadius: '14px',
    border: 'none',
    backgroundColor: colors.card,
    color: colors.text,
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer',
  };

  const toggle = (on: boolean, onClick: () => void, text: string) => (
    <button
      role="switch"
      aria-checked={on}
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 12px',
        borderRadius: '14px',
        border: 'none',
        backgroundColor: colors.card,
        color: colors.text,
        fontSize: '15px',
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      <span>{text}</span>
      <span style={{ color: on ? colors.success : colors.muted, fontWeight: 700 }}>{on ? 'Вкл' : 'Выкл'}</span>
    </button>
  );

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      if (importProgress(text)) {
        setMessage('Прогресс загружен. Перезапускаем игру...');
        window.setTimeout(() => window.location.reload(), 900);
      } else {
        setMessage('Этот файл не похож на сохранение «Уютного сада».');
      }
    } catch {
      setMessage('Не удалось прочитать файл.');
    }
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
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '420px',
          maxHeight: '94dvh',
          overflowY: 'auto',
          padding: '18px 16px',
          borderRadius: '26px',
          backgroundColor: colors.card,
          color: colors.text,
          boxShadow: isDark ? '0 16px 48px rgba(0,0,0,0.55)' : '0 16px 48px rgba(62,56,50,0.25)',
          border: isDark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(62,56,50,0.07)',
        }}
      >
        <div style={{ fontSize: '22px', fontWeight: 700, textAlign: 'center', marginBottom: '14px' }}>Настройки ⚙️</div>

        <div style={section}>
          <div style={label}>Крупность текста</div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {SCALES.map((s) => {
              const active = settings.textScale === s.value;
              return (
                <button
                  key={s.value}
                  onClick={() => onChange({ textScale: s.value })}
                  style={{
                    ...smallButton,
                    flex: 1,
                    padding: '10px 6px',
                    border: active ? `2px solid ${colors.accent}` : '2px solid transparent',
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: '13px', color: colors.muted, marginTop: '6px' }}>
            Увеличивает шапку, цели и нижнюю панель. Поле остаётся на всю ширину экрана.
          </div>
        </div>

        <div style={section}>
          <div style={label}>Громкость звуков: {Math.round(settings.sfxVol * 100)}%</div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.sfxVol * 100)}
            onChange={(e) => onChange({ sfxVol: Number(e.target.value) / 100 })}
            style={{ width: '100%', accentColor: colors.success }}
            aria-label="Громкость звуков"
          />
          <div style={{ ...label, marginTop: '10px' }}>Громкость музыки: {Math.round(settings.musicVol * 100)}%</div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.musicVol * 100)}
            onChange={(e) => onChange({ musicVol: Number(e.target.value) / 100 })}
            style={{ width: '100%', accentColor: colors.success }}
            aria-label="Громкость музыки"
          />
        </div>

        <div style={{ ...section, display: 'grid', gap: '8px' }}>
          {toggle(settings.calm, () => onChange({ calm: !settings.calm }), 'Спокойный режим (без анимаций)')}
          {toggle(settings.hints, () => onChange({ hints: !settings.hints }), 'Мягкие подсказки хода')}
          {toggle(settings.noFail, () => onChange({ noFail: !settings.noFail }), 'Без проигрышей')}
          <div style={{ fontSize: '13px', color: colors.muted, lineHeight: 1.4 }}>
            Когда ходы заканчиваются, игра сама добавляет ещё 5, и можно спокойно доиграть уровень.
          </div>
          {toggle(settings.haptics, () => onChange({ haptics: !settings.haptics }), 'Лёгкая вибрация на бонусах')}
          <div style={{ fontSize: '13px', color: colors.muted, lineHeight: 1.4 }}>
            Работает не на всех телефонах: в браузере iPhone вибрации нет. В спокойном режиме она отключена.
          </div>
        </div>

        <div style={section}>
          <div style={label}>Резервная копия</div>
          <div style={{ fontSize: '13px', color: colors.muted, marginBottom: '8px', lineHeight: 1.4 }}>
            Весь прогресс хранится только на этом устройстве. Сохраните файл, чтобы перенести сад на новый телефон.
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button onClick={() => exportProgress()} style={{ ...smallButton, flex: 1 }}>
              Сохранить в файл
            </button>
            <button onClick={() => fileRef.current?.click()} style={{ ...smallButton, flex: 1 }}>
              Загрузить из файла
            </button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleFile} style={{ display: 'none' }} />
          {message && <div style={{ fontSize: '14px', color: colors.accent, marginTop: '8px', fontWeight: 600 }}>{message}</div>}
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '6px' }}>
          <button onClick={onTutorial} style={{ ...smallButton, backgroundColor: colors.panel }}>
            Показать обучение
          </button>
          <button
            onClick={onClose}
            style={{ ...smallButton, backgroundColor: colors.success, color: '#FFFFFF', padding: '12px 26px', fontSize: '17px' }}
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};
