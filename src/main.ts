import './styles/main.css';
import { dialogue } from './data/dialogue';
import { SCENE_OBJECTS, type SceneObject } from './data/objects';
import { DOSSIER_PAGES } from './data/dossier';
import type { Choice, DialogueNode, EndingId } from './data/types';
import { GameState, defaultSave, loadSave, loadSettings, saveSettings, clearSave, type Settings } from './engine/state';
import { AudioEngine } from './engine/audio';
import { Scene } from './engine/scene';
import { DialogueUI, type UiChoice } from './ui/dialogue';
import { DossierUI } from './ui/dossier';
import { InspectUI } from './ui/inspect';
import { MenuUI } from './ui/menu';
import { HudUI } from './ui/hud';
import { TitleUI } from './ui/title';
import { EndingUI } from './ui/ending';
import { ModalManager } from './ui/modal';
import { roomMarkup, tableMarkup, lampMarkup } from './scene/room';
import { escapeHtml, formatClock } from './ui/dom';
import { photoArt } from './ui/photo';
import { folderMarkup } from './ui/folder';

const app = document.getElementById('app');
if (!app) throw new Error('No #app');

app.innerHTML =
  '<div class="viewport" id="viewport">' +
  '<div class="world" id="world">' +
  '<div class="layer layer-back"><div class="wall-tex"></div>' + roomMarkup() + '</div>' +
  '<div class="layer layer-mid"></div>' +
  '<div class="layer layer-actor"><div class="andre-shadow"><img src="/assets/textures/andre-shadow.png" alt=""></div></div>' +
  '<div class="layer layer-fore">' + tableMarkup() + '<div class="steam"><i></i><i></i><i></i></div><div class="table-objects" id="objects"></div>' +
  '<div class="lamp-wrap">' + lampMarkup() + '</div></div>' +
  '<div class="layer layer-light"><div class="lamp-glow"></div><div class="cold-fill"></div>' +
  '<div class="light-cone light-cone-edge"></div><div class="light-cone"></div>' +
  '<div class="table-pool"></div><div class="blood-stain"></div></div>' +
  '<canvas id="dust" class="dust" width="1600" height="900"></canvas>' +
  '</div></div>' +
  '<div class="vignette"></div>' +
  '<div class="noise"></div>' +
  '<div class="scanlines"></div>' +
  '<header class="hud is-hidden" id="hud">' +
  '<div class="hud-brand"><img src="/assets/textures/qillu-mark.png" alt="Qillu">' +
  '<div class="hud-brand-text"><b>QILLU · СЛЕДСТВЕННОЕ УПРАВЛЕНИЕ</b><span>ДЕЛО LQ-4119 · КОМНАТА 4-С</span></div></div>' +
  '<div class="hud-center"><span class="chapter">АКТ I · ФОРМАЛЬНОСТИ</span><span class="dot"></span>' +
  '<span class="hud-clock">02:14</span><span class="dot"></span><span>ЗАПИСЬ ИДЁТ</span></div>' +
  '<div class="hud-actions">' +
  '<button class="hud-btn" type="button" data-hud-dossier aria-label="Открыть досье">' +
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h9l3 3h4v13H4z"/><path d="M8 11h8M8 15h6"/></svg>' +
  '<span class="label">Досье</span><span class="badge is-hidden"></span><span class="kbd">L</span></button>' +
  '<button class="hud-btn" type="button" data-hud-sound aria-label="Звук">' +
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/></svg>' +
  '<span class="label">Звук</span></button>' +
  '<button class="hud-btn" type="button" data-hud-menu aria-label="Меню">' +
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
  '<span class="label">Меню</span></button>' +
  '</div></header>' +
  '<div class="dialogue-shell" id="dialogueShell">' +
  '<section class="dialogue" id="dialogue" role="log" aria-live="polite">' +
  '<div class="dlg-top"><div class="dlg-speaker agent"><span class="pip"></span><span></span></div>' +
  '<div class="dlg-mood"></div><div class="dlg-spacer"></div>' +
  '<button class="dlg-hide" id="dlgHide" type="button" aria-label="Скрыть интерфейс" title="Скрыть интерфейс (H)">—</button>' +
  '<button class="dlg-audio" type="button" aria-label="Повторить реплику">' +
  '<span class="wave"><i></i><i></i><i></i><i></i></span><span class="audio-label">ПОВТОРИТЬ</span></button></div>' +
  '<div class="dlg-cue is-hidden"></div>' +
  '<div class="object-tray" id="objectTray"></div>' +
  '<div class="dlg-text"></div>' +
  '<div class="choices is-hidden"></div>' +
  '<div class="dlg-bottom"><div class="dlg-hint is-hidden">' +
  '<b>1–4</b> выбор · <b>Enter</b> продолжить · <b>L</b> досье · <b>H</b> интерфейс</div>' +
  '<button class="continue is-hidden" type="button">ПРОДОЛЖИТЬ <span class="arrow">→</span></button></div>' +
  '</section></div>' +
  '<div class="toast-stack" id="toastStack"></div>' +
  '<button class="ui-peek" id="uiPeek" type="button">ПОКАЗАТЬ ИНТЕРФЕЙС · H</button>' +
  '<div id="modalRoot"></div>' +
  '<div class="title-screen" id="titleRoot"></div>' +
  '<div id="endingRoot"></div>';

