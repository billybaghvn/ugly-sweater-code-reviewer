/**
 * Pure Web Audio API synthesizer — zero audio files.
 * Gracefully unlocks on the first user gesture and respects the mute toggle.
 */

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let sequenceGain: GainNode | null = null;
let activeSequenceNodes: Array<{ source: AudioScheduledSourceNode; gain: GainNode }> = [];
let soundEnabled = true;
let lastHoverTime = 0;

function ensureMasterGain(ctx: AudioContext): GainNode {
  if (!masterGain) {
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(soundEnabled ? 1 : 0, ctx.currentTime);
    masterGain.connect(ctx.destination);
  }
  return masterGain;
}

function getSequenceBus(ctx: AudioContext): GainNode {
  if (!sequenceGain) {
    sequenceGain = ctx.createGain();
    sequenceGain.gain.setValueAtTime(1, ctx.currentTime);
    sequenceGain.connect(ensureMasterGain(ctx));
  }
  return sequenceGain;
}

function resetSequenceBus(ctx: AudioContext): GainNode {
  const now = ctx.currentTime;
  const oldGain = sequenceGain;
  const oldNodes = activeSequenceNodes;

  activeSequenceNodes = [];
  sequenceGain = ctx.createGain();
  sequenceGain.gain.setValueAtTime(1, now);
  sequenceGain.connect(ensureMasterGain(ctx));

  if (oldGain) {
    try {
      oldGain.gain.cancelScheduledValues(now);
      oldGain.gain.setValueAtTime(oldGain.gain.value, now);
      oldGain.gain.linearRampToValueAtTime(0.0001, now + 0.015);
    } catch {
      // Ignore if context closed
    }

    oldNodes.forEach(({ source, gain }) => {
      try {
        source.stop(now + 0.02);
      } catch {
        // Ignore if already stopped or not started yet
      }
      source.onended = () => {
        try {
          source.disconnect();
          gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      };
    });

    setTimeout(() => {
      try {
        oldGain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      oldNodes.forEach(({ source, gain }) => {
        try {
          source.disconnect();
          gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      });
    }, 45);
  }

  return sequenceGain;
}

function getContext(create = true): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    if (!create) return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      audioCtx = new AudioCtx();
      ensureMasterGain(audioCtx);
    } catch {
      return null;
    }
  }
  return audioCtx;
}

function withRunningContext(cb: (ctx: AudioContext) => void): void {
  if (!soundEnabled) return;
  const ctx = getContext(true);
  if (!ctx) return;

  if (ctx.state === 'running') {
    cb(ctx);
    return;
  }

  if (ctx.state === 'suspended') {
    ctx.resume()
      .then(() => {
        if (soundEnabled && ctx.state === 'running') {
          cb(ctx);
        }
      })
      .catch(() => {
        // Ignore autoplay errors silently
      });
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (audioCtx && masterGain) {
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(enabled ? 1 : 0, now);
    if (!enabled) {
      resetSequenceBus(audioCtx);
    }
  }
  if (enabled) {
    unlockAudio();
  }
}

export function unlockAudio(): void {
  if (!soundEnabled) return;
  const ctx = getContext(true);
  if (!ctx) return;
  ensureMasterGain(ctx);
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {
      // Ignore autoplay errors silently
    });
  }
}

function playTone(
  ctx: AudioContext,
  options: {
    type?: OscillatorType;
    startFreq: number;
    endFreq?: number;
    duration: number;
    delay?: number;
    volume?: number;
    attack?: number;
    destination?: AudioNode;
    trackInSequence?: boolean;
  }
): void {
  const {
    type = 'sine',
    startFreq,
    endFreq,
    duration,
    delay = 0,
    volume = 0.08,
    attack = 0.008,
    destination,
    trackInSequence = false,
  } = options;

  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, t0);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
  }

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  osc.connect(gain);
  gain.connect(destination ?? ensureMasterGain(ctx));

  if (trackInSequence) {
    const entry = { source: osc, gain };
    activeSequenceNodes.push(entry);
    osc.onended = () => {
      activeSequenceNodes = activeSequenceNodes.filter((n) => n !== entry);
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    };
  }

  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function playNoiseBurst(
  ctx: AudioContext,
  options: {
    delay?: number;
    duration?: number;
    volume?: number;
    filterFreq?: number;
    destination?: AudioNode;
    trackInSequence?: boolean;
  }
): void {
  const {
    delay = 0,
    duration = 0.08,
    volume = 0.05,
    filterFreq = 1800,
    destination,
    trackInSequence = false,
  } = options;
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + delay);
  filter.Q.setValueAtTime(1.4, ctx.currentTime + delay);

  const gain = ctx.createGain();
  const t0 = ctx.currentTime + delay;
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(destination ?? ensureMasterGain(ctx));

  if (trackInSequence) {
    const entry = { source, gain };
    activeSequenceNodes.push(entry);
    source.onended = () => {
      activeSequenceNodes = activeSequenceNodes.filter((n) => n !== entry);
      try {
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    };
  }

  source.start(t0);
  source.stop(t0 + duration + 0.02);
}

