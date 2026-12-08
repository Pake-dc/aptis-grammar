import React from 'react';
import type { SkillCode } from '../types';

const ICON_PATHS: Record<SkillCode, string> = {
  r: 'M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zm0 0v14',
  l: 'M4 17v-5a8 8 0 0116 0v5M4 14h3v6H4zM17 14h3v6h-3z',
  w: 'M4 6h12M4 11h8M4 16h5M13 19l1-4 5-5 3 3-5 5z',
  s: 'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3',
  g: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
};

export const SkillIcon: React.FC<{ k: SkillCode; color: string }> = ({ k, color }) => (
  <span className="ico" style={{ color, background: `${color}1f` }}>
    <svg viewBox="0 0 24 24">
      <path d={ICON_PATHS[k]} />
    </svg>
  </span>
);

export const ConfirmDialog: React.FC<{
  message: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ message, onConfirm, onCancel }) => {
  if (!message) return null;
  return (
    <div className="dlg-backdrop" role="dialog" aria-modal="true">
      <div className="card">
        <p>
          <b>{message}</b>
        </p>
        <br />
        <button type="button" className="btn" onClick={onConfirm}>
          Đồng ý
        </button>
        <br />
        <button type="button" className="btn alt" onClick={onCancel}>
          Ở lại
        </button>
      </div>
    </div>
  );
};
