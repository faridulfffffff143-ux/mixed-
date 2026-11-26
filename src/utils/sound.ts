// Lightweight Web Audio API sound effects — zero external audio file dependencies

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem('playmint_muted') === '1';
    } catch {
      this.muted = false;
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem('playmint_muted', mute ? '1' : '0');
    } catch {
      // Ignore storage failures
    }
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainLevel = 0.06, delay = 0): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + delay;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(gainLevel, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    } catch {
      // Audio playback errors must never interrupt gameplay
    }
  }

  public tap(): void {
    this.playTone(520, 0.06, 'sine', 0.04);
  }

  public merge(): void {
    this.playTone(587.33, 0.09, 'triangle', 0.06, 0);
    this.playTone(783.99, 0.11, 'triangle', 0.05, 0.05);
  }

  public success(): void {
    this.playTone(523.25, 0.1, 'sine', 0.06, 0);
    this.playTone(659.25, 0.1, 'sine', 0.06, 0.07);
    this.playTone(783.99, 0.16, 'sine', 0.06, 0.14);
  }

  public error(): void {
    this.playTone(240, 0.14, 'sawtooth', 0.035, 0);
    this.playTone(190, 0.16, 'sawtooth', 0.03, 0.09);
  }

  public victory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.06, idx * 0.09);
    });
  }
}

export const sound = new SoundEngine();