const viewport = document.getElementById('viewport')!;
const world = document.getElementById('world')!;
const dust = document.getElementById('dust') as HTMLCanvasElement;
const dialogueEl = document.getElementById('dialogue')!;
const hudEl = document.getElementById('hud')!;
const objectTray = document.getElementById('objectTray')!;
const toastStack = document.getElementById('toastStack')!;
const modalRoot = document.getElementById('modalRoot')!;
const titleRoot = document.getElementById('titleRoot')!;
const endingRoot = document.getElementById('endingRoot')!;

const audio = new AudioEngine();
const modal = new ModalManager(modalRoot);
const scene = new Scene(viewport, world, dust);
let settings: Settings = loadSettings();
scene.setReducedMotion(settings.reducedMotion);
document.body.classList.toggle('reduced-motion', settings.reducedMotion);

let state = new GameState(loadSave());
const dialogueUi = new DialogueUI(dialogueEl, {
  onChoice: (choice) => game.choose(choice),
  onContinue: () => game.advance(),
  onReplay: () => game.replay(),
  onType: () => audio.typeTick(),
});
const dossier = new DossierUI(modal, state, audio);
const inspectUi = new InspectUI(modal, state, audio, {
  onAsk: (obj) => game.askAbout(obj),
});
const menu = new MenuUI(modal, audio);
const hud = new HudUI(hudEl, {
  onDossier: () => game.openDossier(),
  onMenu: () => game.openMenu(),
  onSound: () => game.toggleSound(),
});
const title = new TitleUI(titleRoot, {
  onStart: () => game.startNew(),
  onContinue: () => game.startContinue(),
  onSettings: () => game.openMenu(true),
});
const ending = new EndingUI(endingRoot, {
  onDossier: () => game.openDossier(true),
  onRestart: () => game.restart(),
  onTitle: () => game.toTitle(),
});

function toast(text: string): void {
  const node = document.createElement('div');
  node.className = 'toast';
  node.innerHTML = '<span class="q">Q</span><span></span>';
  const span = node.querySelector('span:last-child');
  if (span) span.textContent = text;
  toastStack.appendChild(node);
  window.setTimeout(() => {
    node.classList.add('is-out');
    window.setTimeout(() => node.remove(), 420);
  }, 2800);
}

function applySettings(next: Settings, persist = true): void {
  settings = { ...next };
  if (persist) saveSettings(settings);
  audio.setMuted(settings.muted);
  audio.setVoice(settings.voice);
  scene.setParallax(settings.parallax);
  dialogueUi.setReduced(settings.reducedMotion);
  dialogueUi.setSpeed(settings.textSpeed);
  scene.setReducedMotion(settings.reducedMotion);
  document.body.classList.toggle('reduced-motion', settings.reducedMotion);
  hud.setMuted(settings.muted);
}
applySettings(settings, false);
dialogueUi.setAudioState(settings.muted ? 'muted' : 'idle');

function chapterOf(s: GameState): string {
  if (s.data.ending) return 'ФИНАЛ';
  if (s.hasFlag('analysis_page')) return 'АКТ III · РЕШЕНИЕ';
  if (s.hasFlag('act2_started')) return 'АКТ II · ЛИЧНОЕ ДЕЛО';
  return 'АКТ I · ФОРМАЛЬНОСТИ';
}

