class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxMuted = false;
  private bgmEnabled = true;
  private bgmPlaying = false;
  private bgmMasterGain: GainNode | null = null;
  private bgmDroneOscs: OscillatorNode[] = [];
  private bgmTimerId: number | null = null;
  private arpStep = 0;

  // Nada pentatonik C mayor / A minor bernuansa ruang angkasa futuristik
  private readonly arpFrequencies = [261.63, 329.63, 392.0, 493.88, 523.25, 392.0, 329.63, 293.66];

  public isMuted(): boolean {
    return this.sfxMuted;
  }

  public setMuted(value: boolean): void {
    this.sfxMuted = value;
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    if (enabled) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private getSfxContext(): AudioContext | null {
    if (this.sfxMuted) return null;
    return this.ensureContext();
  }

  /** Memastikan musik latar aktif setelah interaksi pertama pengguna */
  public unlockAndSyncBgm(): void {
    if (this.bgmEnabled && !this.bgmPlaying) {
      this.startBgm();
    }
  }

  public startBgm(): void {
    if (!this.bgmEnabled || this.bgmPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const master = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, ctx.currentTime);

      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 1.2);

      filter.connect(master);
      master.connect(ctx.destination);

      // Lapisan pad ambient lembut (C2 dan G2)
      const droneFreqs = [65.41, 98.0, 130.81];
      const oscs: OscillatorNode[] = [];

      droneFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx === 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        oscGain.gain.setValueAtTime(idx === 0 ? 0.55 : 0.25, ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        oscs.push(osc);
      });

      this.bgmMasterGain = master;
      this.bgmDroneOscs = oscs;
      this.bgmPlaying = true;

      // Arpeggio kristal pelan tiap 950ms
      this.bgmTimerId = window.setInterval(() => {
        if (!this.bgmEnabled || !this.bgmPlaying || !this.ctx || this.ctx.state !== 'running') {
          return;
        }
        const now = this.ctx.currentTime;
        const noteFreq = this.arpFrequencies[this.arpStep % this.arpFrequencies.length];
        this.arpStep += 1;

        const arpOsc = this.ctx.createOscillator();
        const arpGain = this.ctx.createGain();
        arpOsc.type = 'sine';
        arpOsc.frequency.setValueAtTime(noteFreq, now);

        arpGain.gain.setValueAtTime(0.001, now);
        arpGain.gain.exponentialRampToValueAtTime(0.022, now + 0.08);
        arpGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);

        arpOsc.connect(arpGain);
        arpGain.connect(this.ctx.destination);

        arpOsc.start(now);
        arpOsc.stop(now + 0.88);
      }, 950);
    } catch {
      this.bgmPlaying = false;
    }
  }

  public stopBgm(): void {
    if (this.bgmTimerId !== null) {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }

    if (this.bgmMasterGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.bgmMasterGain.gain.cancelScheduledValues(now);
        this.bgmMasterGain.gain.setValueAtTime(Math.max(0.001, this.bgmMasterGain.gain.value), now);
        this.bgmMasterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      } catch {
        // Ignore ramp errors
      }
    }

    const oscsToStop = this.bgmDroneOscs;
    this.bgmDroneOscs = [];
    this.bgmMasterGain = null;
    this.bgmPlaying = false;

    window.setTimeout(() => {
      oscsToStop.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
    }, 280);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Efek suara 'click' futuristik saat tombol ditekan */
  public playClick(): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playMaterialRead(): void {
    this.playTone(523.25, 0.12, 'sine', 0.07, 0);
    this.playTone(659.25, 0.16, 'sine', 0.07, 0.08);
  }

  public playSuccess(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
    this.playTone(783.99, 0.24, 'triangle', 0.09, 0.18);
  }

  public playError(): void {
    this.playTone(240, 0.14, 'sawtooth', 0.045, 0);
    this.playTone(195, 0.2, 'sawtooth', 0.045, 0.11);
  }

  /** Suara transisi warp sci-fi saat berpindah era */
  public playWarp(): void {
    const ctx = this.getSfxContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const sweep = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();
    const shimmerGain = ctx.createGain();

    sweep.type = 'sine';
    sweep.frequency.setValueAtTime(180, now);
    sweep.frequency.exponentialRampToValueAtTime(980, now + 0.42);

    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(360, now);
    shimmer.frequency.exponentialRampToValueAtTime(1320, now + 0.45);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

    shimmerGain.gain.setValueAtTime(0.001, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.04, now + 0.12);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);

    sweep.connect(gain);
    shimmer.connect(shimmerGain);
    gain.connect(ctx.destination);
    shimmerGain.connect(ctx.destination);

    sweep.start(now);
    shimmer.start(now);
    sweep.stop(now + 0.56);
    shimmer.stop(now + 0.56);
  }
}

export const soundFX = new SoundEngine();
