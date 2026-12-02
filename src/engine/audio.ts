type Speaker = 'agent' | 'andre' | 'narrator' | 'system';

interface AudioManifest {
  version: number;
  lines: Record<string, string>;
}

/**
 * Звук сцены.
 *
 * Голосовые дорожки не генерируются и не запрашиваются у внешнего API.
 * Если в public/audio/manifest.json появится запись для узла — она будет
 * воспроизведена; иначе звучит короткий синтезированный «речевой сигнал».
 * Это осознанный фолбэк: сцена полностью работает офлайн.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private loops: AudioBufferSourceNode[] = [];
  private manifest: AudioManifest = { version: 1, lines: {} };
  private lastBlip = 0;
  private lastType = 0;
  private currentClip: HTMLAudioElement | null = null;
  muted = false;
  voice = true;

  async init(): Promise<void> {
    try {
      if (this.ctx) {
        await this.ctx.resume();
        return;
      }
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.55;
      this.master.connect(this.ctx.destination);
      await this.ctx.resume();

      void this.loadManifest();
      await Promise.all([
        this.loadLoop('/assets/audio/room-tone.ogg', 0.06),
        this.loadLoop('/assets/audio/lamp-hum.ogg', 0.08),
      ]);
    } catch {
      /* звук не критичен: сцена остаётся читаемой */
    }
  }

  private async loadManifest(): Promise<void> {
    try {
      const res = await fetch('/audio/manifest.json', { cache: 'no-cache' });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<AudioManifest>;
      if (data && data.lines) this.manifest = { version: 1, lines: data.lines };
    } catch {
      /* no clips — synth fallback */
    }
  }

  private async loadLoop(url: string, volume: number): Promise<void> {
    if (!this.ctx || !this.master) return;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const buffer = await this.ctx.decodeAudioData(await res.arrayBuffer());
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.master);
      src.start();
      this.loops.push(src);
    } catch {
      /* файл может отсутствовать — не ломаем сцену */
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.ctx) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(muted ? 0 : 0.55, t, 0.08);
    }
    if (muted && this.currentClip) {
      this.currentClip.pause();
      this.currentClip = null;
    }
  }

  setVoice(on: boolean): void {
    this.voice = on;
  }

  private tone(freq: number, duration: number, type: OscillatorType, volume: number, slide = 0): void {
    if (!this.ctx || !this.master || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  click(): void {
    this.tone(520, 0.045, 'triangle', 0.035, -140);
  }

  choice(): void {
    this.tone(330, 0.07, 'triangle', 0.045, 90);
    setTimeout(() => this.tone(495, 0.06, 'triangle', 0.03, 60), 55);
  }

  open(): void {
    this.tone(180, 0.12, 'sine', 0.05, 60);
  }

  close(): void {
    this.tone(220, 0.1, 'sine', 0.04, -80);
  }

  stamp(): void {
    this.tone(70, 0.22, 'square', 0.06, -20);
    setTimeout(() => this.tone(150, 0.08, 'triangle', 0.04, -40), 40);
  }

  blood(): void {
    this.tone(48, 0.6, 'sine', 0.1, -10);
    setTimeout(() => this.tone(42, 0.5, 'sine', 0.07, -6), 260);
  }

  /** Короткий «голосовой» сигнал, различимый по персонажам. */
  typeTick(): void {
    if (!this.ctx || !this.master || this.muted) return;
    const now = performance.now();
    if (now - this.lastType < 48) return;
    this.lastType = now;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 900;
    osc.type = 'square';
    osc.frequency.setValueAtTime(1180 + Math.random() * 260, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.011, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  blip(speaker: Speaker): void {
    if (!this.voice || !this.ctx || this.muted) return;
    const now = performance.now();
    if (now - this.lastBlip < 45) return;
    this.lastBlip = now;
    if (speaker === 'agent') {
      this.tone(92, 0.06, 'square', 0.025, -8);
      setTimeout(() => this.tone(84, 0.05, 'square', 0.016, -4), 55);
    } else if (speaker === 'andre') {
      this.tone(310, 0.07, 'sine', 0.022, 18);
      setTimeout(() => this.tone(330, 0.06, 'sine', 0.016, 10), 60);
    }
  }

  playLine(nodeId: string, speaker: Speaker): void {
    const clip = this.manifest.lines[nodeId];
    if (clip && !this.muted) {
      try {
        this.currentClip?.pause();
        const audio = new Audio(clip);
        audio.volume = 0.9;
        this.currentClip = audio;
        void audio.play().catch(() => this.blip(speaker));
        return;
      } catch {
        /* fall through */
      }
    }
    this.blip(speaker);
  }

  stopClip(): void {
    this.currentClip?.pause();
    this.currentClip = null;
  }
}