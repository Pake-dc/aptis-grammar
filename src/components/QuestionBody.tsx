import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { audioCtrl, estimateSecs, getLines, mmss } from '../audio';
import { PART_META } from '../data';
import { fields, words } from '../scoring';
import type {
  GrammarItem,
  ListeningP1Item,
  ListeningP2Item,
  ListeningP3Item,
  ListeningP4Item,
  ReadingP1Item,
  ReadingP2Item,
  ReadingP3Item,
  ReadingP4Item,
  RunItem,
  SpeakingTopicItem,
  VocabItem,
  WritingClubP1Item,
  WritingClubP2Item,
  WritingClubP3Item,
  WritingClubP4Item,
  WritingSpeakingTask,
} from '../types';
import {
  WritingClubP1Practice,
  WritingClubP2Practice,
  WritingClubP3Practice,
  WritingClubP4Practice,
} from './WritingClubPractice';

const AudioPlayer: React.FC<{
  playerKey: string;
  it: RunItem;
  rev: boolean;
  mock: boolean;
  onPlayCount?: () => void;
}> = ({ playerKey, it, rev, mock, onPlayCount }) => {
  const est = estimateSecs(it.t, it.d);
  const hasAudio = Boolean((it.d as { audio?: string }).audio) || est > 0;
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(est);
  const [err, setErr] = useState('');

  useEffect(() => {
    setPos(0);
    setDur(est);
    setErr('');
  }, [playerKey, est]);

  const out = !rev && mock && (it.plays || 0) >= 2;
  const hasRealAudio = Boolean((it.d as { audio?: string }).audio);

  const handlePlay = () => {
    if (audioCtrl.activeKey === playerKey) {
      audioCtrl.stop(() => setPos(0));
      return;
    }
    if (mock && !rev) {
      onPlayCount?.();
    }
    audioCtrl.play(
      playerKey,
      it.t,
      it.d,
      (sec, totalDur) => {
        setPos(sec);
        setDur(totalDur || est || 1);
      },
      () => setPos(0),
      (msg) => setErr(msg)
    );
  };

  return (
    <div className="card pl">
      <button
        type="button"
        className="play"
        disabled={!hasAudio || out}
        onClick={handlePlay}
      >
        ▶ Play/Stop
      </button>
      <div className="track">
        <span className="now">{mmss(pos)}</span>
        <input
          type="range"
          value={pos}
          max={dur || 1}
          readOnly
          disabled
          aria-label="Tiến độ nghe"
        />
        <span>{mmss(dur)}</span>
      </div>
      <div className="m">
        {err
          ? err
          : !hasAudio
            ? 'Chưa có file nghe'
            : mock && !rev
              ? `Còn ${Math.max(0, 2 - (it.plays || 0))} lượt nghe`
              : hasRealAudio
                ? 'Audio chuẩn'
                : 'Giọng đọc máy (tạm thời)'}
      </div>
    </div>
  );
};

const TranscriptBox: React.FC<{ it: RunItem }> = ({ it }) => {
  const ls = getLines(it.t, it.d);
  return (
    <details className="card ts">
      <summary>Transcript</summary>
      {ls.length ? (
        ls.map((l, idx) => (
          <p key={idx}>
            {l[1] ? <b>{l[1]}: </b> : null}
            {l[2]}
          </p>
        ))
      ) : (
        <p className="m">Chưa có transcript cho câu này.</p>
      )}
    </details>
  );
};

const SpeakingTimer: React.FC<{ prep: number; speak: number }> = ({ prep, speak }) => {
  const [text, setText] = useState('');

  useEffect(() => {
    return () => {};
  }, [prep, speak]);

  useEffect(() => {
    let id: number | null = null;
    if (!text) return;
    if (text === 'Hết giờ') return;
    const n = Number(text);
    if (Number.isNaN(n)) return;
    id = window.setTimeout(() => {
      const next = n - 1;
      setText(next > 0 ? String(next) : 'Hết giờ');
    }, 1000);
    return () => {
      if (id !== null) window.clearTimeout(id);
    };
  }, [text]);

  return (
    <div className="card">
      <b>Luyện nhịp nói</b>
      <div className="m">
        {prep ? 'Chuẩn bị 60 giây, nói 2 phút' : `${speak} giây cho mỗi câu`}
      </div>
      <div className="seg">
        {prep ? (
          <button type="button" onClick={() => setText(String(prep))}>
            Chuẩn bị {prep}s
          </button>
        ) : null}
        <button type="button" onClick={() => setText(String(speak))}>
          Nói {speak}s
        </button>
      </div>
      <div
        style={{ fontSize: 34, fontWeight: 800, textAlign: 'center', minHeight: text ? 46 : 0 }}
        aria-live="polite"
      >
        {text}
      </div>
    </div>
  );
};

