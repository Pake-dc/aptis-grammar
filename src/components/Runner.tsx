import React, { useEffect, useState } from 'react';
import { audioCtrl, mmss } from '../audio';
import { PART_META, SKILL_NAMES } from '../data';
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

  const calcLeft = () =>
    run.end
      ? Math.max(0, Math.ceil((run.end - Date.now()) / 1000))
      : Math.floor((Date.now() - run.t0) / 1000);

  const [leftSec, setLeftSec] = useState<number>(calcLeft);
  const [confirmMsg, setConfirmMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'quit' | 'nextSec' | null>(null);

  useEffect(() => {
    setLeftSec(calcLeft());
    const id = window.setInterval(() => {
      const v = calcLeft();
      setLeftSec(v);
      if (run.end && v <= 0) {
        window.clearInterval(id);
        audioCtrl.stop();
        onNextSection();
      }
    }, 500);
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        const v = calcLeft();
        setLeftSec(v);
        if (run.end && v <= 0) {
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
  }, [run.s, run.end, run.t0]);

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

  const handleMoveR2 = (idx: number, dir: -1 | 1) => {
    const ord = [...(it.ord || [0, 1, 2, 3, 4])];
    [ord[idx], ord[idx + dir]] = [ord[idx + dir], ord[idx]];
    updateItem({ ord });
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

  const handlePrev = () => {
    audioCtrl.stop();
    onUpdate({ ...run, i: Math.max(0, run.i - 1) });
    window.scrollTo(0, 0);
  };

  const partKind = PART_META[it.t].k;
  const canCheck = !run.mock && !it.checked && it.t !== 'l1' && partKind !== 'w' && partKind !== 's';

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
              Mục {run.i + 1}/{sec.items.length}
            </div>
          </div>
          <span className={`timer ${run.end && leftSec < 60 ? 'low' : ''}`}>
            {mmss(leftSec)}
          </span>
        </div>
        <div className="bar">
          <i style={{ width: `${((run.i + 1) / sec.items.length) * 100}%` }} />
        </div>
      </div>

      <p className="m" style={{ marginBottom: 8 }}>
        {PART_META[it.t].n}
      </p>

      <QuestionBody
        it={it}
        rev={Boolean(it.checked)}
        mock={run.mock}
        playerKey={`run_${run.s}_${run.i}_${it.d.id}`}
        onAnswer={handleAnswer}
        onMoveR2={handleMoveR2}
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
        <button type="button" className="btn" onClick={handleNext}>
          {!last
            ? 'Tiếp theo'
            : run.s < run.secs.length - 1
              ? `Sang phần ${SKILL_NAMES[run.secs[run.s + 1].k]}`
              : 'Nộp bài'}
        </button>
        {run.i > 0 ? (
          <button type="button" className="btn alt" onClick={handlePrev}>
            Câu trước
          </button>
        ) : null}
      </div>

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
