import type { SceneEffect } from '../data/types';
import { clamp } from '../ui/dom';

interface Particle {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  alpha: number;
}

export class Scene {
  private viewport: HTMLElement;
  private world: HTMLElement;
  private layers: Array<{ el: HTMLElement; depth: number }> = [];
  private dust: HTMLCanvasElement;
  private dctx: CanvasRenderingContext2D | null;
  private particles: Particle[] = [];
  private scale = 1;
  private camX = 0;
  private camY = 0;
  private targetX = 0;
  private targetY = 0;
  private pointerX = 0;
  private pointerY = 0;
  private lookX = 0;
  private lookY = 0;
  private baseX = 0;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartLookX = 0;
  private dragStartLookY = 0;
  private dragging = false;
  private moved = 0;
  private suppressUntil = 0;
  private lastFrame = 0;
  private lastRender = 0;
  private raf = 0;
  private portrait = false;
  private reduced = false;
  private parallax = false;
  private lastCamX = 9999;
  private lastCamY = 9999;

  constructor(viewport: HTMLElement, world: HTMLElement, dust: HTMLCanvasElement) {
    this.viewport = viewport;
    this.world = world;
    this.layers = [
      { el: viewport.querySelector<HTMLElement>('.layer-back')!, depth: 0.12 },
      { el: viewport.querySelector<HTMLElement>('.layer-mid')!, depth: 0.32 },
      { el: viewport.querySelector<HTMLElement>('.layer-fore')!, depth: 0.66 },
      { el: viewport.querySelector<HTMLElement>('.layer-light')!, depth: 0.66 },
    ].filter((l) => !!l.el);
    this.dust = dust;
    this.dctx = dust.getContext('2d');
    this.reduced = document.body.classList.contains('reduced-motion');
    this.initParticles();
    this.bind();
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }

  private initParticles(): void {
    this.particles = Array.from({ length: 42 }, () => ({
      x: 120 + Math.random() * 1360,
      y: 280 + Math.random() * 420,
      r: 0.5 + Math.random() * 1.7,
      speed: 0.03 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.08 + Math.random() * 0.3,
    }));
  }

