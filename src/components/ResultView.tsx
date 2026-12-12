import React, { useState } from 'react';
import { SKILL_NAMES } from '../data';
import { grade, LV, lvl, onlyG, rank, total } from '../scoring';
import type { HistoryEntry, RunState, SkillCode } from '../types';
import { QuestionBody } from './QuestionBody';

export const ResultView: React.FC<{
  run: RunState;
  hist: HistoryEntry[];
  onOpenHistory: (h: HistoryEntry) => void;
  onGoResults: () => void;
  onUpdateScore: (k: SkillCode, score: number) => void;
}> = ({ run, hist, onOpenHistory, onGoResults, onUpdateScore }) => {
  const [reviewIdx, setReviewIdx] = useState<number | null>(null);
  const [draftScore, setDraftScore] = useState<Partial<Record<SkillCode, string>>>({});

  const h = run.h!;
  const allItems = run.secs.flatMap((s) => s.items);
  const r = rank(h);
  const t = total(h);
  const prev = hist.filter((item) => item !== h && item.n === run.name);
  const gradable = allItems.filter((it) => grade(it) !== null);
  const wrongItems = gradable.filter((it) => {
    const g = grade(it)!;
    return g[0] < g[1];
  });

  return (
    <>
      <h1 style={{ fontSize: 21 }}>{run.name}</h1>
      <p className="m">{h.at || h.d}</p>

      <div className="hero row">
        {!onlyG(h) ? <span className="rank">{r || '?'}</span> : null}
        <span className="grow">
          <b>
            {onlyG(h)
              ? 'Ngữ pháp không xếp bậc'
              : r
                ? 'Xếp hạng CEFR (ước tính)'
                : 'Chờ đủ điểm để xếp hạng'}
          </b>
        </span>
        <span style={{ textAlign: 'right' }}>
          <b style={{ fontSize: 22 }}>{t.v ?? '–'}</b>
          <span>/{t.max}</span>
          {t.wait ? <div>tạm tính</div> : null}
        </span>
      </div>

      {!onlyG(h) ? (
        <div className="ladder">
          {LV.map((l) => (
            <span key={l} className={l === r ? 'sel' : ''}>
              {l}
            </span>
          ))}
        </div>
      ) : null}

      {(['g', 'r', 'l', 'w', 's'] as SkillCode[])
        .filter((k) => h.sc[k] != null || run.pend.includes(k))
        .map((k) => {
          const v = h.sc[k];
          const m = run.sum[k];
          return (
            <div className="card row" style={{ flexWrap: 'wrap' }} key={k}>
              <div className="grow">
                <b>{SKILL_NAMES[k]}</b>
                <div className="m">
                  {m ? `Đúng ${m[0]}/${m[1]}` : v == null ? 'Chờ nhập điểm AI' : 'AI chấm'}
                </div>
              </div>
              <div>
                <b style={{ fontSize: 22 }}>{v ?? '–'}</b>
                <span className="m">/50</span>
              </div>
              {k !== 'g' ? <span className="lv">{v == null ? 'Chờ' : lvl(k, v)}</span> : null}
              {v == null && (k === 'w' || k === 's') ? (
                <label className="row" style={{ width: '100%', marginTop: 8 }}>
                  <b className="grow m">Nhập điểm AI chấm (0–50)</b>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={50}
                    style={{ width: 80 }}
                    placeholder="0–50"
                    value={draftScore[k] ?? ''}
                    onChange={(e) => setDraftScore((p) => ({ ...p, [k]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="btn alt"
                    style={{ width: 'auto', padding: '0.5rem 0.9rem' }}
                    disabled={draftScore[k] === undefined || draftScore[k] === ''}
                    onClick={() => {
                      const n = Math.min(50, Math.max(0, Math.round(Number(draftScore[k]))));
                      onUpdateScore(k, n);
                    }}
                  >
                    Lưu
                  </button>
                </label>
              ) : null}
            </div>
          );
        })}

      {wrongItems.length ? (
        reviewIdx === null ? (
          <button type="button" className="btn alt" onClick={() => setReviewIdx(0)}>
            Xem lại {wrongItems.length} câu sai
          </button>
        ) : (
          <div className="card">
            <div className="row" style={{ marginBottom: 10 }}>
              <b className="grow">
                Câu sai {reviewIdx + 1}/{wrongItems.length}
              </b>
              <button type="button" aria-label="Đóng" onClick={() => setReviewIdx(null)}>
                ✕
              </button>
            </div>
            <QuestionBody
              it={wrongItems[reviewIdx]}
              rev={true}
              mock={false}
              playerKey={`rev_${reviewIdx}_${wrongItems[reviewIdx].d.id}`}
              onAnswer={() => {}}
            />
            <div className="seg" style={{ marginTop: 12 }}>
              <button
                type="button"
                disabled={reviewIdx === 0}
                onClick={() => setReviewIdx((i) => Math.max(0, (i || 0) - 1))}
              >
                ← Câu trước
              </button>
              <button
                type="button"
                disabled={reviewIdx === wrongItems.length - 1}
                onClick={() => setReviewIdx((i) => Math.min(wrongItems.length - 1, (i || 0) + 1))}
              >
                Câu tiếp →
              </button>
            </div>
          </div>
        )
      ) : gradable.length ? (
        <div className="card m">Không có câu sai nào trong phần đã chấm tự động 🎉</div>
      ) : null}

      {prev.length ? (
        <>
          <h2>Những lần trước</h2>
          {prev.map((item, idx) => {
            const pt = total(item);
            return (
              <button
                type="button"
                className="card"
                key={idx}
                onClick={() => onOpenHistory(item)}
              >
                <span className="grow">
                  {item.at || item.d}
                  <div className="m">
                    {Object.entries(item.sc)
                      .map(([k, v]) => `${SKILL_NAMES[k as SkillCode]} ${v}`)
                      .join(' · ')}
                  </div>
                </span>
                <span style={{ textAlign: 'right' }}>
                  <b style={{ fontSize: 22 }}>{pt.v ?? '–'}</b>
                  <span className="m">/{pt.max}</span>
                </span>
              </button>
            );
          })}
        </>
      ) : null}

      <br />
      <button type="button" className="btn" onClick={onGoResults}>
        Xem tất cả kết quả
      </button>
    </>
  );
};