function summary(): { hasSave: boolean; chapter: string; clock: string; trustLabel: string } {
  const data = state.data;
  return {
    hasSave: !!loadSave(),
    chapter: chapterOf(state),
    clock: formatClock(data.clock),
    trustLabel: state.trustLabel(),
  };
}

class Game {
  private lastHub = 'hub1';
  private returnNode: string | null = null;
  private returnTarget: string | null = null;
  private returnLineShown = false;
  private activeHook: string | null = null;
  private hookReturn: string | null = null;
  private started = false;
  private currentId = '';
  private inputLocked = false;
  private beginTimer = 0;

  constructor() {
    this.renderObjects();
    this.bindKeys();
    this.showTitle();
  }

  private showTitle(): void {
    window.clearTimeout(this.beginTimer);
    this.inputLocked = false;
    this.returnLineShown = false;
    this.returnTarget = null;
    this.activeHook = null;
    this.hookReturn = null;
    title.show(summary());
    hud.setVisible(false);
    dialogueUi.setVisible(false);
    ending.hide();
    document.body.classList.remove('ending-open');
    this.started = false;
  }

  startNew(): void {
    clearSave();
    state.data = defaultSave();
    document.body.dataset.wound = '0';
    dossier.noteUnlocked([]);
    this.begin(true);
  }

  startContinue(): void {
    const saved = loadSave();
    if (saved) state.data = saved;
    this.begin(false);
  }

  private begin(fresh: boolean): void {
    title.hide();
    hud.setVisible(false);
    dialogueUi.setVisible(false);
    this.started = true;
    this.inputLocked = false;
    this.returnLineShown = false;
    this.returnTarget = null;
    this.activeHook = state.data.hook;
    this.hookReturn = state.data.hookReturn;
    this.lastHub = 'hub1';
    this.returnNode = null;
    this.inputLocked = true;
    void audio.init();
    applySettings(settings, false);
    hud.setChapter(chapterOf(state));
    window.clearTimeout(this.beginTimer);
    this.beginTimer = window.setTimeout(() => {
      this.inputLocked = false;
      hud.setVisible(true);
      dialogueUi.setVisible(true);
      if (state.data.ending) {
        this.showEnding(state.data.ending);
        return;
      }
      const startId = fresh ? dialogue.start : state.data.nodeId;
      this.goTo(dialogue.nodes[startId] ? startId : dialogue.start);
    }, 620);
  }

  restart(): void {
    modal.close();
    ending.hide();
    this.startNew();
    toast('Сохранение сброшено. Допрос начат заново.');
  }

  toTitle(): void {
    modal.close();
    ending.hide();
    document.body.classList.remove('ending-open');
    this.showTitle();
  }

  openDossier(fromEnding = false): void {
    if ((!this.started && !fromEnding) || modal.isOpen()) return;
    hud.setDossierBadge(0);
    dossier.open('cover');
  }

  openMenu(fromTitle = false): void {
    if (modal.isOpen()) return;
    menu.open(
      { ...settings },
      this.started && !fromTitle,
      {
        onClose: () => {},
        onRestart: () => this.restart(),
        onTitle: () => this.toTitle(),
        onSettings: (next) => applySettings(next),
      },
    );
  }

  toggleSound(): void {
    applySettings({ ...settings, muted: !settings.muted });
    toast(settings.muted ? 'Звук выключен.' : 'Звук включён.');
  }

  replay(): void {
    const node = dialogue.nodes[this.currentId];
    if (!node || modal.isOpen()) return;
    dialogueUi.replay();
    audio.playLine(node.id, node.speaker);
    dialogueUi.setAudioState(settings.muted ? 'muted' : 'playing');
    window.setTimeout(() => {
      if (!modal.isOpen()) dialogueUi.setAudioState(settings.muted || !settings.voice ? 'muted' : 'idle');
    }, 1000);
  }

  private resolveStoryTarget(value: string): string {
    let base = value;
    if (base.startsWith('obj_') || !dialogue.nodes[base]) base = this.lastHub;
    const node = dialogue.nodes[base];
    if (
      state.data.seen.includes(base) &&
      node &&
      !node.choices?.length &&
      node.next &&
      node.next !== '@return' &&
      !node.next.startsWith('obj_')
    ) {
      return node.next;
    }
    return base;
  }

