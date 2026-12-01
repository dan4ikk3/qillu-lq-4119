import type { DossierPage, DossierSection, DossierField, TimelineItem } from '../data/dossier';
import { DOSSIER_PAGES } from '../data/dossier';
import type { GameState } from '../engine/state';
import { escapeHtml, formatText } from './dom';
import { photoArt } from './photo';
import type { ModalManager } from './modal';
import type { AudioEngine } from '../engine/audio';

const HEADERS: Record<string, string> = {
  legal: '/assets/textures/header-legal-ink.png',
  invest: '/assets/textures/header-invest-ink.png',
  med: '/assets/textures/header-med-ink.png',
  court: '/assets/textures/header-court-ink.png',
};

function paragraphs(raw: string): string {
  return raw
    .split(/\n{2,}/)
    .map((p) => '<p class="doc-text">' + formatText(p).replace(/\n/g, '<br>') + '</p>')
    .join('');
}

function fieldHtml(f: DossierField, ok: boolean): string {
  return (
    '<div class="doc-field' + (ok ? '' : ' is-redacted') + '">' +
    '<label>' + escapeHtml(f.label) + '</label>' +
    '<span class="v">' + (ok ? formatText(f.value) : '████████████') + '</span>' +
    '</div>'
  );
}

function timelineHtml(items: TimelineItem[], s: GameState): string {
  const rows = items
    .filter((i) => !i.unlock || s.meets(i.unlock))
    .map(
      (i) =>
        '<div class="doc-tl-item"><div class="d">' + escapeHtml(i.date) + '</div><div class="t">' +
        formatText(i.text) + '</div></div>',
    )
    .join('');
  return '<div class="doc-timeline">' + rows + '</div>';
}

function sectionHtml(sec: DossierSection, s: GameState): string {
  if (sec.kind === 'text' && sec.unlock && !s.meets(sec.unlock)) return '';
  switch (sec.kind) {
    case 'fields': {
      const fields = sec.fields
        .map((f) => fieldHtml(f, !f.unlock || s.meets(f.unlock)))
        .join('');
      return (
        (sec.title ? '<div class="doc-section-title">' + escapeHtml(sec.title) + '</div>' : '') +
        '<div class="doc-fields">' + fields + '</div>'
      );
    }
    case 'text':
      return (
        (sec.title ? '<div class="doc-section-title">' + escapeHtml(sec.title) + '</div>' : '') +
        paragraphs(sec.body)
      );
    case 'quote':
      return (
        '<blockquote class="doc-quote">' + formatText(sec.text) +
        (sec.source ? '<cite>' + escapeHtml(sec.source) + '</cite>' : '') +
        '</blockquote>'
      );
    case 'note':
      return (
        '<aside class="doc-note"><label>' + escapeHtml(sec.label ?? 'ПОМЕТКА') + '</label>' +
        formatText(sec.text) + '</aside>'
      );
    case 'list':
      return (
        (sec.title ? '<div class="doc-section-title">' + escapeHtml(sec.title) + '</div>' : '') +
        '<ul class="doc-list">' + sec.items.map((i) => '<li>' + formatText(i) + '</li>').join('') + '</ul>'
      );
    case 'timeline':
      return (
        (sec.title ? '<div class="doc-section-title">' + escapeHtml(sec.title) + '</div>' : '') +
        timelineHtml(sec.items, s)
      );
    case 'photo':
      return (
        '<div class="doc-photo' + (sec.variant === 'academy' ? ' wide' : '') + '">' +
        photoArt(sec.variant) +
        '<span>' + escapeHtml(sec.caption) + '</span></div>'
      );
    case 'stamp':
      return (
        '<div class="doc-stamp ' + (sec.color === 'red' ? 'red' : sec.color === 'green' ? 'green' : '') + '">' +
        escapeHtml(sec.text) +
        (sec.sub ? '<small>' + escapeHtml(sec.sub) + '</small>' : '') +
        '</div>'
      );
    case 'meter': {
      const pct = Math.max(0, Math.min(100, (sec.value / sec.max) * 100));
      return (
        '<div class="doc-meter"><div class="m-top"><span>' + escapeHtml(sec.label) + '</span><span>' +
        escapeHtml(sec.hint) + '</span></div><div class="bar"><i style="width:' + pct.toFixed(1) +
        '%"></i></div></div>'
      );
    }
    default:
      return '';
  }
}

export class DossierUI {
  private modal: ModalManager;
  private state: GameState;
  private audio: AudioEngine;
  private activeId = 'cover';
  private newPages = new Set<string>();
  private rootEl: HTMLElement | null = null;

  constructor(modal: ModalManager, state: GameState, audio: AudioEngine) {
    this.modal = modal;
    this.state = state;
    this.audio = audio;
  }

  noteUnlocked(ids: string[]): void {
    for (const id of ids) this.newPages.add(id);
    if (this.rootEl) this.renderNav();
  }

  markUpdated(pageId: string): void {
    this.newPages.add(pageId);
    if (this.rootEl) this.renderNav();
  }

  unreadCount(): number {
    return this.newPages.size;
  }

