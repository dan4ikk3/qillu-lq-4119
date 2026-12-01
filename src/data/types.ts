export type Speaker = 'agent' | 'andre' | 'narrator' | 'system';

export type Mood =
  | 'neutral'
  | 'guarded'
  | 'tired'
  | 'cold'
  | 'angry'
  | 'soft'
  | 'sad'
  | 'defiant'
  | 'afraid';

export type Tone = 'cold' | 'warm' | 'pressure' | 'legal' | 'neutral';

export type SceneEffect =
  | 'flicker'
  | 'shake'
  | 'blood'
  | 'stamp'
  | 'blackout'
  | 'pulse'
  | 'siren';

export type EndingId = 'recommend' | 'block' | 'conditional';

export interface Requirement {
  flags?: string[];
  notFlags?: string[];
  examined?: string[];
  pages?: string[];
  trustMin?: number;
  pressureMin?: number;
  anyFlags?: string[];
}

export interface Choice {
  /** Stable id, used to remember one-time choices. */
  id?: string;
  text: string;
  next: string;
  tone?: Tone;
  /** Short tag shown above the choice, e.g. «ПРОШЛОЕ» or «ДАВЛЕНИЕ». */
  tag?: string;
  requires?: Requirement;
  /** Shown when the choice is locked. */
  lockHint?: string;
  sets?: string[];
  trust?: number;
  pressure?: number;
  unlock?: string[];
  effect?: SceneEffect;
  /** Hide after it has been used once. */
  once?: boolean;
}

export interface DialogueNode {
  id: string;
  speaker: Speaker;
  /** Paragraphs separated by \n\n. Supports **bold** and *italic*. */
  text: string;
  mood?: Mood;
  next?: string;
  choices?: Choice[];
  /** Runs once when the node is entered. */
  sets?: string[];
  unlock?: string[];
  trust?: number;
  pressure?: number;
  effect?: SceneEffect;
  chapter?: string;
  clock?: string;
  /** Marks the final node of a route. */
  ending?: EndingId;
  /** Small line above the speaker, used for inner monologue / scene directions. */
  cue?: string;
}

export interface DialogueIndex {
  nodes: Record<string, DialogueNode>;
  start: string;
}