  private pickChoices(node: DialogueNode): UiChoice[] {
    const out: UiChoice[] = [];
    (node.choices ?? []).forEach((choice, idx) => {
      const key = choice.id ?? node.id + ':' + idx;
      if (choice.once && state.data.usedChoices.includes(key)) return;
      const met = state.meets(choice.requires);
      if (!met && !choice.lockHint) return;
      out.push({ choice, index: out.length, locked: !met });
    });
    if (this.activeHook === node.id) {
      out.push({
        choice: { id: '__hook_exit', text: 'Вернёмся к делу.', tag: 'ПРОЦЕДУРА', tone: 'neutral', next: '@exit_hook' },
        index: out.length,
        locked: false,
      });
    }
    return out;
  }

  private applyUnlocks(_ids: string[] | undefined): void {
    this.refreshDossier();
  }

  private refreshDossier(): void {
    const topics = state.topicCount();
    const ready = DOSSIER_PAGES.filter((page) =>
      !state.pageUnlocked(page.id) &&
      (page.unlockedByDefault || (page.unlock ? state.meets(page.unlock) : false)) &&
      topics >= (page.minTopics ?? 0)
    ).map((page) => page.id);
    if (!ready.length) return;
    const added = state.unlockPages(ready);
    if (!added.length) return;
    dossier.noteUnlocked(added);
    hud.setDossierBadge(dossier.unreadCount());
    const names = added.map((id) => DOSSIER_PAGES.find((p) => p.id === id)?.title ?? id);
    toast('Досье · добавлено: ' + names.join(', '));
  }

  private noteDossierFlags(flags: string[] | undefined): void {
    if (!flags?.length) return;
    const pages = new Set<string>();
    for (const flag of flags) {
      if (flag === 'origin_done') pages.add('personal');
      if (flag === 'nt_done' || flag === 'qillu_done') pages.add('career');
      if (flag === 'health_known') pages.add('medical');
      if (flag === 'family_known') pages.add('family');
      if (flag === 'hair_done' || flag === 'fear_done') pages.add('personal');
      if (flag === 'incident_page') pages.add('incident');
      if (flag === 'analysis_page') pages.add('analysis');
    }
    if (!pages.size) return;
    for (const p of pages) dossier.markUpdated(p);
    hud.setDossierBadge(dossier.unreadCount());
    toast('Досье дополнено.');
  }

  private effect(name: Choice['effect'] | DialogueNode['effect']): void {
    if (!name) return;
    scene.pulse(name);
    if (name === 'stamp') audio.stamp();
    if (name === 'blood') audio.blood();
  }

  goTo(id: string): void {
    let returning = false;
    if (id === '@exit_hook') {
      const target = this.hookReturn ?? this.resolveStoryTarget(this.returnNode ?? this.lastHub);
      this.activeHook = null;
      this.hookReturn = null;
      state.data.hook = null;
      state.data.hookReturn = null;
      this.returnTarget = target;
      this.returnLineShown = true;
      this.returnNode = null;
      id = 'back_to_topic';
    } else if (id === '@return' && this.activeHook && dialogue.nodes[this.activeHook]) {
      id = this.activeHook;
      returning = true;
    } else if (id === '@return') {
      returning = true;
      if (this.returnLineShown && this.returnTarget) {
        id = this.returnTarget;
        this.returnLineShown = false;
        this.returnTarget = null;
      } else {
        this.returnTarget = this.resolveStoryTarget(this.returnNode ?? this.lastHub);
        this.returnLineShown = true;
        id = 'back_to_topic';
      }
    }
    if (returning) this.returnNode = null;
    const node = dialogue.nodes[id];
    if (!node) {
      console.warn('Unknown node', id);
      if (id !== this.lastHub && dialogue.nodes[this.lastHub]) this.goTo(this.lastHub);
      return;
    }
    this.currentId = id;
    state.data.nodeId = id;
    if (node.chapter) {
      hud.setChapter(node.chapter);
      state.data.clock = node.clock ?? state.data.clock;
    } else if (node.clock) {
      state.data.clock = node.clock;
    }
    hud.update(state);

    const firstVisit = !state.data.seen.includes(id);
    if (firstVisit) {
      state.data.seen.push(id);
      state.addFlags(node.sets);
      this.noteDossierFlags(node.sets);
      if (node.trust) state.addTrust(node.trust);
      if (node.pressure) state.addPressure(node.pressure);
      this.applyUnlocks(node.unlock);
      if (node.effect) this.effect(node.effect);
    }

    if (node.choices?.length) this.lastHub = id;
    const choices = this.pickChoices(node);
    dialogueUi.show(node, choices);
    audio.playLine(node.id, node.speaker);
    dialogueUi.setAudioState(settings.muted || !settings.voice ? 'muted' : 'playing');
    window.setTimeout(() => {
      if (this.currentId === id && !modal.isOpen()) {
        dialogueUi.setAudioState(settings.muted || !settings.voice ? 'muted' : 'idle');
      }
    }, 1200);

    state.log(node.speaker, node.text);
    this.refreshDossier();
    state.save();
  }