const SpeakingTopicPractice: React.FC<{ data: SpeakingTopicItem }> = ({ data }) => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [autoRead, setAutoRead] = useState(false);
  const [sampleLevel, setSampleLevel] = useState<'b1' | 'b2'>('b2');
  const [playError, setPlayError] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const heard = useRef(new Set<number>());
  const question = data.q[questionIndex];

  useEffect(() => () => audioRef.current?.pause(), []);

  const playQuestion = (index: number) => {
    const audio = audioRef.current;
    if (!data.q[index]?.audio || !audio) return;
    setPlayError('');
    audio.play().then(
      () => heard.current.add(index),
      () => setPlayError('Trình duyệt không tự phát âm thanh. Hãy bấm nút nghe bên dưới.')
    );
  };

  useLayoutEffect(() => {
    if (autoRead && !heard.current.has(questionIndex)) playQuestion(questionIndex);
  }, [autoRead, questionIndex]);

  const selectQuestion = (index: number) => {
    if (index === questionIndex) return;
    audioRef.current?.pause();
    setQuestionIndex(index);
    setSampleLevel('b2');
    setPlayError('');
  };

  return (
    <>
      <div className="card">
        <span className="tag">Bài {data.n}</span>
        <b style={{ display: 'block', marginTop: 6 }}>{data.topic}</b>
        {data.img.map((src, idx) => (
          <img key={idx} className="pic" src={`./data/${src}`} alt={data.topic} />
        ))}
      </div>
      <div className="seg" role="group" aria-label="Chọn câu nói">
        {data.q.map((_, index) => (
          <button
            key={index}
            type="button"
            className={index === questionIndex ? 'sel' : ''}
            aria-pressed={index === questionIndex}
            onClick={() => selectQuestion(index)}
          >
            Câu {index + 1}
          </button>
        ))}
      </div>
      <div className="card">
        <b className="q">Câu {questionIndex + 1}/{data.q.length}: {question.q}</b>
        {question.audio ? (
          <>
            <audio
              ref={audioRef}
              controls
              src={`./data/${question.audio}`}
              style={{ width: '100%', marginTop: 8 }}
              onPlay={() => heard.current.add(questionIndex)}
            />
            <label className="row auto-read-toggle" style={{ marginTop: 10 }}>
              <input
                type="checkbox"
                checked={autoRead}
                onChange={(event) => {
                  const enabled = event.target.checked;
                  setAutoRead(enabled);
                  if (!enabled) audioRef.current?.pause();
                }}
              />
              Tự đọc câu hỏi khi chuyển câu
            </label>
            {playError ? <p className="m" role="status">{playError}</p> : null}
          </>
        ) : null}
        <p className="m" style={{ marginTop: 8 }}>
          Gợi ý mở đầu: {question.starter}
        </p>
        <details>
          <summary>Câu trả lời mẫu</summary>
          {question.sampleB1 ? (
            <div className="seg" role="group" aria-label="Cấp độ câu trả lời mẫu">
              <button
                type="button"
                className={sampleLevel === 'b1' ? 'sel' : ''}
                aria-pressed={sampleLevel === 'b1'}
                onClick={() => setSampleLevel('b1')}
              >
                Bản B1
              </button>
              <button
                type="button"
                className={sampleLevel === 'b2' ? 'sel' : ''}
                aria-pressed={sampleLevel === 'b2'}
                onClick={() => setSampleLevel('b2')}
              >
                Bản B2 trở lên
              </button>
            </div>
          ) : null}
          <p>{sampleLevel === 'b1' && question.sampleB1 ? question.sampleB1 : question.sample}</p>
        </details>
      </div>
      <SpeakingTimer prep={0} speak={45} />
      <div className="why">
        Luyện nói theo câu hỏi, ghi âm bằng điện thoại nếu muốn nghe lại, so với câu trả lời
        mẫu để tự chấm.
      </div>
    </>
  );
};