/**
 * Festive cascading pop-pop-chime sequence timed to each sticker popping onto the sweater.
 * Cancels and ramps down any previously playing decorate/verdict sequence to prevent overlap.
 */
export function playDecorateSequence(stickerDelaysMs: number[]): void {
  withRunningContext((ctx) => {
    const bus = resetSequenceBus(ctx);

    // Bright pentatonic chime notes (C5, D5, E5, G5, A5, C6)
    const chimeNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

    stickerDelaysMs.forEach((delayMs, index) => {
      const delaySec = Math.max(0, delayMs / 1000);
      // Soft cork-like pop
      playTone(ctx, {
        type: 'sine',
        startFreq: 210 + index * 25,
        endFreq: 520 + index * 35,
        duration: 0.09,
        delay: delaySec,
        volume: 0.065,
        attack: 0.005,
        destination: bus,
        trackInSequence: true,
      });
      // Sparkly holiday bell chime
      const note = chimeNotes[index % chimeNotes.length];
      playTone(ctx, {
        type: 'triangle',
        startFreq: note,
        endFreq: note * 1.004,
        duration: 0.34,
        delay: delaySec + 0.025,
        volume: 0.055,
        attack: 0.006,
        destination: bus,
        trackInSequence: true,
      });
    });

    // Tiny warm resolution sparkle after the last sticker lands
    const lastDelay = stickerDelaysMs.length > 0 ? Math.max(...stickerDelaysMs) / 1000 : 0;
    playTone(ctx, {
      type: 'sine',
      startFreq: 1046.5,
      duration: 0.42,
      delay: lastDelay + 0.14,
      volume: 0.04,
      attack: 0.01,
      destination: bus,
      trackInSequence: true,
    });
    playTone(ctx, {
      type: 'sine',
      startFreq: 1318.5,
      duration: 0.48,
      delay: lastDelay + 0.19,
      volume: 0.032,
      attack: 0.01,
      destination: bus,
      trackInSequence: true,
    });
  });
}

/**
 * Extra sleigh-bell crash chime for 85%+ HIDEOUS sweaters.
 */
export function playHideousCrash(delayMs = 280): void {
  withRunningContext((ctx) => {
    const bus = getSequenceBus(ctx);
    const d = Math.max(0, delayMs / 1000);
    // Shimmery sleigh-bell noise burst
    playNoiseBurst(ctx, {
      delay: d,
      duration: 0.24,
      volume: 0.065,
      filterFreq: 3800,
      destination: bus,
      trackInSequence: true,
    });
    playNoiseBurst(ctx, {
      delay: d + 0.06,
      duration: 0.22,
      volume: 0.05,
      filterFreq: 4900,
      destination: bus,
      trackInSequence: true,
    });
    // Comical dramatic low brassy groan + dissonant bell cluster
    playTone(ctx, {
      type: 'sawtooth',
      startFreq: 196,
      endFreq: 110,
      duration: 0.32,
      delay: d,
      volume: 0.035,
      attack: 0.01,
      destination: bus,
      trackInSequence: true,
    });
    playTone(ctx, {
      type: 'triangle',
      startFreq: 1174.66,
      duration: 0.26,
      delay: d + 0.04,
      volume: 0.042,
      destination: bus,
      trackInSequence: true,
    });
    playTone(ctx, {
      type: 'triangle',
      startFreq: 1244.51,
      duration: 0.26,
      delay: d + 0.08,
      volume: 0.036,
      destination: bus,
      trackInSequence: true,
    });
  });
}

