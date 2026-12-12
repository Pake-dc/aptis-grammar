import React, { useEffect, useState } from 'react';
import { audioCtrl, mmss } from '../audio';
import { PART_FILE, PART_META, SKILL_NAMES } from '../data';
import type { RunState } from '../types';
import { ConfirmDialog } from './Icons';
import { QuestionBody } from './QuestionBody';

export const Runner: React.FC<{
  run: RunState;
  onUpdate: (next: RunState) => void;
  onNextSection: () => void;
  onQuit: () => void;
}> = ({ run, onUpdate, onNextSection, onQuit }) => {
  const sec = run.secs[run.s];
  const it = sec.items[run.i];
  const last = run.i === sec.items.length - 1;

  // Đọc/Viết: âm thầm cộng thêm 2 phút vào deadline thật (run.end) để bù thời gian
  // chụp màn hình/gửi AI chấm, nhưng đồng hồ hiển thị vẫn trừ bớt đúng 2 phút đó
  // nên người dùng luôn thấy đúng thời lượng gốc như trước.
  const bufferSec = sec.k === 'r' || sec.k === 'w' ? 120 : 0;
  const calcRealLeft = () =>
    run.end
      ? Math.max(0, Math.ceil((run.end - Date.now()) / 1000))
      : Math.floor((Date.now() - run.t0) / 1000);
  const calcLeft = () => (run.end ? Math.max(0, calcRealLeft() - bufferSec) : calcRealLeft());

  const totalMin = run.mock ? run.secs.reduce((a, s) => a + (s.min || 0), 0) : 0;
  const totalEnd = run.tAll && totalMin ? run.tAll + totalMin * 60000 : 0;
  const calcTotalLeft = () =>
    totalEnd ? Math.max(0, Math.ceil((totalEnd - Date.now()) / 1000)) : 0;

  const [leftSec, setLeftSec] = useState<number>(calcLeft);
  const [totalLeftSec, setTotalLeftSec] = useState<number>(calcTotalLeft);
  const [confirmMsg, setConfirmMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'quit' | 'nextSec' | null>(null);
  // Xem lại câu đã làm trong phần hiện tại (chỉ xem, không sửa được) — khác với
  // "Câu trước" cũ, không còn chuyển hẳn vị trí làm bài (run.i) nữa.
  const [reviewIdx, setReviewIdx] = useState<number | null>(null);

  useEffect(() => {
    setLeftSec(calcLeft());
    setTotalLeftSec(calcTotalLeft());
    const id = window.setInterval(() => {
      setLeftSec(calcLeft());
      setTotalLeftSec(calcTotalLeft());
      if (run.end && calcRealLeft() <= 0) {
        window.clearInterval(id);
        audioCtrl.stop();
        onNextSection();
      }
    }, 500);
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        setLeftSec(calcLeft());
        setTotalLeftSec(calcTotalLeft());
        if (run.end && calcRealLeft() <= 0) {
          audioCtrl.stop();
          onNextSection();
        }
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [run.s, run.end, run.t0, run.tAll]);

  useEffect(() => {
    setReviewIdx(null);
  }, [run.s]);

  const updateItem = (patch: Partial<typeof it>) => {
    const nextSecs = run.secs.map((s, si) =>
      si !== run.s
        ? s
        : {
            ...s,
            items: s.items.map((item, ii) => (ii !== run.i ? item : { ...item, ...patch })),
          }
    );
    onUpdate({ ...run, secs: nextSecs });
  };

  const handleAnswer = (key: string, val: number | string | undefined) => {
    const nextA = { ...it.a, [key]: val };
    const shouldAutoCheck = it.t === 'l1' && !run.mock;
    updateItem({ a: nextA, checked: shouldAutoCheck ? true : it.checked });
  };

  const handlePlaceR2 = (origIdx: number) => {
    const placed = [...(it.placed || [])];
    if (placed.includes(origIdx) || placed.length >= 5) return;
    placed.push(origIdx);
    updateItem({ placed });
  };

  const handleRemoveR2 = (pos: number) => {
    const placed = [...(it.placed || [])];
    placed.splice(pos, 1);
    updateItem({ placed });
  };

  const handleNext = () => {
    audioCtrl.stop();
    if (!last) {
      onUpdate({ ...run, i: run.i + 1 });
      window.scrollTo(0, 0);
      return;
    }
    if (run.mock) {
      setConfirmAction('nextSec');
      setConfirmMsg(
        run.s < run.secs.length - 1
          ? 'Chuyển phần? Bạn sẽ không quay lại phần này.'
          : 'Nộp bài thi?'
      );
      return;
    }
    onNextSection();
  };

  const partKind = PART_META[it.t].k;
  const canCheck = !run.mock && !it.checked && it.t !== 'l1' && partKind !== 'w' && partKind !== 's';
  const isExamTask = PART_FILE[it.t] === undefined && (partKind === 'w' || partKind === 's');
  const hasScore = typeof it.a.score === 'number';
  const blockNext = isExamTask && !hasScore;

  return (
    <>
      <div className="top">
        <div className="row">
          <button
            type="button"
            aria-label="Thoát"
            style={{ fontSize: 22 }}
            onClick={() => {
              setConfirmAction('quit');
              setConfirmMsg('Thoát bài? Bài đang làm sẽ không được lưu.');
            }}
          >
            ✕
          </button>
          <div className="grow">
            <b>{SKILL_NAMES[partKind]}</b>
            <div className="m">
              {run.mock ? `Phần ${run.s + 1}/${run.secs.length} · ` : ''}
              {reviewIdx === null ? (
                <>
                  Mục {run.i + 1}/{sec.items.length}
                </>
              ) : (
                <>Xem lại câu {reviewIdx + 1}/{run.i}</>
              )}
            </div>
          </div>
          {run.mock ? (
            <span style={{ display: 'grid', gap: 4, justifyItems: 'end' }}>
              <span className={`timer ${run.end && leftSec < 60 ? 'low' : ''}`}>
                {mmss(leftSec)}
              </span>
              {totalEnd ? (
                <span className={`timer ${totalLeftSec < 60 ? 'low' : ''}`} style={{ fontSize: 12, padding: '0.3rem 0.6rem' }}>
                  Tổng {mmss(totalLeftSec)}
                </span>
              ) : null}
            </span>
          ) : null}
        </div>
        <div className="bar">
          <i style={{ width: `${((run.i + 1) / sec.items.length) * 100}%` }} />
        </div>
      </div>

      <p className="m" style={{ marginBottom: 8 }}>
        {PART_META[it.t].n}
      </p>

      {reviewIdx === null ? (
        <>
          <QuestionBody
            it={it}
            rev={Boolean(it.checked)}
            mock={run.mock}
            playerKey={`run_${run.s}_${run.i}_${it.d.id}`}
            onAnswer={handleAnswer}
            onPlaceR2={handlePlaceR2}
            onRemoveR2={handleRemoveR2}
            onPlayCount={() => updateItem({ plays: (it.plays || 0) + 1 })}
          />

          <div className="dock" style={{ flexDirection: 'column' }}>
            {canCheck ? (
              <button
                type="button"
                className="btn alt"
                onClick={() => updateItem({ checked: true })}
              >
                Kiểm tra đáp án
              </button>
            ) : null}
            {blockNext ? (
              <p className="m" style={{ textAlign: 'center' }}>
                Nhập điểm AI chấm ở trên để chuyển tiếp.
              </p>
            ) : null}
            <button type="button" className="btn" disabled={blockNext} onClick={handleNext}>
              {!last
                ? 'Tiếp theo'
                : run.s < run.secs.length - 1
                  ? `Sang phần ${SKILL_NAMES[run.secs[run.s + 1].k]}`
                  : 'Nộp bài'}
            </button>
            {run.i > 0 ? (
              <button
                type="button"
                className="btn alt"
                onClick={() => {
                  audioCtrl.stop();
                  setReviewIdx(run.i - 1);
                  window.scrollTo(0, 0);
                }}
              >
                Xem lại câu đã làm
              </button>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <span className="tag" style={{ marginBottom: 8, display: 'inline-block' }}>
            Đang xem lại · không sửa được
          </span>
          <QuestionBody
            key={reviewIdx}
            it={sec.items[reviewIdx]}
            rev={false}
            locked
            mock={run.mock}
            playerKey={`review_${run.s}_${reviewIdx}_${sec.items[reviewIdx].d.id}`}
            onAnswer={() => {}}
          />

          <div className="dock" style={{ flexDirection: 'column' }}>
            <div className="row">
              <button
                type="button"
                className="btn alt"
                style={{ flex: 1 }}
                disabled={reviewIdx <= 0}
                onClick={() => setReviewIdx((v) => Math.max(0, (v ?? 1) - 1))}
              >
                Câu trước
              </button>
              <button
                type="button"
                className="btn alt"
                style={{ flex: 1 }}
                disabled={reviewIdx >= run.i - 1}
                onClick={() => setReviewIdx((v) => Math.min(run.i - 1, (v ?? 0) + 1))}
              >
                Câu sau
              </button>
            </div>
            <button type="button" className="btn" onClick={() => setReviewIdx(null)}>
              Quay lại làm tiếp
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        message={confirmMsg}
        danger={confirmAction === 'quit'}
        onCancel={() => {
          setConfirmMsg(null);
          setConfirmAction(null);
        }}
        onConfirm={() => {
          const action = confirmAction;
          setConfirmMsg(null);
          setConfirmAction(null);
          if (action === 'quit') {
            audioCtrl.stop();
            onQuit();
          } else if (action === 'nextSec') {
            audioCtrl.stop();
            onNextSection();
          }
        }}
      />
    </>
  );
};
