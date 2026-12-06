import { AudioClip, ProceduralBeatId, SfxId, VideoClip } from '../types/editor';

export interface SfxCatalogItem {
  id: SfxId;
  label: string;
  duration: number;
  category: 'Transition' | 'Impact' | 'UI / Pop' | 'Crowd & FX';
}

export type TrendingBeatGenre =
  | 'Phonk'
  | 'Lo-Fi'
  | 'Vlog'
  | 'Cinematic'
  | 'Bass Drop'
  | 'Acoustic';

export interface TrendingBeatItem {
  id: ProceduralBeatId;
  title: string;
  genre: TrendingBeatGenre;
  bpm: number;
  duration: number;
}

export const TRENDING_BEATS: TrendingBeatItem[] = [
  { id: 'phonk-drift', title: 'Drift Phonk 808', genre: 'Phonk', bpm: 132, duration: 16 },
  { id: 'phonk-memphis', title: 'Memphis Phonk Bass', genre: 'Phonk', bpm: 125, duration: 16 },
  { id: 'phonk-tokyo', title: 'Tokyo Midnight Phonk', genre: 'Phonk', bpm: 138, duration: 16 },
  { id: 'lofi-rain', title: 'Rainy Coffee Lo-Fi', genre: 'Lo-Fi', bpm: 78, duration: 16 },
  { id: 'lofi-study', title: 'Chill Study Tape', genre: 'Lo-Fi', bpm: 84, duration: 16 },
  { id: 'lofi-midnight', title: 'Midnight Lo-Fi Dreams', genre: 'Lo-Fi', bpm: 74, duration: 16 },
  { id: 'vlog-sunny', title: 'Sunny Travel Vlog', genre: 'Vlog', bpm: 112, duration: 16 },
  { id: 'vlog-summer', title: 'Summer Breeze Pop', genre: 'Vlog', bpm: 118, duration: 16 },
  { id: 'vlog-studio', title: 'Studio Pulse Beat', genre: 'Vlog', bpm: 120, duration: 16 },
  { id: 'cinematic-epic', title: 'Epic Trailer Rise', genre: 'Cinematic', bpm: 90, duration: 16 },
  { id: 'cinematic-horizon', title: 'Heroic Horizon', genre: 'Cinematic', bpm: 96, duration: 16 },
  { id: 'bass-festival', title: 'Festival Bass Drop', genre: 'Bass Drop', bpm: 128, duration: 16 },
  { id: 'bass-club', title: 'Cyber Club Strobe', genre: 'Bass Drop', bpm: 130, duration: 16 },
  { id: 'acoustic-guitar', title: 'Warm Acoustic Guitar', genre: 'Acoustic', bpm: 92, duration: 16 },
  { id: 'acoustic-sunset', title: 'Golden Sunset Strings', genre: 'Acoustic', bpm: 86, duration: 16 },
];

export const SFX_CATALOG: SfxCatalogItem[] = [
  { id: 'whoosh', label: 'Whoosh', duration: 0.55, category: 'Transition' },
  { id: 'swooshHit', label: 'Swoosh Hit', duration: 0.65, category: 'Transition' },
  { id: 'riser', label: 'Cinematic Riser', duration: 1.5, category: 'Transition' },
  { id: 'pop', label: 'Bubble Pop', duration: 0.25, category: 'UI / Pop' },
  { id: 'ding', label: 'Bright Ding', duration: 0.8, category: 'UI / Pop' },
  { id: 'bell', label: 'Notification Bell', duration: 1.1, category: 'UI / Pop' },
  { id: 'coinSpark', label: 'Coin Spark', duration: 0.5, category: 'UI / Pop' },
  { id: 'shutter', label: 'Camera Shutter', duration: 0.3, category: 'UI / Pop' },
  { id: 'bassDrop', label: 'Bass Drop', duration: 1.4, category: 'Impact' },
  { id: 'cinematicBoom', label: 'Cinematic Boom', duration: 1.6, category: 'Impact' },
  { id: 'subThump', label: 'Sub Thump', duration: 0.65, category: 'Impact' },
  { id: 'glitchZap', label: 'Glitch Zap', duration: 0.45, category: 'Crowd & FX' },
  { id: 'laserPew', label: 'Laser Pew', duration: 0.4, category: 'Crowd & FX' },
  { id: 'vinylScratch', label: 'Vinyl Scratch', duration: 0.7, category: 'Crowd & FX' },
  { id: 'applause', label: 'Applause Burst', duration: 1.8, category: 'Crowd & FX' },
];

