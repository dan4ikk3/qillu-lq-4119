import type { EndingId, Mood, Requirement } from '../data/types';
import { dialogue } from '../data/dialogue';
import { DOSSIER_PAGES } from '../data/dossier';

const SAVE_KEY = 'lq4119.save.v1';
const SAVE_VERSION = 1;

export interface LogEntry {
  speaker: string;
  text: string;
}

export interface SaveState {
  version: number;
  nodeId: string;
  flags: string[];
  examined: string[];
  pages: string[];
  trust: number;
  pressure: number;
  usedChoices: string[];
  usedHooks: string[];
  seen: string[];
  history: LogEntry[];
  ending: EndingId | null;
  startedAt: number;
  clock: string;
  hook: string | null;
  hookReturn: string | null;
}

export interface Settings {
  muted: boolean;
  reducedMotion: boolean;
  textSpeed: 'slow' | 'normal' | 'fast' | 'instant';
  voice: boolean;
  parallax: boolean;
}

const SETTINGS_KEY = 'lq4119.settings.v1';

export function defaultSave(): SaveState {
  return {
    version: SAVE_VERSION,
    nodeId: dialogue.start,
    flags: [],
    examined: [],
    pages: DOSSIER_PAGES.filter((p) => p.unlockedByDefault).map((p) => p.id),
    trust: 0,
    pressure: 0,
    usedChoices: [],
    usedHooks: [],
    seen: [],
    history: [],
    ending: null,
    startedAt: Date.now(),
    clock: '02:14',
    hook: null,
    hookReturn: null,
  };
}

export function loadSave(): SaveState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SaveState;
    if (data.version !== SAVE_VERSION) return null;
    if (!dialogue.nodes[data.nodeId]) return null;
    return { ...defaultSave(), ...data };
  } catch {
    return null;
  }
}

export function saveGame(state: SaveState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    /* private mode / quota — the scene still works without autosave */
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

export function loadSettings(): Settings {
  const fallback: Settings = {
    muted: false,
    reducedMotion:
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches,
    textSpeed: 'normal',
    voice: true,
    parallax: false,
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return fallback;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

export class GameState {
  data: SaveState;
  private listeners = new Set<() => void>();

  constructor(data?: SaveState | null) {
    this.data = data ?? defaultSave();
  }

  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  hasFlag(flag: string): boolean {
    return this.data.flags.includes(flag);
  }

  hasAnyFlag(flags: string[]): boolean {
    return flags.some((f) => this.hasFlag(f));
  }

  topicCount(): number {
    const topics = ['origin_done', 'nt_done', 'qillu_done', 'health_known', 'family_known', 'hair_done', 'fear_done'];
    return topics.filter((f) => this.hasFlag(f)).length;
  }

  addFlags(flags: string[] | undefined): void {
    if (!flags?.length) return;
    for (const f of flags) {
      if (!this.data.flags.includes(f)) this.data.flags.push(f);
    }
    this.emit();
  }

  examined(id: string): boolean {
    return this.data.examined.includes(id);
  }

  markExamined(id: string): boolean {
    if (this.data.examined.includes(id)) return false;
    this.data.examined.push(id);
    this.emit();
    return true;
  }

  pageUnlocked(id: string): boolean {
    return this.data.pages.includes(id);
  }

  unlockPages(ids: string[] | undefined): string[] {
    if (!ids?.length) return [];
    const added: string[] = [];
    for (const id of ids) {
      if (!this.data.pages.includes(id)) {
        this.data.pages.push(id);
        added.push(id);
      }
    }
    if (added.length) this.emit();
    return added;
  }

  addTrust(n: number): void {
    if (!n) return;
    this.data.trust = Math.max(-6, Math.min(8, this.data.trust + n));
    this.emit();
  }

  addPressure(n: number): void {
    if (!n) return;
    this.data.pressure = Math.max(0, Math.min(8, this.data.pressure + n));
    this.emit();
  }

  meets(req?: Requirement): boolean {
    if (!req) return true;
    if (req.flags && !req.flags.every((f) => this.hasFlag(f))) return false;
    if (req.notFlags && req.notFlags.some((f) => this.hasFlag(f))) return false;
    if (req.anyFlags && !req.anyFlags.some((f) => this.hasFlag(f))) return false;
    if (req.examined && !req.examined.every((o) => this.examined(o))) return false;
    if (req.pages && !req.pages.every((p) => this.pageUnlocked(p))) return false;
    if (req.trustMin !== undefined && this.data.trust < req.trustMin) return false;
    if (req.pressureMin !== undefined && this.data.pressure < req.pressureMin) return false;
    return true;
  }

  mood(): Mood {
    if (this.data.pressure >= 5 && this.data.trust <= 0) return 'defiant';
    if (this.data.trust >= 4) return 'soft';
    if (this.hasFlag('wound_ignored')) return 'cold';
    if (this.data.pressure >= 3) return 'guarded';
    if (this.data.trust <= -2) return 'cold';
    return 'neutral';
  }

  trustLabel(): string {
    if (this.data.trust >= 5) return 'ОНА ВАМ ВЕРИТ';
    if (this.data.trust >= 2) return 'ОНА СЛУШАЕТ';
    if (this.data.trust <= -3) return 'ОНА ЗАКРЫЛАСЬ';
    if (this.data.pressure >= 4) return 'ОНА ДЕРЖИТ УДАР';
    return 'ОНА НАБЛЮДАЕТ';
  }

  log(speaker: string, text: string): void {
    this.data.history.push({ speaker, text });
    if (this.data.history.length > 140) this.data.history.shift();
    this.emit();
  }

  save(): void {
    saveGame(this.data);
  }
}