/**
 * Sparkly harp arpeggio for NICE LIST clean code.
 */
export function playNiceListSparkle(delayMs = 120): void {
  withRunningContext((ctx) => {
    const bus = getSequenceBus(ctx);
    const d = Math.max(0, delayMs / 1000);
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((freq, i) => {
      playTone(ctx, {
        type: 'sine',
        startFreq: freq,
        duration: 0.52,
        delay: d + i * 0.055,
        volume: 0.042,
        attack: 0.008,
        destination: bus,
        trackInSequence: true,
      });
    });
  });
}

/**
 * Very soft, subtle high-pitched wooden blip/tick on hover (never creates AudioContext).
 */
export function playStickerHover(): void {
  if (!soundEnabled) return;
  const now = performance.now();
  if (now - lastHoverTime < 75) return;
  lastHoverTime = now;

  const ctx = getContext(false);
  if (!ctx || ctx.state !== 'running') return;

  playTone(ctx, {
    type: 'triangle',
    startFreq: 740,
    endFreq: 490,
    duration: 0.045,
    volume: 0.028,
    attack: 0.003,
  });
}

/**
 * Distinct playful sound per sticker type when clicked.
 */
export function playStickerClick(stickerId: string): void {
  withRunningContext((ctx) => {

  switch (stickerId) {
    case 'sticker-fox':
      // Cheeky rising squeak
      playTone(ctx, {
        type: 'sine',
        startFreq: 680,
        endFreq: 1420,
        duration: 0.11,
        volume: 0.07,
        attack: 0.006,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 1240,
        endFreq: 980,
        duration: 0.07,
        delay: 0.09,
        volume: 0.045,
        attack: 0.005,
      });
      break;

    case 'sticker-bug':
      // Tiny electric zap-chirp
      playTone(ctx, {
        type: 'sawtooth',
        startFreq: 1180,
        endFreq: 240,
        duration: 0.095,
        volume: 0.038,
        attack: 0.004,
      });
      playTone(ctx, {
        type: 'square',
        startFreq: 860,
        endFreq: 1620,
        duration: 0.06,
        delay: 0.065,
        volume: 0.024,
        attack: 0.004,
      });
      break;

    case 'sticker-tree':
      // Bright jingle chime
      playTone(ctx, {
        type: 'triangle',
        startFreq: 987.77,
        duration: 0.36,
        volume: 0.065,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 1318.5,
        duration: 0.42,
        delay: 0.045,
        volume: 0.055,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 1975.5,
        duration: 0.3,
        delay: 0.09,
        volume: 0.03,
      });
      break;

    case 'sticker-santa':
      // Low comical sigh / gentle ho-boing
      playTone(ctx, {
        type: 'triangle',
        startFreq: 280,
        endFreq: 155,
        duration: 0.24,
        volume: 0.085,
        attack: 0.015,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 155,
        endFreq: 195,
        duration: 0.14,
        delay: 0.18,
        volume: 0.05,
        attack: 0.01,
      });
      break;

    case 'sticker-snowman':
      // Melting wobbly bloop
      playTone(ctx, {
        type: 'sine',
        startFreq: 420,
        endFreq: 190,
        duration: 0.22,
        volume: 0.075,
        attack: 0.01,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 260,
        endFreq: 140,
        duration: 0.18,
        delay: 0.11,
        volume: 0.05,
        attack: 0.01,
      });
      break;

    case 'sticker-yarn':
      // Silly springy boing
      playTone(ctx, {
        type: 'triangle',
        startFreq: 180,
        endFreq: 540,
        duration: 0.12,
        volume: 0.075,
        attack: 0.005,
      });
      playTone(ctx, {
        type: 'triangle',
        startFreq: 500,
        endFreq: 220,
        duration: 0.14,
        delay: 0.09,
        volume: 0.06,
        attack: 0.005,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 230,
        endFreq: 390,
        duration: 0.11,
        delay: 0.19,
        volume: 0.04,
        attack: 0.005,
      });
      break;

    case 'sticker-star':
      // Tiny burnt fizz-pop spark
      playNoiseBurst(ctx, {
        duration: 0.09,
        volume: 0.055,
        filterFreq: 2200,
      });
      playTone(ctx, {
        type: 'square',
        startFreq: 620,
        endFreq: 180,
        duration: 0.08,
        volume: 0.03,
        attack: 0.003,
      });
      break;

    case 'sticker-reindeer':
      // Comical USB-unplug style double-boop
      playTone(ctx, {
        type: 'triangle',
        startFreq: 392,
        endFreq: 294,
        duration: 0.095,
        volume: 0.07,
        attack: 0.006,
      });
      playTone(ctx, {
        type: 'triangle',
        startFreq: 262,
        endFreq: 196,
        duration: 0.15,
        delay: 0.095,
        volume: 0.07,
        attack: 0.008,
      });
      break;

    case 'sticker-secret-sprite':
      // Neon synth chirp
      playTone(ctx, {
        type: 'square',
        startFreq: 523.25,
        endFreq: 1046.5,
        duration: 0.08,
        volume: 0.04,
        attack: 0.004,
      });
      playTone(ctx, {
        type: 'triangle',
        startFreq: 1046.5,
        endFreq: 1567.98,
        duration: 0.16,
        delay: 0.07,
        volume: 0.055,
        attack: 0.005,
      });
      break;

    default:
      playTone(ctx, {
        type: 'sine',
        startFreq: 520,
        endFreq: 680,
        duration: 0.12,
        volume: 0.06,
      });
      break;
  }
  });
}