const AiSendHelp: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginTop: 6 }}>
      <button type="button" className="btn alt" onClick={() => setOpen((v) => !v)}>
        {open ? 'Ẩn hướng dẫn' : '❓ Cách gửi ảnh này cho AI chấm'}
      </button>
      {open ? (
        <div className="why" style={{ marginTop: 6, display: 'block' }}>
          <p>
            <b>ChatGPT (ứng dụng/web):</b> mở đoạn chat, bấm icon 📎 (hoặc + ) → Ảnh/Photos → chọn
            ảnh chụp khung này → gửi.
          </p>
          <p>
            <b>Claude:</b> bấm icon 📎 ở ô nhập, chọn ảnh vừa chụp → gửi.
          </p>
          <p>
            <b>Gemini:</b> bấm icon ảnh ở ô nhập (hoặc + → Thư viện ảnh) → chọn ảnh → gửi.
          </p>
          <p>
            Nội dung chữ vàng trong khung đã là lời nhắc sẵn cho AI, nên không cần nhập gì thêm —
            chỉ gửi ảnh và đợi AI trả về điểm theo dạng "Điểm: XX/50", rồi nhập số đó vào ô bên
            dưới.
          </p>
        </div>
      ) : null}
    </div>
  );
};

const ScoreInput: React.FC<{
  rev: boolean;
  value: number | string | undefined;
  onAnswer: (key: string, val: number | string | undefined) => void;
}> = ({ rev, value, onAnswer }) => (
  <label className="row" style={{ marginTop: 10 }}>
    <b className="grow">Nhập điểm AI chấm (0–50)</b>
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={50}
      disabled={rev}
      style={{ width: 88 }}
      placeholder="0–50"
      value={typeof value === 'number' ? value : ''}
      onChange={(e) => {
        if (e.target.value === '') {
          onAnswer('score', undefined);
          return;
        }
        const v = Math.min(50, Math.max(0, Math.round(Number(e.target.value))));
        onAnswer('score', v);
      }}
    />
  </label>
);