  advance(): void {
    if (!this.started || this.inputLocked || modal.isOpen() || document.body.classList.contains('ending-open')) return;
    const node = dialogue.nodes[this.currentId];
    if (!node) return;
    if (node.choices?.length) return;
    this.inputLocked = true;
    window.setTimeout(() => { this.inputLocked = false; }, 180);
    if (node.next) {
      this.goTo(node.next);
      return;
    }
    if (node.ending) {
      this.showEnding(node.ending);
      return;
    }
    this.goTo(this.lastHub);
  }

  choose(choice: Choice): void {
    if (!this.started || this.inputLocked || modal.isOpen() || document.body.classList.contains('ending-open')) return;
    if (choice.next === '@exit_hook') {
      this.inputLocked = true;
      window.setTimeout(() => { this.inputLocked = false; }, 180);
      this.goTo('@exit_hook');
      return;
    }
    const node = dialogue.nodes[this.currentId];
    if (!node) return;
    this.inputLocked = true;
    window.setTimeout(() => { this.inputLocked = false; }, 180);
    const key = choice.id ?? this.currentId + ':' + (node.choices?.indexOf(choice) ?? 0);
    if (!state.data.usedChoices.includes(key)) state.data.usedChoices.push(key);
    state.addFlags(choice.sets);
    this.noteDossierFlags(choice.sets);
    if (choice.trust) state.addTrust(choice.trust);
    if (choice.pressure) state.addPressure(choice.pressure);
    this.applyUnlocks(choice.unlock);
    if (choice.effect) this.effect(choice.effect);
    audio.choice();
    this.goTo(choice.next);
  }

  private openInspect(obj: SceneObject): void {
    if (!this.started || modal.isOpen()) return;
    const first = !state.examined(obj.id);
    state.markExamined(obj.id);
    if (first) {
      state.addFlags(obj.flags);
      this.applyUnlocks(obj.unlock);
      state.save();
    }
    inspectUi.open(obj);
  }

  askAbout(obj: SceneObject): void {
    if (!obj.hook) return;
    if (state.data.usedHooks.includes(obj.id)) return;
    state.data.usedHooks.push(obj.id);
    const current = this.currentId;
    const target = this.hookReturn ?? this.resolveStoryTarget(current || this.lastHub);
    this.activeHook = obj.hook;
    this.hookReturn = target;
    this.returnNode = target;
    state.data.hook = obj.hook;
    state.data.hookReturn = target;
    state.save();
    modal.close();
    this.goTo(obj.hook);
  }

  private picking = false;

  openObject(obj: SceneObject): void {
    if (!this.started || this.inputLocked || this.returnLineShown || this.picking || modal.isOpen() || document.body.classList.contains('ending-open') || scene.suppressedClick()) return;
    const btn = document.querySelector<HTMLElement>('.scene-object[data-id="' + obj.id + '"]');
    if (!btn) {
      if (obj.id === 'dossier') {
        dossier.open('cover');
        hud.setDossierBadge(0);
        audio.open();
        return;
      }
      audio.click();
      this.openInspect(obj);
      return;
    }
    this.picking = true;
    const wrap = btn.closest('.table-objects');
    wrap?.classList.add('has-pick');
    btn.classList.add('is-picked');
    audio.click();
    window.setTimeout(() => {
      btn.classList.remove('is-picked');
      wrap?.classList.remove('has-pick');
      this.picking = false;
      if (obj.id === 'dossier') {
        dossier.open('cover');
        hud.setDossierBadge(0);
        audio.open();
        return;
      }
      this.openInspect(obj);
    }, 260);
  }

