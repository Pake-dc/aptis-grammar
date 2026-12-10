import { PART_META, SKILL_NAMES } from './data';
import type {
  GrammarItem,
  HistoryEntry,
  ListeningP1Item,
  ListeningP2Item,
  ListeningP3Item,
  ReadingP1Item,
  ReadingP3Item,
  RunItem,
  RunSection,
  SkillCode,
  WritingSpeakingTask,
} from './types';

export const CUT: Partial<Record<SkillCode, number[]>> = {
  l: [8, 16, 24, 34, 42],
  r: [8, 16, 26, 38, 46],
  w: [6, 18, 26, 40, 48],
  s: [4, 16, 26, 41, 48],
};

export const LV = ['A0', 'A1', 'A2', 'B1', 'B2', 'C'] as const;

export function lvl(k: SkillCode, v: number): string {
  const c = CUT[k];
  return c ? LV[c.filter((x) => v >= x).length] : '';
}

export function grade(it: RunItem): [number, number] | null {
  const t = it.t;
  if (t === 'g' || t === 'l1') {
    const d = it.d as GrammarItem | ListeningP1Item;
    return [it.a[0] === d.a ? 1 : 0, 1];
  }
  if (t === 'r2') {
    const correct = it.ord ? it.ord.filter((v, i) => v === i).length : 0;
    return [correct, 5];
  }
  if (PART_META[t].k === 'w' || PART_META[t].k === 's') return null;
  if (t === 'r1') {
    const d = it.d as ReadingP1Item;
    return [d.i.filter((q, i) => it.a[i] === q.a).length, d.i.length];
  }
  const d = it.d as ReadingP3Item | ListeningP2Item | ListeningP3Item;
  return [d.q.filter((q, i) => it.a[i] === q.a).length, d.q.length];
}

export function total(h: HistoryEntry): { v: number | undefined; max: number; wait: boolean } {
  const ks = [...new Set([...(Object.keys(h.sc) as SkillCode[]), ...(h.pend || [])])];
  if (ks.length === 1) {
    const v = h.sc[ks[0]];
    return { v, max: 50, wait: v == null };
  }
  const four = ks.filter((k) => k !== 'g' && k !== 'v');
  return {
    v: four.reduce((a, k) => a + (h.sc[k] || 0), 0),
    max: four.length * 50,
    wait: four.some((k) => h.sc[k] == null),
  };
}

export function rank(h: HistoryEntry): string | null {
  const ks = [...new Set([...(Object.keys(h.sc) as SkillCode[]), ...(h.pend || [])])].filter(
    (k) => k !== 'g' && k !== 'v'
  );
  if (!ks.length || ks.some((k) => h.sc[k] == null) || (ks.length > 1 && ks.length < 4)) {
    return null;
  }
  const avg =
    ks.reduce((a, k) => a + LV.indexOf(lvl(k, h.sc[k]!) as (typeof LV)[number]), 0) / ks.length;
  return LV[Math.round(avg)];
}

export function onlyG(h: HistoryEntry): boolean {
  return !h.pend?.length && Object.keys(h.sc).every((k) => k === 'g' || k === 'v');
}

export function words(s: string): number {
  return (s.trim().match(/\S+/g) || []).length;
}

export function fields(it: RunItem): Array<[string, string, boolean?]> {
  const x = (it.d as WritingSpeakingTask).x;
  const p = it.t[1];
  const qs = x.filter((l) => /\?/.test(l) && !/^Example/i.test(l));
  if (p === '5') return [['Câu trả lời của bạn', 'viết theo hình']];
  if (p === '1') return qs.slice(0, 5).map((q) => [q, '1–5 từ', true]);
  if (p === '2') return [['Câu trả lời của bạn', '20–30 từ']];
  if (p === '3') return qs.slice(-3).map((q) => [q, '30–40 từ']);
  return [
    ['Email 1 · gửi bạn', 'khoảng 50 từ'],
    ['Email 2 · gửi quản lý', '120–150 từ'],
  ];
}

export function aiText(secs: RunSection[], k: SkillCode): string {
  const header = `Bạn là giám khảo Aptis ESOL General, kỹ năng ${SKILL_NAMES[k]}. Chấm theo thang 0–50, nêu bậc CEFR ước tính, lỗi sai, cách sửa và câu trả lời mẫu. Giải thích bằng tiếng Việt.${
    k === 's' ? ' Tôi sẽ trả lời từng câu bằng giọng nói, chờ tôi nói xong rồi mới chấm.' : ''
  }\n\n`;
  const body = secs
    .flatMap((s) => s.items)
    .filter((i) => PART_META[i.t].k === k)
    .map((i) => {
      const ws = i.d as WritingSpeakingTask;
      const ans =
        k === 'w'
          ? '\n\nBài làm của tôi:\n' +
            fields(i)
              .map(([l], j) => `${l}\n→ ${i.a[j] || '(bỏ trống)'}`)
              .join('\n')
          : '';
      return `== ${PART_META[i.t].n} ==\n${ws.x.join('\n')}${ans}`;
    })
    .join('\n\n');
  return header + body;
}
