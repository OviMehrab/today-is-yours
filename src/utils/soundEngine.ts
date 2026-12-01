/**
 * Web Audio API synthesizer providing gentle, tactile, and celebratory sound
 * effects for every page and interaction—zero external audio file dependencies.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicBoxInterval: number | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopMusicBox();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    options: {
      type?: OscillatorType;
      gain?: number;
      delay?: number;
      endFreq?: number;
    } = {},
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + (options.delay ?? 0);
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = options.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (options.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, options.endFreq),
        now + duration,
      );
    }

    const peak = options.gain ?? 0.1;
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.linearRampToValueAtTime(peak, now + 0.014);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playFilteredNoise(
    duration: number,
    filterFreq: number,
    filterType: BiquadFilterType,
    gainVal: number,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;

    const gainNode = ctx.createGain();
    const now = ctx.currentTime + delay;
    gainNode.gain.setValueAtTime(gainVal, now);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  /** Soft UI button tap / page transition click */
  public playClick(): void {
    this.playTone(620, 0.07, { type: 'triangle', gain: 0.06, endFreq: 480 });
  }

  /** Cover -> Page 1: Sparkly gift unwrap chime + confetti pop */
  public playGiftOpen(): void {
    this.playFilteredNoise(0.14, 1800, 'bandpass', 0.09);
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.34, {
        type: 'sine',
        gain: 0.085,
        delay: idx * 0.065,
      });
    });
  }

  /** Page 1: Wax seal pop + paper letter slide */
  public playEnvelopeOpen(): void {
    this.playTone(320, 0.09, { type: 'sine', gain: 0.08, endFreq: 540 });
    this.playFilteredNoise(0.24, 1500, 'highpass', 0.055, 0.04);
    this.playTone(659.25, 0.22, { type: 'triangle', gain: 0.05, delay: 0.12 });
    this.playTone(880, 0.28, { type: 'sine', gain: 0.05, delay: 0.2 });
  }

  public playEnvelopeClose(): void {
    this.playFilteredNoise(0.16, 1200, 'bandpass', 0.045);
    this.playTone(460, 0.12, { type: 'sine', gain: 0.05, endFreq: 310 });
  }

  /** Page 2: Arcade claw joystick tick */
  public playJoystickTick(): void {
    this.playTone(440, 0.045, { type: 'square', gain: 0.035, endFreq: 520 });
  }

  /** Page 2: Claw descending whir */
  public playClawDrop(): void {
    this.playTone(540, 0.45, { type: 'triangle', gain: 0.06, endFreq: 210 });
    this.playTone(270, 0.45, {
      type: 'sine',
      gain: 0.05,
      delay: 0.45,
      endFreq: 560,
    });
  }

  /** Page 2: Capsule pop & love note reveal */
  public playCapsuleReveal(): void {
    this.playTone(587.33, 0.15, { type: 'triangle', gain: 0.08 });
    this.playTone(783.99, 0.2, { type: 'sine', gain: 0.08, delay: 0.09 });
    this.playTone(1046.5, 0.3, { type: 'sine', gain: 0.075, delay: 0.18 });
  }

  /** Page 2: All 5 prizes found fanfare */
  public playAllPrizesFanfare(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, i) => {
      this.playTone(f, 0.42, { type: 'triangle', gain: 0.075, delay: i * 0.08 });
    });
  }

  /** Page 3: Storybook page flip */
  public playPageFlip(): void {
    this.playFilteredNoise(0.22, 1600, 'bandpass', 0.07);
    this.playTone(493.88, 0.14, { type: 'sine', gain: 0.045, delay: 0.06 });
  }

  /** Page 4: Jar shake & ascending star chime */
  public playJarShake(): void {
    this.playTone(1480, 0.08, { type: 'sine', gain: 0.045 });
    this.playTone(1860, 0.09, { type: 'sine', gain: 0.04, delay: 0.07 });
  }

  public playWishStar(index: number): void {
    const scale = [659.25, 783.99, 987.77, 1174.66, 1318.51];
    const freq = scale[index % scale.length];
    this.playTone(freq, 0.42, { type: 'sine', gain: 0.075 });
    this.playTone(freq * 1.5, 0.25, { type: 'sine', gain: 0.03, delay: 0.06 });
  }

  /** Page 5: Photo booth countdown beep, shutter, and print */
  public playCountdownBeep(isFinal = false): void {
    this.playTone(isFinal ? 987.77 : 659.25, isFinal ? 0.22 : 0.11, {
      type: 'sine',
      gain: 0.075,
    });
  }

  public playCameraShutter(): void {
    this.playFilteredNoise(0.06, 2800, 'highpass', 0.14);
    this.playTone(220, 0.05, { type: 'square', gain: 0.05, endFreq: 90 });
    this.playFilteredNoise(0.05, 2200, 'bandpass', 0.09, 0.065);
  }

  public playPrinterFeed(): void {
    this.playTone(300, 0.45, { type: 'sawtooth', gain: 0.025, endFreq: 360 });
    this.playFilteredNoise(0.42, 950, 'bandpass', 0.04, 0.02);
  }

  /** Page 6: Map pin drop & sheet slide */
  public playMapPin(): void {
    this.playTone(580, 0.14, { type: 'sine', gain: 0.075, endFreq: 880 });
  }

  public playSheetSlide(): void {
    this.playFilteredNoise(0.16, 900, 'lowpass', 0.05);
    this.playTone(420, 0.12, { type: 'triangle', gain: 0.045, endFreq: 560 });
  }

  /** Page 7: Flip calendar ticks & settle chord */
  public playCalendarTick(): void {
    this.playTone(840, 0.035, { type: 'triangle', gain: 0.03, endFreq: 600 });
  }

  public playCalendarSettle(): void {
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      this.playTone(f, 0.45, { type: 'sine', gain: 0.06, delay: idx * 0.05 });
    });
  }

  /** Page 8: Vinyl needle drop & gentle music-box melody fallback */
  public playVinylNeedle(): void {
    this.playFilteredNoise(0.18, 2000, 'bandpass', 0.045);
    this.playTone(240, 0.08, { type: 'sine', gain: 0.05, endFreq: 160 });
  }

  public startMusicBox(): void {
    if (this.muted || this.musicBoxInterval !== null) return;
    // Gentle Happy Birthday music-box melody in C major
    const melody = [
      392, 392, 440, 392, 523.25, 493.88,
      392, 392, 440, 392, 587.33, 523.25,
      392, 392, 783.99, 659.25, 523.25, 493.88, 440,
      698.46, 698.46, 659.25, 523.25, 587.33, 523.25,
    ];
    let idx = 0;
    const step = () => {
      if (this.muted) return;
      const freq = melody[idx % melody.length];
      this.playTone(freq, 0.42, { type: 'sine', gain: 0.055 });
      idx += 1;
    };
    step();
    this.musicBoxInterval = window.setInterval(step, 540);
  }

  public stopMusicBox(): void {
    if (this.musicBoxInterval !== null) {
      window.clearInterval(this.musicBoxInterval);
      this.musicBoxInterval = null;
    }
  }

  /** Page 9: Candle blow puffs & birthday celebration fanfare */
  public playCandleBlowStep(): void {
    this.playFilteredNoise(0.18, 700, 'bandpass', 0.075);
  }

  public playCandleExtinguish(): void {
    this.playFilteredNoise(0.14, 1400, 'highpass', 0.08);
    this.playTone(480, 0.1, { type: 'sine', gain: 0.04, endFreq: 260 });
  }

  public playBirthdayFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const delays = [0, 0.1, 0.2, 0.32, 0.48, 0.62];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.5, {
        type: 'triangle',
        gain: 0.08,
        delay: delays[idx],
      });
    });
  }

  /** Page 10: Final wish sparkle */
  public playFinalWishAura(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.5, { type: 'sine', gain: 0.06, delay: idx * 0.09 });
    });
  }
}

export const soundEngine = new SoundEngine();
