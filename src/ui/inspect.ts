import type { SceneObject } from '../data/objects';
import type { GameState } from '../engine/state';
import type { AudioEngine } from '../engine/audio';
import type { ModalManager } from './modal';
import { escapeHtml, formatText } from './dom';
import { photoArt } from './photo';

export interface InspectCallbacks {
  onAsk: (obj: SceneObject) => void;
}

function visual(obj: SceneObject): string {
  if (obj.id === 'photo') {
    return '<div class="photo-card">' + photoArt('academy') + '</div>';
  }
  if (obj.id === 'dossier') {
    return (
      '<div class="folder-stack" style="--size:250">' +
      '<img class="f-paper" src="/assets/textures/folder-paper.png" alt="">' +
      '<img class="f-trim" src="/assets/textures/folder-trim.png" alt="">' +
      '<img class="f-base" src="/assets/textures/folder-base.png" alt="">' +
      '<span class="f-seal"></span></div>'
    );
  }
  return '<img src="/assets/textures/' + obj.asset + '" alt="' + escapeHtml(obj.name) + '">';
}

export class InspectUI {
  private modal: ModalManager;
  private state: GameState;
  private audio: AudioEngine;
  private callbacks: InspectCallbacks;

  constructor(modal: ModalManager, state: GameState, audio: AudioEngine, callbacks: InspectCallbacks) {
    this.modal = modal;
    this.state = state;
    this.audio = audio;
    this.callbacks = callbacks;
  }

  open(obj: SceneObject): void {
    const data = obj.inspect(this.state);
    const used = this.state.data.usedHooks.includes(obj.id);
    const el = document.createElement('div');
    el.className = 'inspect-card';
    el.innerHTML =
      '<div class="inspect-stage">' +
      '<div class="inspect-tag">ОБЪЕКТ <b>' + obj.id.toUpperCase() + '</b></div>' +
      '<div class="inspect-visual">' + visual(obj) + '</div>' +
      '<div class="inspect-scale">УВЕЛИЧЕНО · 1:' + (obj.id === 'photo' ? '1.4' : '3') + '</div>' +
      '</div>' +
      '<div class="inspect-body">' +
      '<button class="modal-close" type="button" aria-label="Закрыть">×</button>' +
      '<div class="inspect-crumb">СТОЛ · <b>ОСМОТР</b> · ' + escapeHtml(obj.short.toUpperCase()) + '</div>' +
      '<h2 class="inspect-title">' + escapeHtml(data.subtitle) + '</h2>' +
      '<div class="inspect-sub">' + escapeHtml(obj.name) + '</div>' +
      '<p class="inspect-text">' + formatText(data.body) + '</p>' +
      '<div class="inspect-fields">' +
      data.fields
        .map(
          (f) =>
            '<div class="inspect-field"><label>' + escapeHtml(f.label) + '</label><span>' +
            formatText(f.value) + '</span></div>',
        )
        .join('') +
      '</div>' +
      '<div class="inspect-analysis"><label>ЧТО ЭТО ЗНАЧИТ</label><p>' + formatText(data.analysis) + '</p></div>' +
      '<div class="inspect-actions">' +
      (obj.hook
        ? '<button class="btn btn-ghost" type="button" data-ask' + (used ? ' disabled' : '') + '>' +
          (used ? 'Вы уже спрашивали' : 'Спросить об этом') + '</button>'
        : '') +
      '<button class="btn btn-primary" type="button" data-close>Вернуть на стол</button>' +
      '</div>' +
      '<div class="inspect-scale" style="position:static;text-align:right;margin-top:10px">' +
      (this.state.examined(obj.id) ? 'ЗАПИСАНО В ДОСЬЕ' : 'НОВЫЙ ОБЪЕКТ') +
      '</div>' +
      '</div>';

    const close = (): void => {
      this.audio.close();
      this.modal.close();
    };
    el.querySelector('[data-close]')?.addEventListener('click', close);
    el.querySelector('.modal-close')?.addEventListener('click', close);
    const ask = el.querySelector<HTMLButtonElement>('[data-ask]');
    ask?.addEventListener('click', () => {
      if (used) return;
      this.audio.click();
      this.callbacks.onAsk(obj);
    });

    this.modal.open(el, () => this.audio.close());
    this.audio.open();
  }
}
