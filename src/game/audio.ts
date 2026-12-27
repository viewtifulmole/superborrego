class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundOn = true;
  private musicOn = true;
  private musicTimer: number | null = null;
  private step = 0;

  setSoundEnabled(enabled: boolean) {
    this.soundOn = enabled;
  }

  setMusicEnabled(enabled: boolean) {
    this.musicOn = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  unlock() {
    this.ensureContext();
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.12,
    delay = 0
  ) {
    if (!this.soundOn) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump(phase: number) {
    const base = 360 - (phase - 1) * 28;
    this.tone(base, base * 1.65, 0.13, 'triangle', 0.11);
    this.tone(base * 1.4, base * 2.0, 0.07, 'sine', 0.05, 0.02);
  }

  playBounce() {
    this.tone(210, 420, 0.11, 'sine', 0.1);
  }

  playCoin(combo: number) {
    const mult = Math.min(1.5, 1 + combo * 0.04);
    this.tone(880 * mult, 1175 * mult, 0.07, 'sine', 0.09);
    this.tone(1318 * mult, 1568 * mult, 0.11, 'triangle', 0.07, 0.05);
  }

  playClover() {
    this.tone(587, 784, 0.1, 'triangle', 0.1);
    this.tone(784, 1046, 0.14, 'sine', 0.09, 0.06);
    this.tone(1046, 1318, 0.18, 'sine', 0.07, 0.12);
  }

  playStar() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.04, 0.14, 'triangle', 0.09, i * 0.055);
    });
  }

  playSyringe() {
    this.tone(420, 840, 0.16, 'sine', 0.12);
    this.tone(620, 1240, 0.18, 'triangle', 0.08, 0.06);
  }

  playEvolution() {
    const notes = [392, 494, 587, 784, 988, 1175];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.02, 0.24, 'triangle', 0.12, i * 0.065);
      this.tone(n * 0.5, n * 0.5, 0.22, 'sine', 0.07, i * 0.065);
    });
  }

  playRam() {
    this.tone(190, 90, 0.18, 'sawtooth', 0.11);
    this.tone(360, 150, 0.14, 'triangle', 0.09);
  }

  playSmash(heavy: boolean) {
    if (heavy) {
      this.tone(150, 48, 0.22, 'sawtooth', 0.14);
      this.tone(240, 70, 0.16, 'square', 0.07);
    } else {
      this.tone(280, 110, 0.14, 'triangle', 0.12);
    }
    this.tone(520, 180, 0.08, 'sine', 0.05, 0.02);
  }

  playEnemyBonk() {
    this.tone(310, 620, 0.08, 'square', 0.06);
    this.tone(200, 85, 0.14, 'sawtooth', 0.09, 0.03);
  }

  playHurt() {
    this.tone(220, 95, 0.22, 'sawtooth', 0.13);
    this.tone(160, 70, 0.24, 'square', 0.06, 0.04);
  }

  playHeart() {
    this.tone(523, 659, 0.12, 'sine', 0.1);
    this.tone(659, 880, 0.18, 'sine', 0.1, 0.08);
  }

  playLevelComplete() {
    const notes = [523, 659, 784, 659, 1046];
    const times = [0, 0.1, 0.2, 0.3, 0.42];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.01, i === 4 ? 0.45 : 0.16, 'triangle', 0.12, times[i]);
    });
  }

  playGameOver() {
    const notes = [392, 349, 311, 261];
    notes.forEach((n, i) => {
      this.tone(n, n * 0.94, 0.24, 'triangle', 0.11, i * 0.15);
    });
  }

  playSpit(mega: boolean) {
    if (mega) {
      this.tone(680, 260, 0.12, 'sawtooth', 0.1);
      this.tone(920, 480, 0.11, 'sine', 0.08, 0.02);
    } else {
      this.tone(540, 240, 0.09, 'triangle', 0.09);
      this.tone(860, 420, 0.07, 'sine', 0.05, 0.015);
    }
  }

  playParry() {
    this.tone(1046, 1568, 0.09, 'triangle', 0.15);
    this.tone(1568, 2093, 0.18, 'sine', 0.13, 0.03);
    this.tone(784, 1046, 0.12, 'square', 0.05, 0.02);
  }

  playBossAlert() {
    const notes = [220, 196, 174, 165];
    notes.forEach((n, i) => {
      this.tone(n, n * 0.92, 0.22, 'sawtooth', 0.09, i * 0.13);
    });
  }

  playBossHit() {
    this.tone(180, 75, 0.13, 'sawtooth', 0.12);
    this.tone(420, 240, 0.08, 'triangle', 0.06, 0.02);
  }

  playBossDefeat() {
    const notes = [261, 329, 392, 523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.03, 0.28, 'triangle', 0.12, i * 0.07);
    });
  }

  startMusic() {
    if (!this.musicOn || this.musicTimer !== null) return;
    const bassLine = [196, 0, 246, 0, 261, 0, 220, 0, 196, 0, 293, 0, 261, 0, 246, 0];
    const melody = [392, 494, 587, 0, 523, 494, 440, 0, 392, 440, 494, 587, 659, 587, 494, 0];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicOn || !this.soundOn) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const b = bassLine[this.step % bassLine.length];
      const m = melody[this.step % melody.length];
      if (b > 0) this.tone(b, b, 0.14, 'triangle', 0.024);
      if (m > 0 && this.step % 2 === 0) this.tone(m, m, 0.12, 'sine', 0.02);
      this.step++;
    }, 185);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new SoundEngine();