  open(pageId?: string): void {
    if (pageId) this.activeId = pageId;
    const page = DOSSIER_PAGES.find((p) => p.id === this.activeId) ?? DOSSIER_PAGES[0];
    if (!page) return;
    if (!page.unlockedByDefault && page.unlock && !this.state.meets(page.unlock)) {
      // Оставляем возможность открыть закрытую страницу и увидеть подсказку.
    }
    this.newPages.clear();
    const el = document.createElement('div');
    el.className = 'dossier';
    el.innerHTML =
      '<nav class="dossier-nav" aria-label="Страницы досье">' +
      '<div class="dossier-nav-brand"><img src="/assets/textures/qillu-mark.png" alt="">' +
      '<div><b>ЛИЧНОЕ ДЕЛО</b><span>LQ-4119 · ДСП</span></div></div>' +
      '<div class="dossier-nav-title">РАЗДЕЛЫ</div>' +
      '<div class="page-tabs" role="tablist"></div>' +
      '<div class="dossier-nav-foot">ИЗЪЯТО: <b>01.12.3026</b><br>АГЕНТ: <b>СУ СБ</b><br>ДОПУСК: <b>К</b><br><br>Страницы открываются по мере получения оснований.</div>' +
      '</nav>' +
      '<section class="dossier-book" aria-live="polite"></section>' +
      '<button class="modal-close" type="button" aria-label="Закрыть">×</button>';
    this.rootEl = el;
    this.renderNav();
    this.renderPage(page);
    this.modal.open(el, () => {
      this.audio.close();
      this.rootEl = null;
    });
    this.audio.open();
    el.querySelector('.modal-close')?.addEventListener('click', () => this.modal.close());

    el.addEventListener('click', (e) => {
      const tab = (e.target as HTMLElement).closest<HTMLElement>('.page-tab');
      if (tab?.dataset.page) {
        this.activeId = tab.dataset.page;
        const p = DOSSIER_PAGES.find((x) => x.id === this.activeId);
        if (p) {
          this.audio.click();
          this.renderPage(p);
        }
      }
    });
  }

  private renderNav(): void {
    if (!this.rootEl) return;
    const wrap = this.rootEl.querySelector('.page-tabs');
    if (!wrap) return;
    wrap.innerHTML = DOSSIER_PAGES.map((p) => {
      const locked = !!p.unlock && !this.state.meets(p.unlock) && !p.unlockedByDefault;
      const active = p.id === this.activeId;
      return (
        '<button class="page-tab' + (active ? ' is-active' : '') + (locked ? ' is-locked' : '') +
        '" role="tab" aria-selected="' + active + '" data-page="' + p.id + '">' +
        '<span class="n">' + p.number + '</span><span class="t">' + escapeHtml(p.title) + '</span>' +
        (this.newPages.has(p.id) ? '<span class="new"></span>' : '') +
        '</button>'
      );
    }).join('');
  }

  private renderPage(page: DossierPage): void {
    if (!this.rootEl) return;
    const book = this.rootEl.querySelector<HTMLElement>('.dossier-book');
    if (!book) return;
    const index = DOSSIER_PAGES.findIndex((p) => p.id === page.id);
    const locked = !!page.unlock && !this.state.meets(page.unlock) && !page.unlockedByDefault;
    const sections = locked ? '' : page.render(this.state).map((s) => sectionHtml(s, this.state)).join('');
    const lockedBlock = locked
      ? '<div class="locked-block"><div class="lock-icon"><span>◈</span></div><h3>Доступ ограничен</h3>' +
        '<p>Эта страница ещё не имеет достаточных оснований. Продолжите разговор или осмотрите предметы на столе.</p>' +
        '<div class="hint">' + escapeHtml(page.hint ?? 'Нужны дополнительные материалы.') + '</div></div>'
      : '';

    book.innerHTML =
      '<div class="dossier-page' + (locked ? ' is-locked' : '') + '">' +
      '<div class="dossier-head"><img src="' + HEADERS[page.header] + '" alt="Бланк Qillu"></div>' +
      '<div class="dossier-scroll">' +
      '<div class="dossier-stamp-code">LQ-4119 / ' + page.number + '</div>' +
      (locked ? '' : '<h2 class="dossier-doc-title">' + escapeHtml(page.title) + '</h2>' +
        '<div class="dossier-doc-sub">' + escapeHtml(page.subtitle) + '</div>' +
        '<div class="dossier-rule"></div>') +
      sections +
      lockedBlock +
      '</div>' +
      '<div class="dossier-footer"><span>QILLU · LQ-4119 · ' + page.number + ' / ' +
      String(DOSSIER_PAGES.length).padStart(2, '0') + '</span>' +
      '<div class="pager"><button type="button" data-prev aria-label="Предыдущая страница"' +
      (index === 0 ? ' disabled' : '') + '>←</button><button type="button" data-next aria-label="Следующая страница"' +
      (index === DOSSIER_PAGES.length - 1 ? ' disabled' : '') + '>→</button></div></div></div>';

    const prev = book.querySelector('[data-prev]');
    const next = book.querySelector('[data-next]');
    prev?.addEventListener('click', () => this.go(-1));
    next?.addEventListener('click', () => this.go(1));
    book.querySelector('.dossier-page')?.classList.add('is-flipping');
    this.renderNav();

    const scroll = book.querySelector('.dossier-scroll');
    if (scroll) scroll.scrollTop = 0;
  }

  private go(delta: number): void {
    const idx = DOSSIER_PAGES.findIndex((p) => p.id === this.activeId);
    const target = DOSSIER_PAGES[idx + delta];
    if (!target) return;
    this.activeId = target.id;
    this.audio.click();
    this.renderPage(target);
  }
}