  private bind(): void {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => {
      this.pointerX = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1);
      this.pointerY = clamp((e.clientY / window.innerHeight - 0.5) * 2, -1, 1);
    });

    this.viewport.addEventListener('pointerdown', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('button, a, input, .dialogue, .hud, .modal-backdrop, .title-screen, .ending-screen')) return;
      this.dragging = true;
      this.moved = 0;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragStartLookX = this.lookX;
      this.dragStartLookY = this.lookY;
      this.viewport.classList.add('is-dragging');
      this.viewport.setPointerCapture?.(e.pointerId);
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      this.moved = Math.max(this.moved, Math.abs(dx) + Math.abs(dy));
      this.lookX = clamp(this.dragStartLookX + dx * 0.42, -190, 190);
      this.lookY = clamp(this.dragStartLookY + dy * 0.28, -70, 70);
    });

    const endDrag = (): void => {
      if (!this.dragging) return;
      this.dragging = false;
      this.viewport.classList.remove('is-dragging');
      if (this.moved > 8) this.suppressUntil = performance.now() + 180;
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    this.viewport.addEventListener('click', (e) => {
      if (this.suppressUntil > performance.now()) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    window.addEventListener('blur', endDrag);
  }

  suppressedClick(): boolean {
    return performance.now() < this.suppressUntil;
  }

  setParallax(on: boolean): void {
    this.parallax = on;
    if (!on) {
      this.lookX = 0;
      this.lookY = 0;
    }
  }

  setReducedMotion(reduced: boolean): void {
    this.reduced = reduced;
    if (reduced) this.drawDust(0, true);
  }

  resize(): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    this.portrait = vw <= 820 && vh > vw;
    const stageH = this.portrait ? vh * 0.46 : vh;
    const base = Math.max(vw / 1600, stageH / 900);
    this.scale = base * 1.07;
    this.baseX = this.portrait ? -140 : 0;
    this.world.style.setProperty('--scale', this.scale.toFixed(4));
    this.dctx?.clearRect(0, 0, this.dust.width, this.dust.height);
    this.drawDust(0, true);
  }

  pulse(effect: SceneEffect): void {
    switch (effect) {
      case 'flicker':
        this.viewport.classList.remove('lamp-flicker');
        void this.viewport.offsetWidth;
        this.viewport.classList.add('lamp-flicker');
        setTimeout(() => this.viewport.classList.remove('lamp-flicker'), 600);
        break;
      case 'shake':
        this.viewport.classList.remove('shake');
        void this.viewport.offsetWidth;
        this.viewport.classList.add('shake');
        setTimeout(() => this.viewport.classList.remove('shake'), 520);
        break;
      case 'blood':
        document.body.dataset.wound = '1';
        this.viewport.classList.remove('blood-pulse');
        void this.viewport.offsetWidth;
        this.viewport.classList.add('blood-pulse');
        setTimeout(() => this.viewport.classList.remove('blood-pulse'), 1800);
        break;
      case 'blackout':
        this.viewport.classList.add('blackout');
        setTimeout(() => this.viewport.classList.remove('blackout'), 1900);
        break;
      case 'stamp':
        this.viewport.classList.remove('shake');
        void this.viewport.offsetWidth;
        this.viewport.classList.add('shake');
        setTimeout(() => this.viewport.classList.remove('shake'), 380);
        break;
      case 'pulse':
        break;
      case 'siren':
        this.viewport.classList.add('siren');
        setTimeout(() => this.viewport.classList.remove('siren'), 2400);
        break;
      default:
        break;
    }
  }

  private frame = (time: number): void => {
    if (document.hidden) {
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    const dt = Math.min(48, time - this.lastFrame || 16);
    this.lastFrame = time;
    if (time - this.lastRender < 33) {
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    this.lastRender = time;

    const idleX = this.parallax ? Math.sin(time / 6400) * 2.2 : 0;
    const idleY = this.parallax ? Math.cos(time / 7700) * 1.4 : 0;
    this.targetX = this.baseX + this.lookX + (this.parallax ? this.pointerX * 10 + idleX : 0);
    this.targetY = this.lookY + (this.parallax ? this.pointerY * 7 + idleY : 0);

    const ease = this.reduced ? 1 : Math.min(1, dt / 110);
    this.camX += (this.targetX - this.camX) * ease;
    this.camY += (this.targetY - this.camY) * ease;

    if (Math.abs(this.camX - this.lastCamX) > 0.08 || Math.abs(this.camY - this.lastCamY) > 0.08) {
      this.lastCamX = this.camX;
      this.lastCamY = this.camY;
      for (const layer of this.layers) {
        layer.el.style.transform = 'translate3d(' + (this.camX * layer.depth).toFixed(2) + 'px,' + (this.camY * layer.depth).toFixed(2) + 'px,0)';
      }
    }

    // мерцание лампы: медленный дрейф + редкие провалы

    if (!this.reduced) this.drawDust(dt, false);
    this.raf = requestAnimationFrame(this.frame);
  };

  private drawDust(dt: number, staticFrame: boolean): void {
    const ctx = this.dctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, 1600, 900);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.particles) {
      if (!staticFrame) {
        p.y -= p.speed * (dt / 16);
        p.phase += 0.006;
        p.x += Math.sin(p.phase) * 0.18 - this.camX * 0.0015;
        if (p.y < 230) {
          p.y = 700;
          p.x = 120 + Math.random() * 1360;
        }
        if (p.x < 80) p.x = 1520;
        if (p.x > 1540) p.x = 100;
      }
      const lit = clamp(1 - Math.abs(p.x - 800) / 620, 0, 1) * clamp(1 - Math.abs(p.y - 480) / 380, 0, 1);
      const a = p.alpha * (0.35 + lit * 0.8);
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255, 214, 160, ' + a.toFixed(3) + ')';
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
  }
}