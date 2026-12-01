import type { Settings } from '../engine/state';
import type { AudioEngine } from '../engine/audio';
import type { ModalManager } from './modal';

export interface MenuCallbacks {
  onClose: () => void;
  onRestart: () => void;
  onTitle: () => void;
  onSettings: (settings: Settings) => void;
}

function toggle(label: string, sub: string, on: boolean, key: string): string {
  return (
    '<div class="setting-row"><div><span class="lbl">' + label + '</span><span class="sub">' + sub +
    '</span></div><button class="switch" type="button" role="switch" aria-checked="' + on +
    '" data-toggle="' + key + '"></button></div>'
  );
}

export class MenuUI {
  private modal: ModalManager;
  private audio: AudioEngine;

  constructor(modal: ModalManager, audio: AudioEngine) {
    this.modal = modal;
    this.audio = audio;
  }

  open(settings: Settings, inGame: boolean, callbacks: MenuCallbacks): void {
    const el = document.createElement('div');
    el.className = 'menu-card';
    el.innerHTML =
      '<button class="modal-close" type="button" aria-label="Закрыть">×</button>' +
      '<h2>' + (inGame ? 'Пауза' : 'Настройки') + '</h2>' +
      '<div class="menu-sub">QILLU · LQ-4119 · КОМНАТА 4-С</div>' +
      '<div class="menu-section"><h3>ЗВУК И ТЕКСТ</h3>' +
      toggle('Звук сцены', 'Гул лампы, вентиляция, сигналы', !settings.muted, 'muted') +
      toggle('Речевые сигналы', 'Короткие тональные метки вместо озвучки', settings.voice, 'voice') +
      toggle('Параллакс', 'Лёгкое движение сцены за курсором', settings.parallax, 'parallax') +
      toggle('Уменьшить движение', 'Без мерцания, пыли и анимации', settings.reducedMotion, 'reduced') +
      '<div class="setting-row"><div><span class="lbl">Скорость текста</span><span class="sub">Печать реплик</span></div>' +
      '<div class="segmented" data-speed>' +
      ['slow', 'normal', 'fast', 'instant']
        .map(
          (s) =>
            '<button type="button" data-speed-value="' + s + '" class="' +
            (settings.textSpeed === s ? 'is-active' : '') + '">' +
            ({ slow: 'медл.', normal: 'норм.', fast: 'быстр.', instant: 'сразу' } as Record<string, string>)[s] +
            '</button>',
        )
        .join('') +
      '</div></div></div>' +
      '<div class="menu-section"><h3>СПРАВКА</h3>' +
      '<div class="help-grid">' +
      '<div><b>Мышь</b><span>Движение — параллакс. Зажмите и тяните, чтобы осмотреться.</span></div>' +
      '<div><b>Стол</b><span>Наведите на предмет и нажмите, чтобы осмотреть его.</span></div>' +
      '<div><b>Досье</b><span>Клавиша L или кнопка в правом верхнем углу.</span></div>' +
      '<div><b>Выбор</b><span>Клавиши 1–4. Enter / Space — продолжить.</span></div>' +
      '<div><b>Интерфейс</b><span>H — скрыть или показать панели.</span></div>' +
      '</div></div>' +
      '<div class="menu-section"><h3>О ПРОЕКТЕ</h3><div class="credits-text">' +
      'Фанатская интерактивная сцена во вселенной <b>Space Station 14 / Lust Station</b>. ' +
      'Оригинальный код и илLustрации — <b>qillu-lq-4119</b>. Спрайты предметов и атмосферные звуки — ' +
      'из репозитория <b>makura-games/lust-station</b> (CC-BY-SA 3.0, см. ATTRIBUTION.md). ' +
      'Проект не является официальным продуктом Qillu, Makura Games или Space Wizards Federation.<br><br>' +
      'Озвучка: предзаписанные дорожки не подключены. Сцена использует тональные речевые сигналы и ' +
      'остаётся полностью работоспособной офлайн. TTS-запросы во время игры не выполняются.' +
      '</div></div>' +
      '<div class="menu-actions">' +
      (inGame
        ? '<button class="btn btn-primary" type="button" data-resume>Продолжить</button>' +
          '<button class="btn btn-ghost" type="button" data-title>К титрам</button>' +
          '<button class="btn btn-danger" type="button" data-restart>Начать заново</button>'
        : '<button class="btn btn-primary" type="button" data-resume>Закрыть</button>') +
      '</div>';

    const persist = (patch: Partial<Settings>): void => {
      Object.assign(settings, patch);
      callbacks.onSettings({ ...settings });
    };

    el.querySelectorAll<HTMLButtonElement>('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggle as keyof Settings;
        const next = !(btn.getAttribute('aria-checked') === 'true');
        btn.setAttribute('aria-checked', String(next));
        persist({ [key]: next } as Partial<Settings>);
        this.audio.click();
      });
    });
    el.querySelectorAll<HTMLButtonElement>('[data-speed-value]').forEach((btn) => {
      btn.addEventListener('click', () => {
        el.querySelectorAll('[data-speed-value]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        persist({ textSpeed: btn.dataset.speedValue as Settings['textSpeed'] });
        this.audio.click();
      });
    });

    const close = (): void => {
      this.modal.close();
      callbacks.onClose();
    };
    el.querySelector('.modal-close')?.addEventListener('click', close);
    el.querySelector('[data-resume]')?.addEventListener('click', close);

    let confirmRestart = false;
    const restartBtn = el.querySelector<HTMLButtonElement>('[data-restart]');
    restartBtn?.addEventListener('click', () => {
      if (!confirmRestart) {
        confirmRestart = true;
        restartBtn.textContent = 'Точно? Сохранение будет удалено';
        restartBtn.classList.add('is-armed');
        return;
      }
      callbacks.onRestart();
    });

    el.querySelector('[data-title]')?.addEventListener('click', () => {
      callbacks.onTitle();
    });

    this.modal.open(el, () => callbacks.onClose());
    this.audio.open();
  }
}