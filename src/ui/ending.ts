import type { GameState } from '../engine/state';
import type { EndingId } from '../data/types';
import { escapeHtml } from './dom';

interface EndingCopy {
  eyebrow: string;
  title: string;
  quote: string;
  summary: string;
  color: string;
}

const COPY: Record<EndingId, EndingCopy> = {
  recommend: {
    eyebrow: 'ФИНАЛ · РЕКОМЕНДАЦИЯ',
    title: 'РЕКОМЕНДАЦИЯ',
    quote: '«Я справлюсь. Но не так, как вы думаете».',
    summary:
      'Вы написали: рекомендую, с оговоркой. Она получила должность — и первое дело против собственного отдела. Выиграла. Вы не удивились. Система не стала лучше, но в ней появился человек, который не подписывает молча.',
    color: '#d99a45',
  },
  block: {
    eyebrow: 'ФИНАЛ · ОТКАЗ',
    title: 'ОТКАЗ',
    quote: '«Вы защищаете корпорацию от меня. Или меня от корпорации?»',
    summary:
      'Вы написали: не готова, слишком много рисков. Должность получил кто-то другой. Через год Андре уволилась. Вы не знаете, куда уехала. Иногда вы вспоминаете её последний взгляд — и не уверены, что поступили правильно.',
    color: '#d35b5b',
  },
  conditional: {
    eyebrow: 'ФИНАЛ · УСЛОВИЯ',
    title: 'УСЛОВИЯ',
    quote: '«Я не стану удобнее. Но я останусь собой».',
    summary:
      'Вы написали: рекомендую с условиями — медотсек, ограничение нагрузки, право остановить беседу. Она получила должность и собственный темп. Через год прислала пустой бланк с одной строчкой: «Спасибо. Я справляюсь».',
    color: '#77c79a',
  },
};

export interface EndingCallbacks {
  onDossier: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export class EndingUI {
  private root: HTMLElement;
  private callbacks: EndingCallbacks;

  constructor(root: HTMLElement, callbacks: EndingCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
  }

  show(state: GameState): void {
    const id = state.data.ending;
    if (!id) return;
    const copy = COPY[id];
    const evidence = ['photo', 'pills', 'pen', 'id', 'coin', 'mug', 'briefcase'].filter((o) => state.examined(o)).length;
    this.root.innerHTML =
      '<div class="ending-screen"><div class="ending-card">' +
      '<div class="ending-eyebrow">' + escapeHtml(copy.eyebrow) + '</div>' +
      '<h1 class="ending-title" style="color:' + copy.color + '">' + escapeHtml(copy.title) + '</h1>' +
      '<p class="ending-quote">' + escapeHtml(copy.quote) + '</p>' +
      '<p class="ending-summary">' + escapeHtml(copy.summary) + '</p>' +
      '<div class="ending-stats">' +
      '<div class="ending-stat"><b>' + (state.data.trust > 0 ? '+' : '') + state.data.trust + '</b><span>Доверие</span></div>' +
      '<div class="ending-stat"><b>' + state.data.pressure + '</b><span>Давление</span></div>' +
      '<div class="ending-stat"><b>' + evidence + ' / 7</b><span>Предметов осмотрено</span></div>' +
      '</div>' +
      '<div class="ending-actions">' +
      '<button class="btn btn-primary" type="button" data-end-dossier>Открыть досье</button>' +
      '<button class="btn btn-ghost" type="button" data-end-title>К титрам</button>' +
      '<button class="btn btn-danger" type="button" data-end-restart>Пройти заново</button>' +
      '</div>' +
      '<div class="ending-note">LQ-4119 · ' + (state.data.clock || '03:40') + ' · QILLU INTERNAL</div>' +
      '</div></div>';
    this.root.querySelector('[data-end-dossier]')?.addEventListener('click', () => this.callbacks.onDossier());
    this.root.querySelector('[data-end-title]')?.addEventListener('click', () => this.callbacks.onTitle());
    this.root.querySelector('[data-end-restart]')?.addEventListener('click', () => this.callbacks.onRestart());
  }

  hide(): void {
    this.root.innerHTML = '';
  }
}
