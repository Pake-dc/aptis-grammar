import React, { useEffect, useState } from 'react';
import { audioCtrl } from './audio';
import { FontSizeControl, SkillIcon } from './components/Icons';
import { ResultView } from './components/ResultView';
import { Runner } from './components/Runner';
import {
  findItemById,
  getTopics,
  loadAllForMock,
  loadExams,
  loadPartCounts,
  loadPartData,
  MOCK_CONFIGS,
  PART_FILE,
  PART_META,
  pickFromPool,
  shuf,
  shuffleOpt,
  SKILL_LIST,
  SKILL_NAMES,
  type MockConfig,
  type TopicGroup,
} from './data';
import { grade, LV, onlyG, rank, total } from './scoring';
import {
  clearActiveSession,
  loadState,
  restoreActiveSession,
  saveActiveSession,
  saveState,
  today,
} from './storage';
import type {
  GrammarItem,
  HistoryEntry,
  ListeningP1Item,
  PartCode,
  RunItem,
  RunSection,
  RunState,
  SkillCode,
  UserState,
} from './types';

type Tab = 'home' | 'mock' | 'res';

// Đọc/Viết: âm thầm cộng thêm 2 phút vào deadline thật, bù thời gian chụp màn
// hình/gửi AI chấm; đồng hồ hiển thị (Runner.tsx) tự trừ lại đúng 2 phút đó.
const sectionEndTime = (sec: { k: SkillCode; min: number }, now: number): number => {
  if (!sec.min) return 0;
  const buf = sec.k === 'r' || sec.k === 'w' ? 2 : 0;
  return now + (sec.min + buf) * 60000;
};

const PageHeader: React.FC<{ title: string; onBack: () => void }> = ({ title, onBack }) => (
  <div className="top row">
    <button type="button" aria-label="Quay lại" onClick={onBack}>
      ←
    </button>
    <b className="grow">{title}</b>
  </div>
);

