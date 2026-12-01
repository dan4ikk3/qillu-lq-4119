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
  private dust: HTMLCanvasElement;
  private grain: HTMLCanvasElement;
  private dctx: CanvasRenderingContext2D | null;
  private gctx: CanvasRenderingContext2D | null;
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
  private light = 1;
  private flickerUntil = 0;
  private lastFrame = 0;
  private raf = 0;
  private portrait = false;
  private reduced = false;
  private lastGrain = 0;

  constructor(viewport: HTMLElement, world: HTMLElement, dust: HTMLCanvasElement, grain: HTMLCanvasElement) {
    this.viewport = viewport;
    this.world = world;
    this.dust = dust;
    this.grain = grain;
    this.dctx = dust.getContext('2d');
    this.gctx = grain.getContext('2d');
    this.reduced = document.body.classList.contains('reduced-motion');
    this.initParticles();
    this.bind();
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }

  private initParticles(): void {
    this.particles = Array.from({ length: 74 }, () => ({
      x: 300 + Math.random() * 1000,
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
    this.grain.width = 320;
    this.grain.height = 180;
    this.dctx?.clearRect(0, 0, this.dust.width, this.dust.height);
    this.drawDust(0, true);
  }

  pulse(effect: SceneEffect): void {
    const now = performance.now();
    switch (effect) {
      case 'flicker':
        this.flickerUntil = now + 420;
        this.light = 0.35;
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
        this.light = 1.25;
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
    const dt = Math.min(48, time - this.lastFrame || 16);
    this.lastFrame = time;

    const idleX = Math.sin(time / 6400) * 2.6 + Math.sin(time / 2110) * 0.7;
    const idleY = Math.cos(time / 7700) * 1.8;
    this.targetX = this.baseX + this.lookX + this.pointerX * 10 + idleX;
    this.targetY = this.lookY + this.pointerY * 7 + idleY;

    const ease = this.reduced ? 1 : Math.min(1, dt / 110);
    this.camX += (this.targetX - this.camX) * ease;
    this.camY += (this.targetY - this.camY) * ease;

    this.world.style.setProperty('--cam-x', this.camX.toFixed(2) + 'px');
    this.world.style.setProperty('--cam-y', this.camY.toFixed(2) + 'px');
    this.world.style.setProperty('--tilt-x', clamp(-this.pointerY * 0.28 - this.lookY * 0.006, -0.45, 0.45).toFixed(3) + 'deg');
    this.world.style.setProperty('--tilt-y', clamp(this.pointerX * 0.4 + this.lookX * 0.007, -0.6, 0.6).toFixed(3) + 'deg');
    this.world.style.setProperty('--shadow-x', (-this.camX * 0.55 + this.pointerX * 7).toFixed(2) + 'px');
    this.world.style.setProperty('--shadow-y', (-this.camY * 0.35 + this.pointerY * 3).toFixed(2) + 'px');

    // мерцание лампы: медленный дрейф + редкие провалы
    let targetLight = 0.94 + Math.sin(time / 420) * 0.012 + Math.sin(time / 97) * 0.008;
    if (time < this.flickerUntil) targetLight *= 0.45;
    else if (!this.reduced && Math.random() < 0.0025) {
      this.flickerUntil = time + 90;
      targetLight *= 0.55;
    }
    this.light += (targetLight - this.light) * (this.reduced ? 1 : 0.28);
    this.world.style.setProperty('--light', clamp(this.light, 0.3, 1.25).toFixed(3));

    if (!this.reduced) this.drawDust(dt, false);
    if (time - this.lastGrain > 95) {
      this.lastGrain = time;
      this.drawGrain();
    }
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
          p.x = 300 + Math.random() * 1000;
        }
        if (p.x < 240) p.x = 1360;
        if (p.x > 1380) p.x = 250;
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

  private drawGrain(): void {
    const ctx = this.gctx;
    if (!ctx) return;
    const { width, height } = this.grain;
    const img = ctx.createImageData(width, height);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.random() * 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = Math.random() < 0.5 ? 22 : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
  }
}