import type { GameState } from '../engine/state';

export interface HudCallbacks {
  onDossier: () => void;
  onMenu: () => void;
  onSound: () => void;
}

export class HudUI {
  private root: HTMLElement;
  private chapterEl: HTMLElement;
  private clockEl: HTMLElement;
  private badge: HTMLElement;
  private soundBtn: HTMLButtonElement;
  private dossierBtn: HTMLButtonElement;

  constructor(root: HTMLElement, callbacks: HudCallbacks) {
    this.root = root;
    this.chapterEl = root.querySelector('.chapter') as HTMLElement;
    this.clockEl = root.querySelector('.hud-clock') as HTMLElement;
    this.badge = root.querySelector('.hud-btn .badge') as HTMLElement;
    this.soundBtn = root.querySelector('[data-hud-sound]') as HTMLButtonElement;
    this.dossierBtn = root.querySelector('[data-hud-dossier]') as HTMLButtonElement;
    root.querySelector('[data-hud-dossier]')?.addEventListener('click', callbacks.onDossier);
    root.querySelector('[data-hud-menu]')?.addEventListener('click', callbacks.onMenu);
    this.soundBtn.addEventListener('click', callbacks.onSound);
  }

  setVisible(visible: boolean): void {
    this.root.classList.toggle('is-hidden', !visible);
  }

  update(state: GameState): void {
    this.clockEl.textContent = state.data.clock;
    document.querySelectorAll('.room-clock').forEach((el) => {
      el.textContent = state.data.clock;
    });
  }

  setChapter(chapter: string): void {
    this.chapterEl.dataset.fallback = chapter;
    this.chapterEl.textContent = chapter;
  }

  setDossierBadge(count: number): void {
    this.badge.textContent = count > 0 ? String(count) : '';
    this.badge.classList.toggle('is-hidden', count <= 0);
    this.dossierBtn.classList.toggle('pulse', count > 0);
  }

  setMuted(muted: boolean): void {
    this.soundBtn.classList.toggle('is-muted', muted);
    this.soundBtn.innerHTML = muted
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/></svg><span class="label">Звук выкл</span>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/></svg><span class="label">Звук</span>';
  }

  toastDossier(added: string[]): void {
    const n = added.length;
    this.dossierBtn.classList.remove('pulse');
    void this.dossierBtn.offsetWidth;
    this.dossierBtn.classList.add('pulse');
    this.setDossierBadge(n);
    if (n > 0) {
      const names = added.slice(0, 2).join(', ');
      window.dispatchEvent(new CustomEvent('lq-toast', { detail: { text: 'Досье · добавлено: ' + names } }));
    }
  }
}