import { findItemById } from './data';
import type { ActiveSession, RunSection, RunState, UserState } from './types';

const STATE_KEY = 'aptis_v2';
const ACTIVE_KEY = 'aptis_active_v1';

export function today(): string {
  return new Date().toLocaleDateString('sv');
}

export function loadState(): UserState {
  const def: UserState = { hist: [], done: {}, ratio: 30, lastPos: {} };
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      return { ...def, ...JSON.parse(raw) };
    }
    const legacy = localStorage.getItem('aptis_v1');
    if (legacy) {
      const parsed = JSON.parse(legacy);
      return {
        hist: Array.isArray(parsed.hist) ? parsed.hist.filter((h: { items?: Array<{ id?: string }> }) => h.items?.every((i) => i.id)) : [],
        done: parsed.done || {},
        ratio: typeof parsed.ratio === 'number' ? parsed.ratio : 30,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return def;
}

export function saveState(state: UserState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function saveActiveSession(run: RunState | null): void {
  try {
    if (!run || run.done) {
      localStorage.removeItem(ACTIVE_KEY);
      return;
    }
    const payload: ActiveSession = {
      name: run.name,
      s: run.s,
      i: run.i,
      end: run.end,
      t0: run.t0,
      tAll: run.tAll,
      mock: run.mock,
      key: run.key,
      mockId: run.mockId,
      secs: run.secs.map((sec) => ({
        k: sec.k,
        min: sec.min,
        items: sec.items.map((it) => ({
          t: it.t,
          id: it.d.id,
          a: it.a,
          ord: it.ord,
          placed: it.placed,
          checked: it.checked,
          plays: it.plays,
        })),
      })),
    };
    localStorage.setItem(ACTIVE_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

export function clearActiveSession(): void {
  try {
    localStorage.removeItem(ACTIVE_KEY);
  } catch {
    // ignore
  }
}

export async function restoreActiveSession(): Promise<RunState | null> {
  try {
    const raw = localStorage.getItem(ACTIVE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as ActiveSession;
    const secs: RunSection[] = [];
    for (const sec of saved.secs) {
      const items = [];
      for (const it of sec.items) {
        const d = await findItemById(it.t, it.id);
        if (!d) return null;
        items.push({
          t: it.t,
          d,
          a: it.a || {},
          ord: it.ord,
          placed: it.placed,
          checked: it.checked,
          plays: it.plays,
        });
      }
      secs.push({ k: sec.k, min: sec.min, items });
    }
    if (!secs.length || !secs[saved.s]) return null;
    return {
      name: saved.name,
      secs,
      s: saved.s,
      i: Math.min(saved.i, secs[saved.s].items.length - 1),
      end: saved.end,
      t0: saved.t0,
      tAll: saved.tAll,
      done: false,
      mock: saved.mock,
      key: saved.key,
      mockId: saved.mockId,
      pend: [],
      sum: {},
    };
  } catch {
    return null;
  }
}