export const QuestionBody: React.FC<{
  it: RunItem;
  rev: boolean;
  mock: boolean;
  playerKey: string;
  onAnswer: (key: string, val: number | string | undefined) => void;
  onPlaceR2?: (origIdx: number) => void;
  onRemoveR2?: (pos: number) => void;
  onPlayCount?: () => void;
}> = ({ it, rev, mock, playerKey, onAnswer, onPlaceR2, onRemoveR2, onPlayCount }) => {
  const t = it.t;

  if (t === 'g' || t === 'l1') {
    const d = it.d as GrammarItem | ListeningP1Item;
    const ord = it.ord && it.ord.length === d.o.length ? it.ord : d.o.map((_, idx) => idx);
    return (
      <>
        <div className="card">
          <b className="q">{d.q}</b>
        </div>
        {t === 'l1' && (
          <AudioPlayer
            playerKey={playerKey}
            it={it}
            rev={rev}
            mock={mock}
            onPlayCount={onPlayCount}
          />
        )}
        {ord.map((origIdx, pos) => {
          const cls = rev
            ? origIdx === d.a
              ? 'ok'
              : it.a[0] === origIdx
                ? 'no'
                : ''
            : it.a[0] === origIdx
              ? 'sel'
              : '';
          return (
            <button
              key={origIdx}
              type="button"
              className={`opt ${cls}`}
              disabled={rev}
              onClick={() => onAnswer('0', origIdx)}
            >
              <span className="ltr">{'ABCD'[pos]}</span>
              <span className="tx">{d.o[origIdx]}</span>
              {cls === 'ok' ? <span className="st">✓</span> : cls === 'no' ? <span className="st">✕</span> : null}
            </button>
          );
        })}
        {rev && 'e' in d && d.e ? <div className="why">{d.e}</div> : null}
        {rev && t === 'l1' ? (
          <>
            <br />
            <TranscriptBox it={it} />
          </>
        ) : null}
      </>
    );
  }

  if (t === 'r1') {
    const d = it.d as ReadingP1Item;
    return (
      <>
        {d.i.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                {i + 1}. {q.q}
              </p>
              <select
                className={cls}
                disabled={rev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn…</option>
                {q.o.map((optLabel, j) => (
                  <option key={j} value={j}>
                    {optLabel}
                  </option>
                ))}
              </select>
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{q.o[q.a]}</b>
                </div>
              ) : null}
              {rev && q.e ? <div className="m">{q.e}</div> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 'r2') {
    const d = it.d as ReadingP2Item;
    const poolOrd = it.ord || [0, 1, 2, 3, 4];
    // Tương thích dữ liệu lịch sử cũ (chưa có placed): coi ord lúc đó là đã xếp đủ 5 vị trí.
    const placed = it.placed && it.placed.length ? it.placed : rev ? poolOrd : it.placed || [];
    const pool = poolOrd.filter((v) => !placed.includes(v));
    return (
      <>
        <h2 style={{ marginTop: 4 }}>{d.t}</h2>
        {d.prov ? (
          <span className="tag h" style={{ marginBottom: 10, display: 'inline-block' }}>
            ⚠ Đáp án tạm, cần kiểm tra
          </span>
        ) : null}
        <div className="card fixed">{d.f}</div>
        {[0, 1, 2, 3, 4].map((i) => {
          const v = placed[i];
          const cls = rev && v !== undefined ? (v === i ? 'ok' : 'no') : '';
          if (v === undefined) {
            return (
              <div className="card ord empty" key={i}>
                <span className="n">{i + 1}</span>
                <span className="grow m">Chạm câu bên dưới để xếp vào đây</span>
              </div>
            );
          }
          return (
            <button
              type="button"
              className={`card ord ${cls}`}
              key={i}
              disabled={rev}
              onClick={() => onRemoveR2?.(i)}
            >
              <span className="n">{i + 1}</span>
              <span className="grow">{d.s[v]}</span>
              {rev ? <span className="st">{v === i ? '✓' : '✕'}</span> : <span className="handle">⠿</span>}
            </button>
          );
        })}
        {!rev && pool.length ? (
          <div className="card">
            <p className="m" style={{ marginBottom: 8 }}>
              Chạm câu đúng thứ tự để xếp vào ô trống bên trên:
            </p>
            <div className="r2pool">
              {pool.map((v) => (
                <button type="button" key={v} className="r2chip" onClick={() => onPlaceR2?.(v)}>
                  <span className="handle">⠿</span>
                  {d.s[v]}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {rev ? (
          <div className="why">
            <div>
              <b>Thứ tự đúng</b>
              <ol style={{ paddingLeft: 18, marginTop: 4 }}>
                {d.s.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
              {d.e}
              {d.vi ? (
                <>
                  <br />
                  <br />
                  {d.vi}
                </>
              ) : null}
            </div>
          </div>
        ) : null}
      </>
    );
  }

  if (t === 'r3') {
    const d = it.d as ReadingP3Item;
    const labels = ['Person A', 'Person B', 'Person C', 'Person D'];
    return (
      <>
        <h2>{d.t.replace(/^\d+ \| /, '')}</h2>
        {d.p.map((p, i) => (
          <div className="card" key={i}>
            <b>Person {'ABCD'[i]}</b>
            <p>{p}</p>
          </div>
        ))}
        {d.q.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                {i + 1}. {q.q}
              </p>
              <select
                className={cls}
                disabled={rev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn…</option>
                {labels.map((lab, j) => (
                  <option key={j} value={j}>
                    {lab}
                  </option>
                ))}
              </select>
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{labels[q.a]}</b>
                </div>
              ) : null}
              {rev && q.e ? <div className="m">{q.e}</div> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 'r4') {
    const d = it.d as ReadingP4Item;
    return (
      <>
        <h2>{d.title}</h2>
        <div className="card m">{d.instr}</div>
        {d.p.map((p, i) => {
          const val = it.a[i];
          const cls = rev ? (val === d.a[i] ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                <b>Đoạn {i + 1}.</b> {p}
              </p>
              <select
                className={cls}
                disabled={rev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn tiêu đề…</option>
                {d.headings.map((h, j) => (
                  <option key={j} value={j}>
                    {'ABCDEFGH'[j]}. {h}
                  </option>
                ))}
              </select>
              {rev && val !== d.a[i] ? (
                <div className="why">
                  Đáp án: <b>
                    {'ABCDEFGH'[d.a[i]]}. {d.headings[d.a[i]]}
                  </b>
                </div>
              ) : null}
              {rev && d.e?.[i] ? <div className="m">{d.e[i]}</div> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 'l4') {
    const d = it.d as ListeningP4Item;
    return (
      <>
        <h2 style={{ marginTop: 4 }}>{d.t}</h2>
        <AudioPlayer
          playerKey={playerKey}
          it={it}
          rev={rev}
          mock={mock}
          onPlayCount={onPlayCount}
        />
        {d.q.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                {i + 1}. {q.q}
              </p>
              <select
                className={cls}
                disabled={rev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn…</option>
                {q.o.map((optLabel, j) => (
                  <option key={j} value={j}>
                    {optLabel}
                  </option>
                ))}
              </select>
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{q.o[q.a]}</b>
                </div>
              ) : null}
              {rev && q.e ? <div className="m">{q.e}</div> : null}
            </div>
          );
        })}
        {rev ? <TranscriptBox it={it} /> : null}
      </>
    );
  }

  if (t === 'v1' || t === 'v2' || t === 'v3' || t === 'v4') {
    const d = it.d as VocabItem;
    return (
      <>
        <div className="card">
          <p>{d.instr}</p>
          {d.example ? (
            <p className="m">
              Example: <b>{d.example}</b>
            </p>
          ) : null}
        </div>
        {d.q.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          const select = (
            <select
              className={cls}
              disabled={rev}
              value={val === undefined ? '' : String(val)}
              onChange={(e) =>
                onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
              }
            >
              <option value="">Chọn…</option>
              {d.o.map((optLabel, j) => (
                <option key={j} value={j}>
                  {optLabel}
                </option>
              ))}
            </select>
          );
          return (
            <div className="card" key={i}>
              {t === 'v3' ? (
                <p style={{ marginBottom: 8 }}>
                  {i + 1}.{' '}
                  {q.q.split('___').map((part, pi) => (
                    <React.Fragment key={pi}>
                      {part}
                      {pi === 0 ? select : null}
                    </React.Fragment>
                  ))}
                </p>
              ) : (
                <>
                  <p style={{ marginBottom: 8 }}>
                    {i + 1}. {q.q} {t === 'v4' ? '+' : t === 'v1' ? '=' : ''}
                  </p>
                  {select}
                </>
              )}
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{d.o[q.a]}</b>
                </div>
              ) : null}
              {rev && q.e ? <div className="m">{q.e}</div> : null}
            </div>
          );
        })}
      </>
    );
  }

  if (t === 'l2' || t === 'l3') {
    const d = it.d as ListeningP2Item | ListeningP3Item;
    const labels =
      t === 'l2' ? ['Person A', 'Person B', 'Person C', 'Person D'] : ['Man', 'Woman', 'Both'];
    return (
      <>
        <h2>{d.t.replace(/^Topic:\s*/i, '')}</h2>
        <AudioPlayer
          playerKey={playerKey}
          it={it}
          rev={rev}
          mock={mock}
          onPlayCount={onPlayCount}
        />
        {d.q.map((q, i) => {
          const val = it.a[i];
          const cls = rev ? (val === q.a ? 'ok' : 'no') : '';
          return (
            <div className="card" key={i}>
              <p style={{ marginBottom: 8 }}>
                {i + 1}. {t === 'l2' ? 'Ai: ' : ''}
                {q.q}
              </p>
              <select
                className={cls}
                disabled={rev}
                value={val === undefined ? '' : String(val)}
                onChange={(e) =>
                  onAnswer(String(i), e.target.value === '' ? undefined : Number(e.target.value))
                }
              >
                <option value="">Chọn…</option>
                {labels.map((lab, j) => (
                  <option key={j} value={j}>
                    {lab}
                  </option>
                ))}
              </select>
              {rev && val !== q.a ? (
                <div className="why">
                  Đáp án: <b>{labels[q.a]}</b>
                </div>
              ) : null}
            </div>
          );
        })}
        {rev ? <TranscriptBox it={it} /> : null}
      </>
    );
  }

  if (t === 's5') {
    const d = it.d as SpeakingTopicItem;
    return <SpeakingTopicPractice key={d.id} data={d} />;
  }

  if (t === 'wc1') return <WritingClubP1Practice key={it.d.id} data={it.d as WritingClubP1Item} />;
  if (t === 'wc2') return <WritingClubP2Practice key={it.d.id} data={it.d as WritingClubP2Item} />;
  if (t === 'wc3') return <WritingClubP3Practice key={it.d.id} data={it.d as WritingClubP3Item} />;
  if (t === 'wc4') return <WritingClubP4Practice key={it.d.id} data={it.d as WritingClubP4Item} />;

  const ws = it.d as WritingSpeakingTask;
  const partLabel = PART_META[t].n;
  const aiHint =
    PART_META[t].k === 'w'
      ? `Bạn là giám khảo Aptis ESOL. Trong ảnh này là một đề thi Viết Aptis (${partLabel}) và bài làm của một thí sinh. Hãy chấm bài làm theo đúng tiêu chí Aptis, chỉ ra ngắn gọn 2-3 lỗi chính (nếu có) và chấm điểm theo thang 0–50. Trả lời cuối cùng theo đúng định dạng: "Điểm: XX/50".`
      : `Bạn là giám khảo Aptis ESOL. Trong ảnh này là một đề thi Nói Aptis (${partLabel}). Tôi sẽ trả lời bằng lời nói ngay sau khi bạn đọc đề. Hãy nghe câu trả lời của tôi, chấm theo đúng tiêu chí Aptis, chỉ ra ngắn gọn 2-3 lỗi chính (nếu có) và chấm điểm theo thang 0–50. Trả lời cuối cùng theo đúng định dạng: "Điểm: XX/50".`;

  if (PART_META[t].k === 'w') {
    const flds = fields(it);
    // Tránh lặp lại câu hỏi: dòng nào trong đề đã dùng nguyên văn làm nhãn ô trả lời bên dưới
    // (Part 1, Part 3) thì không hiện lại ở đoạn đề chung nữa.
    const fieldLabels = new Set(flds.map(([label]) => label));
    const introLines = ws.x.filter((line) => !fieldLabels.has(line));
    return (
      <div className="card examcard">
        <span className="tag">
          Đề {ws.n} · {partLabel}
        </span>
        {ws.frame && !ws.img.length ? (
          <div className="frame">
            Khung hình đề viết
            <br />
            (chờ bổ sung ảnh)
          </div>
        ) : null}
        {ws.img.map((src, idx) => (
          <img key={idx} className="pic" src={`./data/${src}`} alt="Ảnh đề bài" />
        ))}
        {introLines.map((line, idx) => (
          <p key={idx} style={{ marginTop: 4 }}>
            {line}
          </p>
        ))}
        {flds.map(([label, hint, oneLine], i) => {
          const val = String(it.a[i] || '');
          return (
            <React.Fragment key={i}>
              <p style={{ marginTop: 6, fontWeight: 600 }}>{label}</p>
              {oneLine ? (
                <input
                  type="text"
                  disabled={rev}
                  value={val}
                  onChange={(e) => onAnswer(String(i), e.target.value)}
                />
              ) : (
                <textarea
                  disabled={rev}
                  value={val}
                  onChange={(e) => onAnswer(String(i), e.target.value)}
                />
              )}
              <div className="m">
                {hint} · {words(val)} từ
              </div>
            </React.Fragment>
          );
        })}
        <div className="why" style={{ marginTop: 6 }}>
          {aiHint}
        </div>
        {rev ? null : <AiSendHelp />}
        <ScoreInput rev={rev} value={it.a.score} onAnswer={onAnswer} />
      </div>
    );
  }

  const secMap: Record<string, [number, number]> = {
    s1: [0, 30],
    s2: [0, 45],
    s3: [0, 45],
    s4: [60, 120],
  };
  const [prep, speak] = secMap[t] || [0, 45];
  return (
    <>
      <div className="card examcard">
        <span className="tag">
          Đề {ws.n} · {partLabel}
        </span>
        {ws.frame && !ws.img.length ? (
          <div className="frame">
            Khung hình đề viết
            <br />
            (chờ bổ sung ảnh)
          </div>
        ) : null}
        {ws.img.map((src, idx) => (
          <img key={idx} className="pic" src={`./data/${src}`} alt="Ảnh đề bài" />
        ))}
        {ws.x.map((line, idx) => (
          <p key={idx} style={{ marginTop: 4 }}>
            {line}
          </p>
        ))}
        <div className="why" style={{ marginTop: 6 }}>
          {aiHint}
        </div>
        {rev ? null : <AiSendHelp />}
        <ScoreInput rev={rev} value={it.a.score} onAnswer={onAnswer} />
      </div>
      <SpeakingTimer prep={prep} speak={speak} />
    </>
  );
};
