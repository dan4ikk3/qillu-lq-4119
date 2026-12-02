import type { Choice, DialogueNode, Mood, Tone } from '../data/types';
import { SPEAKERS } from '../data/dialogue';
import { escapeHtml, formatText, plainText } from './dom';

export interface UiChoice {
  choice: Choice;
  index: number;
  locked: boolean;
}

export interface DialogueCallbacks {
  onChoice: (choice: Choice) => void;
  onContinue: () => void;
  onReplay: () => void;
  onType?: () => void;
}

const MOOD_LABELS: Record<Mood, string> = {
  neutral: 'сдержана',
  guarded: 'закрыта',
  tired: 'устала',
  cold: 'холодна',
  angry: 'на грани',
  soft: 'мягче',
  sad: 'устало',
  defiant: 'не уступает',
  afraid: 'боится',
};

const TONE_LABELS: Record<Tone, string> = {
  cold: 'ХОЛОДНО',
  warm: 'ЭМПАТИЯ',
  pressure: 'ДАВЛЕНИЕ',
  legal: 'ПРОЦЕДУРА',
  neutral: 'НЕЙТРАЛЬНО',
};

export class DialogueUI {
  private root: HTMLElement;
  private speakerEl: HTMLElement;
  private moodEl: HTMLElement;
  private cueEl: HTMLElement;
  private textEl: HTMLElement;
  private choicesEl: HTMLElement;
  private continueBtn: HTMLButtonElement;
  private replayBtn: HTMLButtonElement;
  private hintEl: HTMLElement;
  private callbacks: DialogueCallbacks;
  private typing = false;
  private typedEl: HTMLElement | null = null;
  private caretEl: HTMLElement | null = null;
  private typeTimer = 0;
  private fullText = '';
  private node: DialogueNode | null = null;
  private currentChoices: UiChoice[] = [];
  private speed: 'slow' | 'normal' | 'fast' | 'instant' = 'normal';
  private reduced = false;
  private onTypingDone: (() => void) | null = null;