export class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private exportDest: MediaStreamAudioDestinationNode | null = null;
  private beatBuffers = new Map<ProceduralBeatId, AudioBuffer>();
  private sfxBuffers = new Map<SfxId, AudioBuffer>();
  private activeSources: AudioBufferSourceNode[] = [];
  private elementNodes = new WeakMap<
    HTMLMediaElement,
    {
      source: MediaElementAudioSourceNode;
      hp: BiquadFilterNode;
      lp: BiquadFilterNode;
      gain: GainNode;
    }
  >();

  public hasContext(): boolean {
    return this.ctx !== null;
  }

  private hasUserActivation(): boolean {
    if (typeof navigator === 'undefined') return false;
    const ua = (navigator as Navigator & {
      userActivation?: { isActive?: boolean; hasBeenActive?: boolean };
    }).userActivation;
    if (!ua) return false;
    return Boolean(ua.isActive || ua.hasBeenActive);
  }

  private createStereoBuffer(length: number, sampleRate: number): AudioBuffer {
    if (this.ctx) {
      return this.ctx.createBuffer(2, length, sampleRate);
    }
    if (typeof AudioBuffer !== 'undefined') {
      return new AudioBuffer({ numberOfChannels: 2, length, sampleRate });
    }
    const offline = new OfflineAudioContext(2, length, sampleRate);
    return offline.createBuffer(2, length, sampleRate);
  }

  public ensureContext(fromUserGesture = false): AudioContext | null {
    if (!this.ctx) {
      if (!fromUserGesture) {
        return null;
      }
      const ua =
        typeof navigator !== 'undefined'
          ? (navigator as Navigator & {
              userActivation?: { isActive?: boolean; hasBeenActive?: boolean };
            }).userActivation
          : undefined;
      if (ua && !ua.isActive && !ua.hasBeenActive) {
        return null;
      }
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && (fromUserGesture || this.hasUserActivation())) {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getBeatBuffer(beatId: ProceduralBeatId = 'vlog-studio'): AudioBuffer {
    const cached = this.beatBuffers.get(beatId);
    if (cached) return cached;

    const meta = TRENDING_BEATS.find((b) => b.id === beatId) || TRENDING_BEATS[8];
    const sampleRate = this.ctx?.sampleRate || 44100;
    const duration = meta.duration;
    const length = Math.floor(sampleRate * duration);
    const buffer = this.createStereoBuffer(length, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    const beatDur = 60 / meta.bpm;
    const stepDur = beatDur / 2;

    let seed = beatId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 4242);
    const nextNoise = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 1073741823.5 - 1;
    };

    const chordSets: Record<TrendingBeatGenre, number[][]> = {
      Phonk: [
        [146.83, 174.61, 220.0, 261.63],
        [130.81, 164.81, 196.0, 246.94],
        [116.54, 146.83, 174.61, 220.0],
        [110.0, 138.59, 164.81, 207.65],
      ],
      'Lo-Fi': [
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 196.0, 246.94, 293.66],
        [146.83, 174.61, 220.0, 261.63],
        [196.0, 246.94, 293.66, 349.23],
      ],
      Vlog: [
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [261.63, 329.63, 392.0, 493.88],
        [196.0, 246.94, 293.66, 329.63],
      ],
      Cinematic: [
        [110.0, 164.81, 220.0, 261.63],
        [87.31, 130.81, 174.61, 220.0],
        [98.0, 146.83, 196.0, 246.94],
        [110.0, 164.81, 220.0, 329.63],
      ],
      'Bass Drop': [
        [130.81, 196.0, 261.63, 311.13],
        [116.54, 174.61, 233.08, 293.66],
        [103.83, 155.56, 207.65, 261.63],
        [123.47, 185.0, 246.94, 293.66],
      ],
      Acoustic: [
        [196.0, 246.94, 293.66, 392.0],
        [164.81, 196.0, 246.94, 329.63],
        [130.81, 164.81, 196.0, 261.63],
        [146.83, 220.0, 293.66, 369.99],
      ],
    };

    const chords = chordSets[meta.genre];
    const trackSeedOffset = (TRENDING_BEATS.findIndex((b) => b.id === beatId) + 1) * 0.08;
    let lpNoise = 0;

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const chordIdx = Math.floor(t / (beatDur * 4)) % chords.length;
      const chord = chords[chordIdx];
      const beatLocal = t % beatDur;
      const beatNum = Math.floor(t / beatDur);
      const stepIdx = Math.floor(t / stepDur);
      const stepLocal = t % stepDur;
      const noise = nextNoise();
      lpNoise += (noise - lpNoise) * 0.22;

      let sL = 0;
      let sR = 0;

      if (meta.genre === 'Phonk') {
        // Distorted 808 sub + 808 cowbell melody + snappy snare on 2 & 4
        const kickEnv = Math.exp(-beatLocal * 16);
        const kick = Math.tanh(Math.sin(2 * Math.PI * (46 + 90 * Math.exp(-beatLocal * 30)) * beatLocal) * 2.2) * kickEnv * 0.42;
        const snareActive = beatNum % 2 === 1;
        const snare = snareActive ? lpNoise * Math.exp(-beatLocal * 22) * 0.25 : 0;
        const cowNote = chord[stepIdx % 3] * (2 + (stepIdx % 2 === 0 ? 0.5 : 0));
        const cowEnv = Math.exp(-stepLocal * 18);
        const cowbell =
          (Math.sin(2 * Math.PI * cowNote * t) + 0.5 * Math.sin(2 * Math.PI * cowNote * 1.48 * t)) * cowEnv * 0.16;
        const hat = Math.sin(2 * Math.PI * 6400 * stepLocal) * Math.exp(-stepLocal * 42) * 0.06;
        sL = kick + snare + cowbell * 0.9 + hat;
        sR = kick + snare + cowbell * 1.1 + hat;
      } else if (meta.genre === 'Lo-Fi') {
        // Warm Rhodes chords + soft dusty kick + vinyl crackle
        let padL = 0;
        let padR = 0;
        for (let n = 0; n < chord.length; n++) {
          const f = chord[n];
          padL += Math.sin(2 * Math.PI * f * 1.002 * t) * 0.07;
          padR += Math.sin(2 * Math.PI * f * 0.998 * t) * 0.07;
        }
        const kickHit = beatNum % 2 === 0 || (beatNum % 4 === 3 && beatLocal > beatDur * 0.5);
        const kick = kickHit ? Math.sin(2 * Math.PI * (50 + 55 * Math.exp(-beatLocal * 25)) * beatLocal) * Math.exp(-beatLocal * 15) * 0.25 : 0;
        const rim = beatNum % 2 === 1 ? lpNoise * Math.exp(-beatLocal * 35) * 0.14 : 0;
        const vinyl = Math.abs(noise) > 0.988 ? noise * 0.06 : lpNoise * 0.015;
        sL = padL + kick + rim + vinyl;
        sR = padR + kick + rim + vinyl * 0.8;
      } else if (meta.genre === 'Cinematic') {
        // Deep brass/strings swell + taiko war drum hits
        const barT = t % (beatDur * 4);
        const swell = Math.sin((barT / (beatDur * 4)) * Math.PI) ** 0.75;
        let strL = 0;
        let strR = 0;
        for (let n = 0; n < chord.length; n++) {
          const f = chord[n];
          const saw = (2 * ((f * t) % 1) - 1) * 0.035 + Math.sin(2 * Math.PI * f * t) * 0.065;
          strL += saw * (n % 2 === 0 ? 1.05 : 0.9);
          strR += saw * (n % 2 === 0 ? 0.9 : 1.05);
        }
        const taiko =
          beatNum % 2 === 0
            ? Math.tanh(Math.sin(2 * Math.PI * (55 + 60 * Math.exp(-beatLocal * 18)) * beatLocal) * 1.5 + lpNoise * 0.35) *
              Math.exp(-beatLocal * 6.5) *
              0.38
            : 0;
        sL = strL * swell + taiko;
        sR = strR * swell + taiko;
      } else if (meta.genre === 'Bass Drop') {
        // Sidechained EDM saw lead + heavy sub-kick + crisp clap
        const sidechain = Math.min(1, beatLocal / (beatDur * 0.45));
        const leadNote = chord[stepIdx % chord.length] * 2;
        const leadSaw = ((2 * ((leadNote * t) % 1) - 1) * 0.1 + Math.sin(2 * Math.PI * leadNote * t) * 0.08) * sidechain;
        const kick = Math.sin(2 * Math.PI * (48 + 110 * Math.exp(-beatLocal * 34)) * beatLocal) * Math.exp(-beatLocal * 17) * 0.42;
        const sub = Math.sin(2 * Math.PI * (chord[0] * 0.5) * t) * sidechain * 0.16;
        const clap = beatNum % 2 === 1 ? lpNoise * Math.exp(-beatLocal * 20) * 0.2 : 0;
        sL = kick + sub + leadSaw * 0.95 + clap;
        sR = kick + sub + leadSaw * 1.05 + clap;
      } else if (meta.genre === 'Acoustic') {
        // Fingerpicked plucked nylon guitar notes + gentle cajon thump
        const pickNote = chord[stepIdx % chord.length] * (1 + (stepIdx % 2 === 1 ? 0 : 0.0));
        const pluckEnv = Math.exp(-stepLocal * 5.2);
        const pluck =
          (Math.sin(2 * Math.PI * pickNote * t) * 0.16 +
            Math.sin(2 * Math.PI * pickNote * 2 * t) * 0.07 * Math.exp(-stepLocal * 9) +
            Math.sin(2 * Math.PI * pickNote * 3 * t) * 0.03 * Math.exp(-stepLocal * 14)) *
          pluckEnv;
        const bassNote = chord[0] * 0.5;
        const bass = Math.sin(2 * Math.PI * bassNote * t) * Math.exp(-beatLocal * 4.5) * 0.14;
        const shaker = Math.sin(2 * Math.PI * 5600 * stepLocal) * Math.exp(-stepLocal * 38) * 0.03;
        sL = pluck * 1.05 + bass + shaker;
        sR = pluck * 0.92 + bass + shaker * 1.1;
      } else {
        // Vlog / Pop groove
        const barLocal = t % (beatDur * 4);
        const padEnv = Math.min(1, barLocal * 2.5) * Math.min(1, (beatDur * 4 - barLocal) * 2.5);
        let padL = 0;
        let padR = 0;
        for (let n = 0; n < chord.length; n++) {
          const freq = chord[n];
          const detune = (n % 2 === 0 ? 1 : -1) * (0.0025 + trackSeedOffset * 0.001);
          padL += Math.sin(2 * Math.PI * freq * (1 + detune) * t) * 0.055;
          padR += Math.sin(2 * Math.PI * freq * (1 - detune) * t) * 0.055;
        }
        const kick = Math.sin(2 * Math.PI * (52 + 85 * Math.exp(-beatLocal * 35)) * beatLocal) * Math.exp(-beatLocal * 21) * 0.24;
        const offBeatLocal = (t + beatDur * 0.5) % beatDur;
        const hat = Math.sin(2 * Math.PI * 5200 * offBeatLocal) * Math.sin(2 * Math.PI * 7300 * offBeatLocal) * Math.exp(-offBeatLocal * 45) * 0.045;
        const arpNote = chord[stepIdx % chord.length] * 2;
        const arp = Math.sin(2 * Math.PI * arpNote * t) * Math.exp(-stepLocal * 11) * 0.075;
        sL = padL * padEnv + kick + hat + arp * 0.85;
        sR = padR * padEnv + kick + hat + arp * 1.1;
      }

      left[i] = Math.tanh(sL * 0.95);
      right[i] = Math.tanh(sR * 0.95);
    }

    this.beatBuffers.set(beatId, buffer);
    return buffer;
  }

  public getProceduralBuffer(): AudioBuffer {
    return this.getBeatBuffer('vlog-studio');
  }

  public previewBeat(beatId: ProceduralBeatId): void {
    this.stopAllProcedural();
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const buffer = this.getBeatBuffer(beatId);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = 0.82;
    src.connect(gain);
    gain.connect(this.masterGain);
    src.start(0, 0, Math.min(4.5, buffer.duration));
    this.activeSources.push(src);
  }

  public getSfxBuffer(sfxId: SfxId): AudioBuffer {
    const cached = this.sfxBuffers.get(sfxId);
    if (cached) return cached;

    const meta = SFX_CATALOG.find((s) => s.id === sfxId) || SFX_CATALOG[0];
    const sr = this.ctx?.sampleRate || 44100;
    const len = Math.max(1, Math.floor(sr * meta.duration));
    const buf = this.createStereoBuffer(len, sr);
    const L = buf.getChannelData(0);
    const R = buf.getChannelData(1);

    let seed = sfxId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 1337);
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 1073741823.5 - 1;
    };

    let lpL = 0;
    let lpR = 0;

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const p = t / meta.duration;
      let sampleL = 0;
      let sampleR = 0;

      switch (sfxId) {
        case 'whoosh': {
          const env = Math.sin(p * Math.PI) ** 1.6;
          const cutoff = 0.04 + 0.35 * Math.sin(p * Math.PI);
          lpL += (nextRand() - lpL) * cutoff;
          lpR += (nextRand() - lpR) * cutoff;
          const air = Math.sin(2 * Math.PI * (140 + 260 * p) * t) * 0.12;
          sampleL = (lpL * 0.95 + air) * env;
          sampleR = (lpR * 0.95 + air) * env;
          break;
        }
        case 'swooshHit': {
          const swoop = p < 0.45 ? Math.sin((p / 0.45) * Math.PI * 0.5) : 0;
          const hitT = Math.max(0, t - meta.duration * 0.42);
          const hit = p >= 0.42 ? Math.sin(2 * Math.PI * (110 * Math.exp(-hitT * 8)) * hitT) * Math.exp(-hitT * 10) : 0;
          lpL += (nextRand() - lpL) * 0.18;
          sampleL = lpL * swoop * 0.6 + hit * 0.85;
          sampleR = lpL * swoop * 0.6 + hit * 0.85;
          break;
        }
        case 'riser': {
          const freq = 90 + Math.pow(p, 2.2) * 1400;
          const env = Math.pow(p, 1.4) * (1 - Math.max(0, (p - 0.94) / 0.06));
          const tone = Math.sin(2 * Math.PI * freq * t) + 0.4 * Math.sin(2 * Math.PI * freq * 1.5 * t);
          lpL += (nextRand() - lpL) * (0.05 + p * 0.45);
          sampleL = (tone * 0.38 + lpL * 0.4) * env;
          sampleR = (tone * 0.38 + lpL * 0.42) * env;
          break;
        }
        case 'pop': {
          const freq = 220 + 520 * Math.exp(-t * 28);
          const env = Math.exp(-t * 24) * Math.min(1, t * 400);
          const s = Math.sin(2 * Math.PI * freq * t) * env * 0.85;
          sampleL = s;
          sampleR = s;
          break;
        }
        case 'ding': {
          const env = Math.exp(-t * 5.2);
          const s =
            (Math.sin(2 * Math.PI * 1046.5 * t) * 0.55 +
              Math.sin(2 * Math.PI * 2093 * t) * 0.25 +
              Math.sin(2 * Math.PI * 3136 * t) * 0.12) *
            env;
          sampleL = s;
          sampleR = s * 0.96;
          break;
        }
        case 'bell': {
          const env = Math.exp(-t * 3.8);
          const s =
            (Math.sin(2 * Math.PI * 880 * t) * 0.45 +
              Math.sin(2 * Math.PI * 1318.5 * t) * 0.35 +
              Math.sin(2 * Math.PI * 2637 * t) * 0.16) *
            env;
          sampleL = s;
          sampleR = s;
          break;
        }
        case 'coinSpark': {
          const freq = t < 0.08 ? 987.77 : 1318.51;
          const env = Math.exp(-Math.max(0, t - (t < 0.08 ? 0 : 0.08)) * 9);
          const s = (Math.sin(2 * Math.PI * freq * t) * 0.6 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.2) * env;
          sampleL = s;
          sampleR = s;
          break;
        }
        case 'shutter': {
          const click1 = t < 0.035 ? nextRand() * Math.exp(-t * 110) : 0;
          const click2 = t >= 0.08 && t < 0.15 ? nextRand() * Math.exp(-(t - 0.08) * 90) : 0;
          const body = Math.sin(2 * Math.PI * 1800 * t) * Math.exp(-t * 80) * 0.25;
          sampleL = (click1 + click2) * 0.9 + body;
          sampleR = sampleL;
          break;
        }
        case 'bassDrop': {
          const freq = 140 * Math.exp(-t * 2.8) + 34;
          const env = Math.min(1, t * 180) * Math.exp(-t * 2.1);
          const sub = Math.sin(2 * Math.PI * freq * t);
          const grit = Math.tanh(sub * 1.8) * 0.85;
          sampleL = grit * env;
          sampleR = grit * env;
          break;
        }
        case 'cinematicBoom': {
          const freq = 95 * Math.exp(-t * 3.5) + 32;
          const env = Math.min(1, t * 140) * Math.exp(-t * 1.85);
          lpL += (nextRand() - lpL) * 0.08;
          const impact = Math.tanh((Math.sin(2 * Math.PI * freq * t) * 0.9 + lpL * 0.45) * 1.5);
          sampleL = impact * env;
          sampleR = impact * env;
          break;
        }
        case 'subThump': {
          const freq = 120 * Math.exp(-t * 14) + 42;
          const env = Math.min(1, t * 260) * Math.exp(-t * 6.5);
          const s = Math.sin(2 * Math.PI * freq * t) * env * 0.95;
          sampleL = s;
          sampleR = s;
          break;
        }
        case 'glitchZap': {
          const step = Math.floor(t * 48);
          const f = 180 + ((step * 373) % 1400);
          const env = Math.exp(-t * 5.5);
          const sq = Math.sin(2 * Math.PI * f * t) > 0 ? 0.5 : -0.5;
          sampleL = (sq * 0.65 + nextRand() * 0.35) * env;
          sampleR = (sq * 0.65 - nextRand() * 0.35) * env;
          break;
        }
        case 'laserPew': {
          const freq = 1650 * Math.exp(-t * 8.5) + 120;
          const env = Math.exp(-t * 6.5) * Math.min(1, t * 300);
          const s = Math.sin(2 * Math.PI * freq * t) * env * 0.78;
          sampleL = s;
          sampleR = s;
          break;
        }
        case 'vinylScratch': {
          const wobble = Math.sin(2 * Math.PI * 6.5 * t);
          const phase = Math.sin(2 * Math.PI * (240 + wobble * 180) * t);
          lpL += (nextRand() - lpL) * 0.25;
          const env = Math.sin(p * Math.PI) ** 0.7;
          const s = (phase * 0.45 + lpL * 0.55) * env;
          sampleL = s;
          sampleR = s * 0.95;
          break;
        }
        case 'applause': {
          const env = Math.sin(p * Math.PI) ** 0.8;
          const clapBurst = Math.sin(t * 28) > 0.35 || Math.cos(t * 41) > 0.45 ? 1 : 0.45;
          lpL += (nextRand() - lpL) * 0.32;
          lpR += (nextRand() - lpR) * 0.32;
          sampleL = lpL * env * clapBurst * 0.85;
          sampleR = lpR * env * clapBurst * 0.85;
          break;
        }
      }

      L[i] = Math.tanh(sampleL);
      R[i] = Math.tanh(sampleR);
    }

    this.sfxBuffers.set(sfxId, buf);
    return buf;
  }

  public previewSfx(sfxId: SfxId): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) return;
    const buffer = this.getSfxBuffer(sfxId);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = 0.85;
    src.connect(gain);
    gain.connect(this.masterGain);
    src.start();
    this.activeSources.push(src);
  }

  public startExportRouting(): MediaStream {
    const ctx = this.ensureContext(true);
    if (!ctx) return new MediaStream();
    if (!this.exportDest) {
      this.exportDest = ctx.createMediaStreamDestination();
    }
    if (this.masterGain) {
      this.masterGain.connect(this.exportDest);
    }
    return this.exportDest.stream;
  }

  public stopExportRouting(): void {
    if (this.masterGain && this.exportDest) {
      try {
        this.masterGain.disconnect(this.exportDest);
      } catch {
        // already disconnected
      }
    }
  }

  public attachMediaElement(el: HTMLMediaElement, volume: number, reduceNoise = false): void {
    const ctx = this.ensureContext(false);
    if (!ctx || !this.masterGain) {
      el.volume = Math.min(1, Math.max(0, volume));
      return;
    }
    let node = this.elementNodes.get(el);
    if (!node) {
      try {
        const source = ctx.createMediaElementSource(el);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.Q.value = 0.7;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.Q.value = 0.7;

        const gain = ctx.createGain();
        source.connect(hp);
        hp.connect(lp);
        lp.connect(gain);
        gain.connect(this.masterGain);
        node = { source, hp, lp, gain };
        this.elementNodes.set(el, node);
      } catch {
        el.volume = Math.min(1, Math.max(0, volume));
        return;
      }
    }
    node.hp.frequency.setTargetAtTime(reduceNoise ? 120 : 20, ctx.currentTime, 0.02);
    node.lp.frequency.setTargetAtTime(reduceNoise ? 4800 : 20000, ctx.currentTime, 0.02);
    node.gain.gain.setTargetAtTime(Math.max(0, Math.min(2, volume)), ctx.currentTime, 0.02);
  }

  public async detectBeatMarkers(clip: AudioClip): Promise<number[]> {
    let buffer: AudioBuffer | null = null;

    if (clip.sourceType === 'procedural') {
      buffer = this.getBeatBuffer(clip.proceduralTrackId || 'vlog-studio');
    } else if (clip.mediaUrl) {
      try {
        const resp = await fetch(clip.mediaUrl);
        const arr = await resp.arrayBuffer();
        const decoder =
          this.ctx || new OfflineAudioContext(1, 1, 44100);
        buffer = await decoder.decodeAudioData(arr.slice(0));
      } catch {
        buffer = null;
      }
    }

    if (!buffer) {
      const fallback: number[] = [];
      for (let t = 0.5; t < clip.duration - 0.1; t += 0.5) {
        fallback.push(Number(t.toFixed(2)));
      }
      return fallback;
    }

    const ch = buffer.getChannelData(0);
    const sr = buffer.sampleRate;
    const hopSec = 0.04;
    const hopSamples = Math.max(256, Math.floor(sr * hopSec));
    const energies: number[] = [];

    const maxClipTime = Math.min(clip.duration, buffer.duration / Math.max(0.25, clip.speed));
    const maxSamples = Math.min(ch.length, Math.floor((clip.sourceOffset + maxClipTime * clip.speed) * sr));
    const startSample = Math.min(ch.length, Math.floor(clip.sourceOffset * sr));

    for (let i = startSample; i + hopSamples <= maxSamples; i += hopSamples) {
      let sum = 0;
      for (let j = 0; j < hopSamples; j++) {
        const s = ch[i + j];
        sum += s * s;
      }
      energies.push(Math.sqrt(sum / hopSamples));
    }

    if (energies.length === 0) return [];

    const markers: number[] = [];
    const windowSize = 12;
    let lastBeatTime = -1;

    for (let i = 1; i < energies.length - 1; i++) {
      const startW = Math.max(0, i - windowSize);
      const endW = Math.min(energies.length, i + windowSize);
      let avg = 0;
      for (let k = startW; k < endW; k++) avg += energies[k];
      avg /= Math.max(1, endW - startW);

      const e = energies[i];
      const localSec = (i * hopSec) / Math.max(0.25, clip.speed);
      if (
        e > avg * 1.28 &&
        e > 0.03 &&
        e >= energies[i - 1] &&
        e >= energies[i + 1] &&
        localSec - lastBeatTime >= 0.34
      ) {
        markers.push(Number(localSec.toFixed(2)));
        lastBeatTime = localSec;
        if (markers.length >= 48) break;
      }
    }

    if (markers.length < 2) {
      for (let t = 0.5; t < clip.duration - 0.1; t += 0.5) {
        markers.push(Number(t.toFixed(2)));
      }
    }
    return markers;
  }

  public stopAllProcedural(): void {
    for (const src of this.activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    this.activeSources = [];
  }

  public schedulePlayback(
    playheadTime: number,
    audioClips: AudioClip[],
    videoClips: VideoClip[],
    fromUserGesture = false
  ): void {
    this.stopAllProcedural();
    const ctx = this.ensureContext(fromUserGesture);
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const totalEnd = Math.max(
      0,
      ...videoClips.map((c) => c.startTime + c.duration),
      ...audioClips.map((a) => a.startTime + a.duration)
    );

    if (playheadTime >= totalEnd) return;

    for (const clip of audioClips) {
      const clipEnd = clip.startTime + clip.duration;
      if (clipEnd <= playheadTime) continue;

      if (clip.sourceType === 'procedural') {
        const procBuffer = this.getBeatBuffer(clip.proceduralTrackId || 'vlog-studio');
        const delay = Math.max(0, clip.startTime - playheadTime);
        const elapsedInClip = Math.max(0, playheadTime - clip.startTime);
        const offsetInMedia = (clip.sourceOffset + elapsedInClip * clip.speed) % procBuffer.duration;
        const remainingDuration = Math.max(0.05, clip.duration - elapsedInClip);

        const src = ctx.createBufferSource();
        src.buffer = procBuffer;
        src.loop = true;
        src.playbackRate.value = clip.speed;

        const gain = ctx.createGain();
        gain.gain.value = Math.max(0, Math.min(2, clip.volume));

        if (clip.reduceNoise) {
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 120;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 4800;
          src.connect(hp);
          hp.connect(lp);
          lp.connect(gain);
        } else {
          src.connect(gain);
        }
        gain.connect(this.masterGain);

        src.start(now + delay, offsetInMedia, remainingDuration);
        this.activeSources.push(src);
      } else if (clip.sourceType === 'sfx' && clip.sfxId) {
        const sfxBuf = this.getSfxBuffer(clip.sfxId);
        const delay = Math.max(0, clip.startTime - playheadTime);
        const elapsedInClip = Math.max(0, playheadTime - clip.startTime);
        const offsetInMedia = Math.min(sfxBuf.duration - 0.02, Math.max(0, elapsedInClip * clip.speed));
        const remainingDuration = Math.max(0.05, Math.min(clip.duration - elapsedInClip, sfxBuf.duration - offsetInMedia));

        if (remainingDuration > 0.02) {
          const src = ctx.createBufferSource();
          src.buffer = sfxBuf;
          src.playbackRate.value = clip.speed;

          const gain = ctx.createGain();
          gain.gain.value = Math.max(0, Math.min(2, clip.volume));

          src.connect(gain);
          gain.connect(this.masterGain);

          src.start(now + delay, offsetInMedia, remainingDuration);
          this.activeSources.push(src);
        }
      }
    }
  }
}
