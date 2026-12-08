import React, { useState } from 'react';
import { PART_META, SKILL_NAMES } from '../data';
import { aiText, fields, grade, LV, lvl, onlyG, rank, total } from '../scoring';
import type { HistoryEntry, RunState, SkillCode, WritingSpeakingTask } from '../types';
import { QuestionBody } from './QuestionBody';

export const ResultView: React.FC<{
  run: RunState;
  hist: HistoryEntry[];
  onSetStep: (step: 'ai' | '') => void;
  onUpdateAiScore: (k: SkillCode, val: number | undefined) => void;
  onOpenHistory: (h: HistoryEntry) => void;
  onGoResults: () => void;
}> = ({ run, hist, onSetStep, onUpdateAiScore, onOpenHistory, onGoResults }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [fallbackKey, setFallbackKey] = useState<string | null>(null);

  const h = run.h!;
  const allItems = run.secs.flatMap((s) => s.items);

  if (run.step === 'ai') {
    const handleCopy = (k: SkillCode) => {
      const text = aiText(run.secs, k);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(
          () => setCopiedKey(k),
          () => setFallbackKey(k)
        );
      } else {
        setFallbackKey(k);
      }
    };

    return (
      <>
        <h1 style={{ fontSize: 21 }}>
          Chấm {run.pend.map((k) => SKILL_NAMES[k]).join(' và ')}
        </h1>
        <p className="m" style={{ marginBottom: 12 }}>
          Nhập điểm AI trả về, sau đó xem điểm tổng hợp và xếp hạng.
        </p>
        {run.pend.map((k) => {
          const skillItems = allItems.filter((i) => PART_META[i.t].k === k);
          const promptText = aiText(run.secs, k);
          return (
            <div className="card" key={k}>
              <b>{SKILL_NAMES[k]}</b>
              <p className="m">
                {k === 'w' ? 'Đề và bài làm của bạn' : 'Đề nói'}. Chụp màn hình hoặc sao chép để
                gửi AI.
              </p>
              {skillItems.map((it, idx) => {
                const ws = it.d as WritingSpeakingTask;
                return (
                  <div key={idx}>
                    <h2>{PART_META[it.t].n}</h2>
                    {ws.frame && !ws.img.length ? (
                      <div className="frame">Khung hình đề viết</div>
                    ) : null}
                    {ws.img.map((src, ii) => (
                      <img key={ii} className="pic" src={`./data/${src}`} alt="Ảnh đề bài" />
                    ))}
                    {ws.x.map((line, li) => (
                      <p key={li}>{line}</p>
                    ))}
                    {k === 'w'
                      ? fields(it).map(([label], fi) => (
                          <div className="why" key={fi}>
                            <b>{label}</b>
                            <br />
                            {String(it.a[fi] || '(bỏ trống)')}
                          </div>
                        ))
                      : null}
                  </div>
                );
              })}
              <br />
              <button type="button" className="btn alt" onClick={() => handleCopy(k)}>
                {copiedKey === k
                  ? 'Đã sao chép ✓'
                  : fallbackKey === k
                    ? 'Hãy chọn và sao chép bên dưới'
                    : 'Sao chép gửi AI chấm'}
              </button>
              {fallbackKey === k ? (
                <textarea
                  readOnly
                  value={promptText}
                  style={{ marginTop: 8 }}
                  onFocus={(e) => e.currentTarget.select()}
                />
              ) : null}
              <label className="row" style={{ marginTop: 12 }}>
                <b className="grow">Nhập điểm {SKILL_NAMES[k]}</b>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={50}
                  style={{ width: 96 }}
                  placeholder="0–50"
                  value={h.sc[k] ?? ''}
                  onChange={(e) => {
                    if (e.target.value === '') {
                      onUpdateAiScore(k, undefined);
                      return;
                    }
                    const v = Math.min(50, Math.max(0, Math.round(Number(e.target.value))));
                    onUpdateAiScore(k, v);
                  }}
                />
              </label>
            </div>
          );
        })}
        <button
          type="button"
          className="btn"
          onClick={() => {
            onSetStep('');
            window.scrollTo(0, 0);
          }}
        >
          Tổng hợp điểm và xếp hạng
        </button>
      </>
    );
  }

  const r = rank(h);
  const t = total(h);
  const prev = hist.filter((item) => item !== h && item.n === run.name);
  const gradable = allItems.filter((it) => grade(it) !== null);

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
            <div className="card row" key={k}>
              <div className="grow">
                <b>{SKILL_NAMES[k]}</b>
                <div className="m">{m ? `Đúng ${m[0]}/${m[1]}` : 'AI chấm'}</div>
              </div>
              <div>
                <b style={{ fontSize: 22 }}>{v ?? '–'}</b>
                <span className="m">/50</span>
              </div>
              {k !== 'g' ? <span className="lv">{v == null ? 'Chờ' : lvl(k, v)}</span> : null}
            </div>
          );
        })}

      {run.pend.length ? (
        <button
          type="button"
          className="btn alt"
          onClick={() => {
            onSetStep('ai');
            window.scrollTo(0, 0);
          }}
        >
          Xem đề và sửa điểm AI
        </button>
      ) : null}

      {gradable.length ? (
        <>
          <h2>Xem lại và giải thích</h2>
          {gradable.map((it, idx) => {
            const g = grade(it)!;
            return (
              <details className="card" key={idx}>
                <summary style={{ cursor: 'pointer' }}>
                  <b>
                    {idx + 1}. {SKILL_NAMES[PART_META[it.t].k]}
                  </b>{' '}
                  <span className={`tag ${g[0] < g[1] ? 'h' : ''}`}>
                    {g[0]}/{g[1]}
                  </span>
                </summary>
                <div style={{ marginTop: 10 }}>
                  <QuestionBody
                    it={it}
                    rev={true}
                    mock={false}
                    playerKey={`rev_${idx}_${it.d.id}`}
                    onAnswer={() => {}}
                  />
                </div>
              </details>
            );
          })}
        </>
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
