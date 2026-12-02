import { escapeHtml } from './dom';

export interface TitleCallbacks {
  onStart: () => void;
  onContinue: () => void;
  onSettings: () => void;
}

export interface SaveSummary {
  hasSave: boolean;
  chapter: string;
  clock: string;
  trustLabel: string;
}

export class TitleUI {
  private root: HTMLElement;
  private callbacks: TitleCallbacks;

  constructor(root: HTMLElement, callbacks: TitleCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
  }

  show(summary: SaveSummary): void {
    this.root.classList.remove('is-leaving');
    this.root.innerHTML =
      '<div class="title-top"><span class="qillu-line">QILLU · СЛЕДСТВЕННОЕ УПРАВЛЕНИЕ</span>' +
      '<span>СЕКТОР QILLU · 01.12.3026</span></div>' +
      '<img class="title-mark" src="/assets/textures/qillu-mark.png" alt="">' +
      '<div class="title-inner">' +
      '<div class="title-eyebrow">ИНТЕРАКТИВНАЯ СЦЕНА · SPACE STATION 14 / LUST STATION</div>' +
      '<h1 class="title-h1">ДОПРОС<span>Личное дело LQ-4119 · Андре Люсайн</span></h1>' +
      '<p class="title-sub">Один стол. Одна лампа. Досье, в котором больше правды, чем в бумагах.<br>' +
      'До шести утра вы должны решить, рекомендовать ли её на должность.</p>' +
      '<div class="title-actions">' +
      (summary.hasSave
        ? '<button class="btn btn-primary" type="button" data-continue>Продолжить · ' +
          escapeHtml(summary.chapter) + ' · ' + escapeHtml(summary.clock) + '</button>' +
          '<button class="btn btn-ghost" type="button" data-start>Начать заново</button>'
        : '<button class="btn btn-primary" type="button" data-start>Начать допрос</button>') +
      '<button class="btn btn-ghost" type="button" data-settings>Настройки</button>' +
      '</div></div>' +
      '<div class="title-foot"><span>ФАНАТСКИЙ ПРОЕКТ · НЕ ЯВЛЯЕТСЯ ОФИЦИАЛЬНЫМ ПРОДУКТОМ QILLU / MAKURA GAMES</span>' +
      '<span class="warn">18+ · ПСИХОЛОГИЧЕСКОЕ ДАВЛЕНИЕ · УПОМИНАНИЯ КРОВИ И СМЕРТИ</span></div>';

    this.root.querySelector('[data-start]')?.addEventListener('click', this.callbacks.onStart);
    this.root.querySelector('[data-continue]')?.addEventListener('click', this.callbacks.onContinue);
    this.root.querySelector('[data-settings]')?.addEventListener('click', this.callbacks.onSettings);
  }

  hide(): void {
    this.root.classList.add('is-leaving');
    window.setTimeout(() => {
      if (this.root.classList.contains('is-leaving')) this.root.innerHTML = '';
    }, 700);
  }
}