  constructor(root: HTMLElement, callbacks: DialogueCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.speakerEl = root.querySelector('.dlg-speaker') as HTMLElement;
    this.moodEl = root.querySelector('.dlg-mood') as HTMLElement;
    this.cueEl = root.querySelector('.dlg-cue') as HTMLElement;
    this.textEl = root.querySelector('.dlg-text') as HTMLElement;
    this.choicesEl = root.querySelector('.choices') as HTMLElement;
    this.continueBtn = root.querySelector('.continue') as HTMLButtonElement;
    this.replayBtn = root.querySelector('.dlg-audio') as HTMLButtonElement;
    this.hintEl = root.querySelector('.dlg-hint') as HTMLElement;

    this.continueBtn.addEventListener('click', () => {
      if (this.typing) this.finishTyping();
      else this.callbacks.onContinue();
    });
    this.replayBtn.addEventListener('click', () => this.callbacks.onReplay());

    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented) return;
      if (document.querySelector('.modal-backdrop, .ending-screen, .title-screen:not(.is-leaving)')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        if (this.typing) {
          e.preventDefault();
          this.finishTyping();
        } else if (!this.node?.choices?.length) {
          e.preventDefault();
          this.callbacks.onContinue();
        }
      } else if (/^[1-9]$/.test(e.key)) {
        const b = this.choicesEl.querySelector<HTMLButtonElement>(
          'button.choice:not([disabled])[data-index="' + (Number(e.key) - 1) + '"]',
        );
        if (b) {
          e.preventDefault();
          b.click();
        }
      }
    });
  }

  isTyping(): boolean {
    return this.typing;
  }

  setSpeed(speed: 'slow' | 'normal' | 'fast' | 'instant'): void {
    this.speed = speed;
  }

  setReduced(reduced: boolean): void {
    this.reduced = reduced;
  }

  setVisible(visible: boolean): void {
    this.root.classList.toggle('is-hidden', !visible);
  }

  show(node: DialogueNode, choices: UiChoice[]): void {
    this.node = node;
    this.fullText = node.text;
    this.currentChoices = choices;
    this.choicesEl.innerHTML = '';
    this.continueBtn.classList.add('is-hidden');
    this.hintEl.classList.add('is-hidden');
    this.choicesEl.classList.add('is-hidden');

    this.speakerEl.className = 'dlg-speaker ' + node.speaker;
    this.speakerEl.innerHTML =
      '<span class="pip"></span><span>' + escapeHtml(SPEAKERS[node.speaker] ?? '') + '</span>';
    this.moodEl.textContent = node.speaker === 'andre' && node.mood ? MOOD_LABELS[node.mood] : '';
    this.cueEl.textContent = node.cue ?? '';
    this.cueEl.classList.toggle('is-hidden', !node.cue);

    this.root.scrollTop = 0;
    this.startTyping(node.text, () => {
      if (choices.length) this.renderChoices(choices);
      else {
        this.continueBtn.classList.remove('is-hidden');
        this.continueBtn.innerHTML = node.ending
          ? 'ЗАВЕРШИТЬ <span class="arrow">→</span>'
          : 'ПРОДОЛЖИТЬ <span class="arrow">→</span>';
        this.hintEl.classList.remove('is-hidden');
      }
    });
  }

  replay(): void {
    if (!this.node) return;
    if (this.typing) this.finishTyping();
    const choices = this.currentChoices;
    this.choicesEl.classList.add('is-hidden');
    this.continueBtn.classList.add('is-hidden');
    this.hintEl.classList.add('is-hidden');
    this.root.scrollTop = 0;
    this.startTyping(this.fullText, () => {
      if (choices.length) this.renderChoices(choices);
      else {
        this.continueBtn.classList.remove('is-hidden');
        this.continueBtn.innerHTML = this.node?.ending
          ? 'ЗАВЕРШИТЬ <span class="arrow">→</span>'
          : 'ПРОДОЛЖИТЬ <span class="arrow">→</span>';
        this.hintEl.classList.remove('is-hidden');
      }
    });
  }

  private renderChoices(choices: UiChoice[]): void {
    this.choicesEl.classList.remove('is-hidden');
    this.choicesEl.innerHTML = '';
    choices.forEach(({ choice, index, locked }) => {
      const tone = choice.tone ?? 'neutral';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.dataset.tone = tone;
      btn.dataset.index = String(index);
      btn.disabled = locked;
      const tag = choice.tag ?? TONE_LABELS[tone];
      btn.innerHTML =
        '<span class="num">' + (index + 1) + '</span>' +
        '<span class="tag">' + escapeHtml(tag) + '</span>' +
        '<span class="txt">' + formatText(choice.text) + '</span>' +
        (locked && choice.lockHint
          ? '<span class="lock">' + escapeHtml(choice.lockHint) + '</span>'
          : '');
      btn.addEventListener('click', () => {
        if (locked) return;
        this.callbacks.onChoice(choice);
      });
      this.choicesEl.appendChild(btn);
    });
    this.root.scrollTop = 0;
  }

  private startTyping(text: string, done: () => void): void {
    window.clearTimeout(this.typeTimer);
    this.typing = true;
    const plain = plainText(text);
    const instant = this.speed === 'instant' || this.reduced;
    this.textEl.innerHTML = '<span class="typed"></span><span class="caret"></span>';
    this.typedEl = this.textEl.querySelector('.typed');
    this.caretEl = this.textEl.querySelector('.caret');
    if (!this.typedEl) return;

    if (instant) {
      this.typedEl.innerHTML = formatText(text);
      this.typing = false;
      this.caretEl?.remove();
      done();
      return;
    }

    const base = this.speed === 'slow' ? 30 : this.speed === 'fast' ? 8 : 15;
    let i = 0;
    const step = (): void => {
      if (!this.typing) return;
      if (i >= plain.length) {
        this.finishTyping();
        return;
      }
      const ch = plain[i] ?? '';
      i += 1;
      if (this.typedEl) this.typedEl.textContent = plain.slice(0, i);
      if (ch.trim()) this.callbacks.onType?.();
      const delay = /[,.!?;:—]$/.test(ch) ? base + 55 : ch === '\n' ? base + 20 : base;
      this.typeTimer = window.setTimeout(step, delay);
    };
    this.onTypingDone = () => done();
    step();
  }

  finishTyping(): void {
    if (!this.typing) return;
    this.typing = false;
    window.clearTimeout(this.typeTimer);
    if (this.typedEl) this.typedEl.innerHTML = formatText(this.fullText);
    this.caretEl?.remove();
    const cb = this.onTypingDone;
    this.onTypingDone = null;
    cb?.();
  }

  setAudioState(kind: 'idle' | 'playing' | 'muted'): void {
    this.replayBtn.classList.toggle('is-playing', kind === 'playing');
    const label = this.replayBtn.querySelector('.audio-label');
    if (label) {
      label.textContent = kind === 'muted' ? 'БЕЗ ГОЛОСА' : kind === 'playing' ? 'ЗВУЧИТ' : 'ПОВТОРИТЬ';
    }
    const wave = this.replayBtn.querySelector('.wave');
    if (wave) wave.classList.toggle('is-hidden', kind !== 'playing');
  }
}