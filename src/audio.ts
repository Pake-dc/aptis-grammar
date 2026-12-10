import { words } from './scoring';
import type {
  AnyItemData,
  ListeningP1Item,
  ListeningP2Item,
  ListeningP3Item,
  ListeningP4Item,
  PartCode,
} from './types';

export type AudioLine = [number, string, string];

export function getLines(t: PartCode, d: AnyItemData): AudioLine[] {
  if (t === 'l2') {
    return (d as ListeningP2Item).sp.map((s, i) => [i, `Person ${'ABCD'[i]}`, s]);
  }
  if (t === 'l3') {
    return (d as ListeningP3Item).d.map(([who, s]) => [
      who === 'M' ? 0 : 1,
      who === 'M' ? 'Man' : 'Woman',
      s,
    ]);
  }
  if (t === 'l1') {
    const p1 = d as ListeningP1Item;
    return p1.script ? [[1, '', p1.script]] : [];
  }
  if (t === 'l4') {
    const p4 = d as ListeningP4Item;
    return p4.script ? [[1, '', p4.script]] : [];
  }
  return [];
}

export function estimateSecs(t: PartCode, d: AnyItemData): number {
  const ls = getLines(t, d);
  if (!ls.length) return 0;
  return Math.ceil(words(ls.map((l) => l[2]).join(' ')) / 2.4);
}

export function mmss(v: number): string {
  const s = Math.max(0, Math.floor(v));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export class AudioController {
  private timer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  public activeKey: string | null = null;

  stop(onReset?: () => void): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.activeKey = null;
    onReset?.();
  }

  play(
    key: string,
    t: PartCode,
    d: AnyItemData,
    onTick: (sec: number, dur: number) => void,
    onEnd: () => void,
    onError: (msg: string) => void
  ): void {
    if (this.activeKey === key) {
      this.stop(onEnd);
      return;
    }
    this.stop();
    this.activeKey = key;

    const audioPath = (d as { audio?: string }).audio;
    if (audioPath) {
      const el = new Audio(`./data/${audioPath}`);
      this.audioEl = el;
      el.ontimeupdate = () => onTick(el.currentTime, el.duration || 1);
      el.onended = () => this.stop(onEnd);
      el.onerror = () => {
        this.stop();
        onError('Không phát được file âm thanh');
      };
      el.play().catch(() => {
        this.stop();
        onError('Trình duyệt chặn tự phát âm thanh');
      });
      return;
    }

    if (!('speechSynthesis' in window)) {
      this.activeKey = null;
      onError('Trình duyệt này không hỗ trợ giọng đọc');
      return;
    }

    const ls = getLines(t, d);
    if (!ls.length) {
      this.activeKey = null;
      onError('Chưa có file nghe');
      return;
    }

    const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
    const dur = estimateSecs(t, d);

    ls.forEach(([who, name, s], idx) => {
      const u = new SpeechSynthesisUtterance((t === 'l2' ? `${name}. ` : '') + s);
      u.lang = 'en-GB';
      u.rate = 0.95;
      if (voices.length) u.voice = voices[who % voices.length];
      u.pitch = who % 2 ? 1.2 : 0.85;
      if (idx === ls.length - 1) {
        u.onend = () => {
          if (this.activeKey === key) {
            this.stop(onEnd);
          }
        };
      }
      window.speechSynthesis.speak(u);
    });

    const t0 = Date.now();
    this.timer = window.setInterval(() => {
      if (this.activeKey !== key) return;
      const elapsed = Math.min(dur, (Date.now() - t0) / 1000);
      onTick(elapsed, dur);
    }, 250);
  }
}

export const audioCtrl = new AudioController();