export const App: React.FC = () => {
  const [state, setState] = useState<UserState>(loadState);
  const [tab, setTab] = useState<Tab>('home');
  const [sk, setSk] = useState<SkillCode | null>(null);
  const [part, setPart] = useState<PartCode | null>(null);
  const [topicTab, setTopicTab] = useState<'hot' | 'more'>('hot');
  const [topics, setTopics] = useState<TopicGroup[]>([]);
  const [partCounts, setPartCounts] = useState<Partial<Record<PartCode, number>>>({});
  const [cfg, setCfg] = useState<{ t: PartCode; n: number; ownLen: number; realLen: number } | null>(
    null
  );
  const [mockDetail, setMockDetail] = useState<MockConfig | null>(null);
  const [showScoreInfo, setShowScoreInfo] = useState(false);
  const [run, setRun] = useState<RunState | null>(null);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    restoreActiveSession().then((restored) => {
      if (restored) setRun(restored);
    });
  }, []);

  const updateState = (updater: (prev: UserState) => UserState) => {
    setState((prev) => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  };

  useEffect(() => {
    if (!sk) return;
    let active = true;
    loadPartCounts()
      .then((counts) => { if (active) setPartCounts(counts); })
      .catch(() => { if (active) setPartCounts({}); });
    return () => { active = false; };
  }, [sk]);

  useEffect(() => {
    if (!part) {
      setTopics([]);
      return;
    }
    setLoading(true);
    setErrMsg(null);
    getTopics(part)
      .then((list) => {
        setTopics(list);
        setTopicTab('hot');
      })
      .catch((e) => setErrMsg(e instanceof Error ? e.message : 'Lỗi tải dữ liệu'))
      .finally(() => setLoading(false));
  }, [part]);

  const startSession = (
    name: string,
    secs: RunSection[],
    opts: { mock?: boolean; key?: string; mockId?: MockConfig['id'] } = {}
  ) => {
    const firstSec = secs[0];
    const now = Date.now();
    const lastPos = { ...(state.lastPos || {}) };
    const preparedSecs = secs.map((s) => ({
      ...s,
      items: s.items.map((it) => {
        if (it.t === 'r2') {
          return { ...it, ord: it.ord || shuf([0, 1, 2, 3, 4]), placed: it.placed || [] };
        }
        if ((it.t === 'g' || it.t === 'l1') && !it.ord) {
          const d = it.d as GrammarItem | ListeningP1Item;
          const ord = shuffleOpt(d.o.length, d.a, lastPos[d.id]);
          lastPos[d.id] = ord.indexOf(d.a);
          return { ...it, ord };
        }
        return it;
      }),
    }));
    if (Object.keys(lastPos).length) {
      const nextState = { ...state, lastPos };
      setState(nextState);
      saveState(nextState);
    }
    const nextRun: RunState = {
      name,
      secs: preparedSecs,
      s: 0,
      i: 0,
      // Chỉ đếm giờ ở "Thi thử" (mock); các bài luyện nhỏ trong phần kỹ năng
      // không giới hạn thời gian, không hiện đồng hồ, không tự chuyển phần.
      end: opts.mock ? sectionEndTime(firstSec, now) : 0,
      t0: now,
      tAll: now,
      done: false,
      mock: Boolean(opts.mock),
      key: opts.key,
      mockId: opts.mockId,
      pend: [],
      sum: {},
    };
    saveActiveSession(nextRun);
    setRun(nextRun);
    window.scrollTo(0, 0);
  };

  const finishRun = (current: RunState) => {
    audioCtrl.stop();
    clearActiveSession();
    const sum: Partial<Record<SkillCode, [number, number]>> = {};
    const allItems = current.secs.flatMap((s) => s.items);
    for (const it of allItems) {
      const g = grade(it);
      if (g) {
        const k = PART_META[it.t].k;
        sum[k] = sum[k] || [0, 0];
        sum[k]![0] += g[0];
        sum[k]![1] += g[1];
      }
    }
    const sc: Partial<Record<SkillCode, number>> = {};
    for (const k of Object.keys(sum) as SkillCode[]) {
      const [ok, tot] = sum[k]!;
      sc[k] = Math.round((ok / tot) * 50);
    }
    // Đề thi viết/nói thật (w1-w4/w5/s1-4, không gồm Thư viện Club wc1-4): điểm nhập trực tiếp
    // dưới từng bài ("Nhập điểm AI") khi đang làm, gộp lại thành điểm trung bình của kỹ năng.
    const examTasks = allItems.filter((i) => PART_FILE[i.t] === undefined);
    const pend: SkillCode[] = [];
    for (const k of ['w', 's'] as SkillCode[]) {
      const tasks = examTasks.filter((i) => PART_META[i.t].k === k);
      if (!tasks.length) continue;
      const scores = tasks
        .map((i) => i.a.score)
        .filter((v): v is number => typeof v === 'number');
      if (scores.length === tasks.length) {
        sc[k] = Math.round(scores.reduce((a, v) => a + v, 0) / scores.length);
      } else {
        pend.push(k);
      }
    }
    const h: HistoryEntry = {
      n: current.name,
      d: today(),
      at: new Date().toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
      }),
      sc,
      sum,
      pend,
      mockId: current.mockId,
      items: allItems.map((x) => ({
        t: x.t,
        id: x.d.id,
        a: x.a,
        ord: x.ord,
        placed: x.placed,
      })),
    };
    updateState((prev) => {
      const nextDone = current.key ? { ...prev.done, [current.key]: 1 as const } : prev.done;
      return {
        ...prev,
        hist: [h, ...prev.hist].slice(0, 60),
        done: nextDone,
      };
    });
    setRun({
      ...current,
      done: true,
      h,
      pend,
      sum,
    });
    window.scrollTo(0, 0);
  };

  const handleNextSection = () => {
    if (!run) return;
    if (run.s < run.secs.length - 1) {
      const nextS = run.s + 1;
      const nextSec = run.secs[nextS];
      const now = Date.now();
      const nextRun: RunState = {
        ...run,
        s: nextS,
        i: 0,
        end: sectionEndTime(nextSec, now),
        t0: now,
      };
      saveActiveSession(nextRun);
      setRun(nextRun);
      window.scrollTo(0, 0);
    } else {
      finishRun(run);
    }
  };

  const openConfig = async (t: PartCode) => {
    setLoading(true);
    try {
      const { own, real } = await loadPartData(t);
      setCfg({ t, n: PART_META[t].def, ownLen: own.length, realLen: real.length });
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  };

  const startRandomMix = async () => {
    if (!cfg) return;
    setLoading(true);
    try {
      const { own, real } = await loadPartData(cfg.t);
      const picked = pickFromPool(own, real, cfg.n, state.ratio);
      const k = PART_META[cfg.t].k;
      const items: RunItem[] = picked.map((d) => ({ t: cfg.t, d, a: {} }));
      startSession(`Luyện trộn · ${SKILL_NAMES[k]}`, [
        { k, min: Math.ceil(PART_META[cfg.t].min * cfg.n), items },
      ]);
      setCfg(null);
    } finally {
      setLoading(false);
    }
  };

  const startMock = async (m: MockConfig) => {
    setLoading(true);
    setErrMsg(null);
    try {
      await loadAllForMock(m.sec);
      const exams = await loadExams();
      const fullExam = shuf(exams.filter((e) => ['1', '2', '3', '4'].every((p) => e.w[p])))[0];
      const secs: RunSection[] = [];
      for (const [k, min, partMap] of m.sec) {
        const items: RunItem[] = [];
        for (const [t, count] of Object.entries(partMap) as Array<[PartCode, number]>) {
          const { own, real } = await loadPartData(t);
          if (m.id === 'full' && k === 'w' && fullExam) {
            const match = real.find((d) => (d as { n?: number }).n === fullExam.n);
            if (match) {
              items.push({ t, d: match, a: {} });
              continue;
            }
          }
          const picked = pickFromPool(own, real, count, state.ratio);
          for (const d of picked) items.push({ t, d, a: {} });
        }
        secs.push({ k, min, items });
      }
      startSession(m.id === 'full' ? 'Thi thử' : `${m.n} · ${m.label}`, secs, {
        mock: true,
        mockId: m.id,
      });
    } catch (e) {
      setErrMsg(e instanceof Error ? e.message : 'Lỗi tải đề thi');
    } finally {
      setLoading(false);
    }
  };

  const openHistory = async (h: HistoryEntry) => {
    setLoading(true);
    setErrMsg(null);
    try {
      const resolved: RunItem[] = [];
      for (const item of h.items || []) {
        const d = await findItemById(item.t, item.id);
        if (d) {
          resolved.push({ t: item.t, d, a: item.a || {}, ord: item.ord, placed: item.placed });
        }
      }
      setRun({
        name: h.n,
        secs: [{ k: 'g', min: 0, items: resolved }],
        s: 0,
        i: 0,
        end: 0,
        t0: 0,
        done: true,
        mock: false,
        mockId: h.mockId,
        h,
        pend: h.pend || [],
        sum: h.sum || {},
      });
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  };

  const onUpdateScore = (k: SkillCode, score: number) => {
    if (!run || !run.h) return;
    const prevH = run.h;
    const nextH: HistoryEntry = {
      ...prevH,
      sc: { ...prevH.sc, [k]: score },
      pend: (prevH.pend || []).filter((x) => x !== k),
    };
    updateState((prev) => ({
      ...prev,
      hist: prev.hist.map((item) => (item === prevH ? nextH : item)),
    }));
    setRun({ ...run, h: nextH, pend: nextH.pend });
  };

  const goTab = (next: Tab) => {
    audioCtrl.stop();
    clearActiveSession();
    setRun(null);
    setCfg(null);
    setSk(null);
    setPart(null);
    setMockDetail(null);
    setTab(next);
    window.scrollTo(0, 0);
  };

  const MOCK_DESC: Record<MockConfig['id'], string> = {
    '5': 'Làm nhanh 5 câu rút gọn của cả 5 kỹ năng, phù hợp khi ít thời gian.',
    '30': 'Làm liền mạch 5 kỹ năng với thời lượng vừa phải để kiểm tra nhanh trình độ.',
    '60': 'Bài luyện dài hơn, cấu trúc sát với đề thi thật hơn.',
    full: 'Làm liền mạch cả 5 phần theo đúng định dạng Aptis, rồi nhận điểm tổng quy đổi CEFR. Bài dài, có thể thoát ra làm tiếp sau.',
  };

  const fmtMin = (mins: number) => {
    if (mins >= 60) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m ? `${h} giờ ${m} phút` : `${h} giờ`;
    }
    return `${mins} phút`;
  };

  const renderHome = () => {
    if (cfg) {
      const meta = PART_META[cfg.t];
      const unit = cfg.t === 'g' || cfg.t === 'l1' ? 'câu' : 'bài';
      const opts = cfg.t === 'g' || cfg.t === 'l1' ? [5, 10, 20, 30] : [1, 2, 3];
      const maxLen = cfg.ownLen || cfg.realLen;
      return (
        <>
          <PageHeader title="Luyện trộn" onBack={() => setCfg(null)} />
          <p className="m">{meta.n}</p>
          <h2>Số {unit}</h2>
          <div className="seg">
            {opts
              .filter((v) => v <= maxLen)
              .map((v) => (
                <button
                  key={v}
                  type="button"
                  className={cfg.n === v ? 'sel' : ''}
                  onClick={() => setCfg({ ...cfg, n: v })}
                >
                  {v}
                </button>
              ))}
          </div>
          <h2>Tỉ lệ nguồn đề</h2>
          <div className="card">
            <div className="row">
              <b className="grow">Thực tế {state.ratio}%</b>
              <b>Tự soạn {100 - state.ratio}%</b>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={10}
              value={state.ratio}
              aria-label="Tỉ lệ đề thực tế"
              onChange={(e) => updateState((p) => ({ ...p, ratio: Number(e.target.value) }))}
            />
            {!cfg.realLen ? (
              <div className="m">Phần này hiện chỉ có đề tự soạn.</div>
            ) : !cfg.ownLen ? (
              <div className="m">Phần này hiện chỉ có đề thực tế.</div>
            ) : null}
          </div>
          <br />
          <button type="button" className="btn" onClick={startRandomMix}>
            Bắt đầu · {Math.ceil(meta.min * cfg.n)} phút
          </button>
        </>
      );
    }

    if (part) {
      const skill = SKILL_LIST.find((s) => s.k === PART_META[part].k)!;
      const hot = topics.filter((x) => x.hot);
      const other = topics.filter((x) => !x.hot);
      const shown = hot.length ? (topicTab === 'hot' ? hot : other) : topics;
      return (
        <>
          <PageHeader title={PART_META[part].n.replace('Part', 'Phần')} onBack={() => setPart(null)} />
          {hot.length ? (
            <div className="tabs">
              <button
                type="button"
                className={topicTab === 'hot' ? 'sel' : ''}
                onClick={() => setTopicTab('hot')}
              >
                🔥 Đang ra thi ({hot.length})
              </button>
              <button
                type="button"
                className={topicTab === 'more' ? 'sel' : ''}
                onClick={() => setTopicTab('more')}
              >
                Luyện thêm ({other.length})
              </button>
            </div>
          ) : null}
          {part !== 'w5' ? (
            <button
              type="button"
              className="btn alt"
              style={{ marginBottom: 10 }}
              onClick={() => openConfig(part)}
            >
              Luyện trộn ngẫu nhiên
            </button>
          ) : null}
          {loading ? <div className="card m">Đang tải dữ liệu…</div> : null}
          {errMsg ? <div className="card m">{errMsg}</div> : null}
          {shown.map((x) => {
            const doneKey = `${part}:${x.n}`;
            return (
              <button
                key={x.n}
                type="button"
                className="card"
                onClick={() => {
                  const list: RunItem[] = x.items.map((d) => ({ t: part, d, a: {} }));
                  startSession(
                    `${SKILL_NAMES[PART_META[part].k]} · ${x.n}`,
                    [{ k: PART_META[part].k, min: Math.ceil(PART_META[part].min * list.length), items: list }],
                    { key: doneKey }
                  );
                }}
              >
                <SkillIcon k={skill.k} color={skill.c} />
                <span className="grow">
                  <b>{x.n}</b>
                  {x.items.length > 1 ? (
                    <div className="m">
                      {x.items.length} {part === 'g' || part === 'l1' ? 'câu' : 'phiên bản'}
                    </div>
                  ) : null}
                </span>
                {state.done[doneKey] ? <span className="chk">✓</span> : <span className="m">›</span>}
              </button>
            );
          })}
        </>
      );
    }

    if (sk) {
      const skill = SKILL_LIST.find((s) => s.k === sk)!;
      const ps = (Object.keys(PART_META) as PartCode[]).filter((t) => PART_META[t].k === sk);
      return (
        <>
          <PageHeader title={`Luyện tập kỹ năng ${skill.n}`} onBack={() => setSk(null)} />
          {ps.map((t) => (
            <button
              key={t}
              type="button"
              className="card sk"
              onClick={() => {
                setPart(t);
                window.scrollTo(0, 0);
              }}
            >
              <SkillIcon k={skill.k} color={skill.c} />
              <span className="grow">
                <b>{PART_META[t].n.replace('Part', 'Phần').replace(' · ', ': ')}</b>
                <div className="m">
                  {partCounts[t] != null ? `${partCounts[t]} chủ đề` : 'Đang tải…'}
                </div>
              </span>
              <span className="m">›</span>
            </button>
          ))}
        </>
      );
    }

    // Bài luyện nhanh/vừa/dài không đủ câu để coi là bậc CEFR đáng tin — chỉ lấy bậc
    // gần nhất từ "Thi thử" đầy đủ hoặc các lượt làm không phải thi thử rút gọn.
    const lastRanked = state.hist.find((h) => (!h.mockId || h.mockId === 'full') && rank(h));
    return (
      <>
        <div className="row" style={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <p className="eyebrow">Aptis ESOL General</p>
            <h1>Kỹ năng</h1>
          </div>
          {lastRanked ? <span className="tag">Bậc gần nhất · {rank(lastRanked)}</span> : null}
        </div>
        <p className="sub">Chọn kỹ năng bạn muốn luyện hôm nay.</p>
        <div className="grid2">
          {SKILL_LIST.map((s) => (
            <button
              key={s.k}
              type="button"
              className="card sk"
              onClick={() => {
                setSk(s.k);
                window.scrollTo(0, 0);
              }}
            >
              <SkillIcon k={s.k} color={s.c} />
              <span className="grow">
                <b>{s.n}</b>
                <div className="m">{s.d}</div>
              </span>
            </button>
          ))}
        </div>
      </>
    );
  };

  const renderMock = () => {
    if (mockDetail) {
      const m = mockDetail;
      const totalQ = m.sec.reduce(
        (s, [, , partMap]) => s + Object.values(partMap).reduce((a, b) => a + (b || 0), 0),
        0
      );
      const totalMin = m.sec.reduce((s, [, min]) => s + min, 0);
      return (
        <>
          <PageHeader title={m.n} onBack={() => setMockDetail(null)} />
          <h1 style={{ fontSize: '1.4rem', marginBottom: 6 }}>{m.n}</h1>
          <p className="sub">{MOCK_DESC[m.id]}</p>
          <div className="row" style={{ gap: '0.625rem', marginBottom: '0.875rem' }}>
            <div className="statbox grow">
              <div className="m">Số câu hỏi</div>
              <b>{totalQ}</b>
            </div>
            <div className="statbox grow">
              <div className="m">Thời gian</div>
              <b>{fmtMin(totalMin)}</b>
            </div>
          </div>
          {errMsg ? <div className="card m">{errMsg}</div> : null}
          <button type="button" className="btn" disabled={loading} onClick={() => startMock(m)}>
            Bắt đầu thi
          </button>
          <h2>Các phần thi</h2>
          {m.sec.map(([k, min, partMap]) => (
            <div key={k} className="card sec-row">
              <b className="grow">{SKILL_NAMES[k]}</b>
              <span className="m">
                {Object.keys(partMap).length} phần · {min} phút
              </span>
            </div>
          ))}
        </>
      );
    }
    return (
      <>
        <h1 style={{ marginBottom: 14 }}>Thi thử</h1>
        {MOCK_CONFIGS.map((m) => (
          <button
            key={m.id}
            type="button"
            className="card mk"
            onClick={() => setMockDetail(m)}
          >
            <b className="grow">{m.n}</b>
            <span className="tag">{m.label}</span>
          </button>
        ))}
      </>
    );
  };

  const renderResults = () => {
    const last = state.hist.find((h) => (!h.mockId || h.mockId === 'full') && rank(h));
    const lastRank = last ? rank(last) : null;
    return (
      <>
        <h1 style={{ marginBottom: 14 }}>Kết quả</h1>
        {last && lastRank ? (
          <>
            <div className="hero row">
              <span className="rank">{lastRank}</span>
              <span className="grow">
                <b>Xếp hạng gần nhất</b>
                <div>{last.n}</div>
              </span>
            </div>
            <div className="ladder">
              {LV.map((l) => (
                <span key={l} className={l === lastRank ? 'sel' : ''}>
                  {l}
                </span>
              ))}
            </div>
          </>
        ) : null}
        <button
          type="button"
          className="btn alt"
          style={{ marginBottom: 10 }}
          onClick={() => setShowScoreInfo((v) => !v)}
        >
          {showScoreInfo ? 'Ẩn' : 'ℹ️ Cách tính điểm Aptis'}
        </button>
        {showScoreInfo ? (
          <div className="why" style={{ marginBottom: 12 }}>
            Aptis ESOL General chấm 4 kỹ năng Nghe/Đọc/Viết/Nói, mỗi kỹ năng 0–50 điểm, cộng lại
            tối đa 200 điểm rồi quy đổi ra bậc CEFR chung (A0–C) theo mốc điểm thấp nhất của từng
            kỹ năng trong 4 kỹ năng đó. Ngữ pháp và Từ vựng là phần luyện thêm, không tính vào bậc
            CEFR. Viết và Nói do AI/giám khảo chấm chủ quan nên app chỉ ước tính dựa trên điểm bạn
            nhập lại sau khi nhờ AI chấm.
          </div>
        ) : null}
        <button type="button" className="btn" onClick={() => goTab('mock')}>
          Kiểm tra ngay
        </button>
        <br />
        {state.hist.length ? (
          state.hist.map((h, idx) => {
            const isQuick = Boolean(h.mockId) && h.mockId !== 'full';
            const t = total(h);
            const r = rank(h);
            const rawAuto = (['g', 'r', 'l'] as SkillCode[]).reduce(
              (acc, k) => {
                const m = h.sum[k];
                if (m) {
                  acc[0] += m[0];
                  acc[1] += m[1];
                }
                return acc;
              },
              [0, 0] as [number, number]
            );
            return (
              <button
                key={idx}
                type="button"
                className="card"
                onClick={() => openHistory(h)}
              >
                <span className="grow">
                  <b>{h.n}</b>
                  <div className="m">{h.at || h.d}</div>
                </span>
                {!onlyG(h) && !isQuick ? <span className="lv">{r || 'Chờ điểm'}</span> : null}
                <span style={{ textAlign: 'right' }}>
                  {isQuick ? (
                    <>
                      <b style={{ fontSize: 22 }}>{rawAuto[1] ? rawAuto[0] : '–'}</b>
                      <span className="m">/{rawAuto[1]}</span>
                    </>
                  ) : (
                    <>
                      <b style={{ fontSize: 22 }}>{t.v ?? '–'}</b>
                      <span className="m">/{t.max}</span>
                      {t.wait ? <div className="m">tạm tính</div> : null}
                    </>
                  )}
                </span>
              </button>
            );
          })
        ) : (
          <div className="card m">Chưa có lần kiểm tra nào.</div>
        )}
      </>
    );
  };

  const tabIndex = (['home', 'mock', 'res'] as const).indexOf(tab);

  return (
    <>
      <main id="app">
        <FontSizeControl />
        {run ? (
          run.done ? (
            <ResultView
              run={run}
              hist={state.hist}
              onOpenHistory={openHistory}
              onGoResults={() => goTab('res')}
              onUpdateScore={onUpdateScore}
            />
          ) : (
            <Runner
              run={run}
              onUpdate={(next) => {
                saveActiveSession(next);
                setRun(next);
              }}
              onNextSection={handleNextSection}
              onQuit={() => {
                clearActiveSession();
                setRun(null);
              }}
            />
          )
        ) : tab === 'home' ? (
          renderHome()
        ) : tab === 'mock' ? (
          renderMock()
        ) : (
          renderResults()
        )}
      </main>

      {!run ? (
        <nav className="bottom-nav">
          <div style={{ '--ix': tabIndex } as React.CSSProperties}>
            <i className="ind" />
            {(
              [
                ['home', '◉', 'Kỹ năng'],
                ['mock', '◷', 'Thi thử'],
                ['res', '★', 'Kết quả'],
              ] as const
            ).map(([id, ico, label]) => (
              <button
                key={id}
                type="button"
                aria-current={tab === id}
                onClick={() => goTab(id)}
              >
                <b>{ico}</b>
                {label}
              </button>
            ))}
          </div>
        </nav>
      ) : null}
    </>
  );
};
