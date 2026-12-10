import React from 'react';
import type { SkillCode } from '../types';

const ICON_PATHS: Record<SkillCode, string> = {
  r: 'M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zm0 0v14',
  l: 'M4 17v-5a8 8 0 0116 0v5M4 14h3v6H4zM17 14h3v6h-3z',
  w: 'M4 6h12M4 11h8M4 16h5M13 19l1-4 5-5 3 3-5 5z',
  s: 'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3',
  g: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  v: 'M4 4h8v16l-4-2-4 2V4zM12 4h8v16l-4-2-4 2V4z',
};

const shade = (hex: string, factor: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return `#${[r, g, b].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('')}`;
};

export const SkillIcon: React.FC<{ k: SkillCode; color: string }> = ({ k, color }) => (
  <span
    className="ico"
    style={{ background: `linear-gradient(145deg, ${shade(color, 1.18)}, ${shade(color, 0.72)})` }}
  >
    <svg viewBox="0 0 24 24">
      <path d={ICON_PATHS[k]} />
    </svg>
  </span>
);

const FONT_STEPS = [14, 16, 18, 20];
const FONT_KEY = 'aptis_fontsize';

export const FontSizeControl: React.FC = () => {
  const [idx, setIdx] = React.useState(() => {
    const saved = Number(localStorage.getItem(FONT_KEY));
    const found = FONT_STEPS.indexOf(saved);
    return found >= 0 ? found : 1;
  });

  React.useEffect(() => {
    const px = FONT_STEPS[idx];
    document.documentElement.style.fontSize = `${px}px`;
    localStorage.setItem(FONT_KEY, String(px));
  }, [idx]);

  return (
    <div className="fontctl" role="group" aria-label="Chỉnh cỡ chữ">
      {FONT_STEPS.map((px, i) => (
        <button
          key={px}
          type="button"
          className={i === idx ? 'sel' : ''}
          aria-label={`Cỡ chữ ${['Nhỏ', 'Vừa', 'Lớn', 'Rất lớn'][i]}`}
          aria-pressed={i === idx}
          onClick={() => setIdx(i)}
        >
          A{i > 0 ? '+'.repeat(i) : ''}
        </button>
      ))}
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  message: string | null;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ message, danger, onConfirm, onCancel }) => {
  if (!message) return null;
  return (
    <div className="dlg-backdrop" role="dialog" aria-modal="true">
      <div className="card">
        <p>
          <b>{message}</b>
        </p>
        <br />
        <button type="button" className={`btn ${danger ? 'danger' : ''}`} onClick={onConfirm}>
          Đồng ý
        </button>
        <button type="button" className="btn ghost" onClick={onCancel}>
          Ở lại
        </button>
      </div>
    </div>
  );
};