/**
 * Subtle crisp click when selecting a code sample preset.
 */
export function playPresetSelect(): void {
  withRunningContext((ctx) => {
    playTone(ctx, {
      type: 'triangle',
      startFreq: 640,
      endFreq: 420,
      duration: 0.055,
      volume: 0.045,
      attack: 0.004,
    });
  });
}

/**
 * Soft warm blip when switching sweater knit color.
 */
export function playColorSwitch(): void {
  withRunningContext((ctx) => {
    playTone(ctx, {
      type: 'sine',
      startFreq: 460,
      endFreq: 620,
      duration: 0.075,
      volume: 0.042,
      attack: 0.006,
    });
  });
}

/**
 * Short, crisp 4-note celebratory chiptune fanfare for unlocking the secret sprite.
 * Respects master mute GainNode and cancels previous sequences cleanly.
 */
export function playSecretUnlockFanfare(): void {
  withRunningContext((ctx) => {
    const bus = resetSequenceBus(ctx);
    // Crisp 4-note arpeggio: C5 -> E5 -> G5 -> C6
    const notes = [
      { freq: 523.25, delay: 0, duration: 0.11 },
      { freq: 659.25, delay: 0.085, duration: 0.11 },
      { freq: 783.99, delay: 0.17, duration: 0.11 },
      { freq: 1046.5, delay: 0.255, duration: 0.28 },
    ];

    notes.forEach(({ freq, delay, duration }) => {
      playTone(ctx, {
        type: 'square',
        startFreq: freq,
        duration,
        delay,
        volume: 0.042,
        attack: 0.004,
        destination: bus,
        trackInSequence: true,
      });
      playTone(ctx, {
        type: 'triangle',
        startFreq: freq * 2,
        duration: duration * 0.9,
        delay,
        volume: 0.022,
        attack: 0.004,
        destination: bus,
        trackInSequence: true,
      });
    });
  });
}

/**
 * Short band-pass filtered noise burst (~55ms) sounding like peeling a fabric patch.
 */
export function playStickerPeel(): void {
  withRunningContext((ctx) => {
    playNoiseBurst(ctx, {
      duration: 0.055,
      volume: 0.055,
      filterFreq: 2100,
    });
    playTone(ctx, {
      type: 'sine',
      startFreq: 240,
      endFreq: 420,
      duration: 0.045,
      volume: 0.02,
      attack: 0.004,
    });
  });
}

/**
 * Soft, muted low thump/pat (~45ms) when dropping a sticker back onto the knit.
 */
export function playStickerStick(): void {
  withRunningContext((ctx) => {
    playTone(ctx, {
      type: 'sine',
      startFreq: 165,
      endFreq: 72,
      duration: 0.048,
      volume: 0.075,
      attack: 0.003,
    });
    playNoiseBurst(ctx, {
      duration: 0.028,
      volume: 0.025,
      filterFreq: 680,
    });
  });
}