  showEnding(id: EndingId): void {
    state.data.ending = id;
    state.save();
    dialogueUi.setVisible(false);
    hud.setVisible(false);
    modal.close();
    document.body.classList.add('ending-open');
    ending.show(state);
    audio.stopClip();
  }

  toggleUI(): void {
    document.body.classList.toggle('ui-hidden');
  }

  private bindKeys(): void {
    document.addEventListener('keydown', (e) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'l' || e.key === 'L' || e.key === 'д' || e.key === 'Д') {
        if (this.started && !modal.isOpen()) {
          e.preventDefault();
          this.openDossier();
        }
      } else if (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') {
        if (this.started) {
          e.preventDefault();
          this.toggleUI();
        }
      } else if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') {
        if (this.started) {
          e.preventDefault();
          this.toggleSound();
        }
      }
    });
  }

  private renderObjects(): void {
    const wrap = document.getElementById('objects');
    if (!wrap) return;
    wrap.innerHTML = '';
    objectTray.innerHTML = '';
    for (const obj of SCENE_OBJECTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-object';
      btn.dataset.id = obj.id;
      btn.style.setProperty('--x', String(obj.x));
      btn.style.setProperty('--y', String(obj.y));
      btn.style.setProperty('--size', String(obj.size));
      btn.style.setProperty('--rot', String(obj.rotate ?? 0));
      btn.style.setProperty('--z', String(obj.z ?? 1));
      btn.setAttribute('aria-label', obj.name + ' — осмотреть');
      if (obj.id === 'dossier') {
        btn.innerHTML =
          '<span class="shadow"></span><span class="ring"></span>' +
          folderMarkup(obj.size) +
          '<span class="label">' + escapeHtml(obj.name) + ' · открыть</span>';
      } else if (obj.id === 'photo') {
        btn.innerHTML =
          '<span class="shadow"></span><span class="ring"></span>' +
          '<span class="photo-card">' + photoArt('academy') + '</span>' +
          '<span class="label">' + escapeHtml(obj.name) + '</span>';
      } else {
        btn.innerHTML =
          '<span class="shadow"></span><span class="ring"></span>' +
          '<img src="/assets/textures/' + obj.asset + '" alt="' + escapeHtml(obj.name) + '">' +
          '<span class="label">' + escapeHtml(obj.name) + '</span>';
      }
      btn.addEventListener('click', () => this.openObject(obj));
      wrap.appendChild(btn);

      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'object-chip';
      chip.dataset.id = obj.id;
      chip.innerHTML =
        (obj.id === 'dossier'
          ? '<img src="/assets/textures/folder-icon.png" alt="">'
          : obj.id === 'photo'
            ? '<img src="/assets/textures/photo.png" alt="">'
            : '<img src="/assets/textures/' + obj.asset + '" alt="">') +
        '<span>' + escapeHtml(obj.short) + '</span>';
      chip.addEventListener('click', () => this.openObject(obj));
      objectTray.appendChild(chip);
    }
  }
}

const game = new Game();
document.getElementById('uiPeek')?.addEventListener('click', () => game.toggleUI());
document.getElementById('dlgHide')?.addEventListener('click', () => game.toggleUI());

// ── QA / preview hooks ──
const params = new URLSearchParams(window.location.search);
if (params.get('qa') === '1') document.body.classList.add('qa-instant');
if (params.get('start') === '1' || params.get('node') || params.get('dossier') || params.get('inspect') || params.get('ending') || params.get('menu')) {
  settings = { ...settings, textSpeed: 'instant', reducedMotion: true };
  applySettings(settings, false);
  titleRoot.style.display = 'none';
  game.startNew();
  window.setTimeout(() => {
    const node = params.get('node');
    if (node && dialogue.nodes[node]) game.goTo(node);
    const page = params.get('dossier');
    if (page) dossier.open(page === '1' ? 'cover' : page);
    const inspect = params.get('inspect');
    if (inspect) {
      const obj = SCENE_OBJECTS.find((o) => o.id === inspect);
      if (obj) game.openObject(obj);
    }
    if (params.get('menu')) game.openMenu();
    const end = params.get('ending') ?? params.get('end');
    if (end === 'recommend' || end === 'block' || end === 'conditional') game.showEnding(end);
  }, 40);
}

// QA / debug handle (не используется игровым интерфейсом)
(window as unknown as { __lq: unknown }).__lq = { state, game, dossier, audio, scene, dialogue };