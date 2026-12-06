import { EffectCategory, VisualEffect } from '../types/editor';

export interface EffectCatalogItem {
  id: VisualEffect;
  label: string;
  category: Exclude<EffectCategory, 'all'>;
  swatch: string;
  usesColor?: boolean;
}

export const EFFECT_CATEGORIES: { id: EffectCategory; label: string }[] = [
  { id: 'all', label: 'All (68)' },
  { id: 'trending', label: 'Trending' },
  { id: 'beauty', label: 'Beauty & Glow' },
  { id: 'lens', label: 'Lens & Blur' },
  { id: 'nightclub', label: 'Nightclub' },
  { id: 'retro', label: 'Retro & Film' },
  { id: 'distortion', label: 'Distortion' },
  { id: 'nature', label: 'Nature' },
  { id: 'color', label: 'Color & Mood' },
];

export const EFFECT_CATALOG: EffectCatalogItem[] = [
  // Trending / Viral (12)
  { id: 'velocityZoom', label: 'Velocity Zoom', category: 'trending', swatch: 'from-cyan-400/45 to-blue-600/45' },
  { id: 'beatShake', label: 'Beat Shake', category: 'trending', swatch: 'from-amber-400/45 to-rose-500/45' },
  { id: 'haloBlur', label: 'Halo Blur', category: 'trending', swatch: 'from-sky-400/45 to-indigo-500/45', usesColor: true },
  { id: 'diamondZoom', label: 'Diamond Zoom', category: 'trending', swatch: 'from-teal-400/45 to-cyan-500/45' },
  { id: 'chromaticAberration', label: 'Chromatic Aberration', category: 'trending', swatch: 'from-rose-500/45 to-cyan-500/45' },
  { id: 'flashWhite', label: 'Flash White', category: 'trending', swatch: 'from-zinc-100/50 to-zinc-500/35' },
  { id: 'flashBlack', label: 'Flash Black', category: 'trending', swatch: 'from-zinc-700/60 to-black/80' },
  { id: 'cameraJolt', label: 'Camera Jolt', category: 'trending', swatch: 'from-orange-500/45 to-amber-500/45' },
  { id: 'whipBlur', label: 'Whip Blur', category: 'trending', swatch: 'from-blue-400/40 to-cyan-500/45' },
  { id: 'focusPull', label: 'Focus Pull', category: 'trending', swatch: 'from-indigo-400/45 to-slate-600/45' },
  { id: 'tiktokRgbSplit', label: 'TikTok RGB Split', category: 'trending', swatch: 'from-pink-500/50 to-cyan-400/50' },
  { id: 'reelsGlow', label: 'Reels Glow', category: 'trending', swatch: 'from-amber-300/45 to-cyan-400/45', usesColor: true },

  // Lens & Blur (10)
  { id: 'gaussianBlur', label: 'Gaussian Blur', category: 'lens', swatch: 'from-slate-400/40 to-slate-700/45' },
  { id: 'motionBlur', label: 'Motion Blur', category: 'lens', swatch: 'from-cyan-500/40 to-blue-700/45' },
  { id: 'radialZoomBlur', label: 'Radial Zoom Blur', category: 'lens', swatch: 'from-sky-400/45 to-violet-600/45' },
  { id: 'fisheyeWide', label: 'Fisheye Wide', category: 'lens', swatch: 'from-indigo-500/45 to-purple-600/45' },
  { id: 'tiltShift', label: 'Tilt-Shift', category: 'lens', swatch: 'from-emerald-400/40 to-sky-500/45' },
  { id: 'prismSplit', label: 'Prism Split', category: 'lens', swatch: 'from-fuchsia-400/45 to-cyan-400/45' },
  { id: 'lensFlare', label: 'Lens Flare', category: 'lens', swatch: 'from-amber-300/50 to-cyan-400/35', usesColor: true },
  { id: 'softDreamyGlow', label: 'Soft Dreamy Glow', category: 'lens', swatch: 'from-pink-300/45 to-indigo-400/40', usesColor: true },
  { id: 'vignetteDark', label: 'Vignette Dark', category: 'lens', swatch: 'from-zinc-700/60 to-black/85' },
  { id: 'vignetteWhite', label: 'Vignette White', category: 'lens', swatch: 'from-zinc-200/45 to-zinc-400/30' },

  // Nightclub & Party (10)
  { id: 'strobeFlash', label: 'Strobe Flash', category: 'nightclub', swatch: 'from-white/45 to-fuchsia-500/45' },
  { id: 'neonEdgeOutline', label: 'Neon Edge Outline', category: 'nightclub', swatch: 'from-fuchsia-500/50 to-cyan-400/50', usesColor: true },
  { id: 'laserBeams', label: 'Laser Beams', category: 'nightclub', swatch: 'from-cyan-400/50 to-emerald-400/45', usesColor: true },
  { id: 'discoColorCycle', label: 'Disco Color Cycle', category: 'nightclub', swatch: 'from-emerald-400/45 to-rose-500/45' },
  { id: 'bassPulse', label: 'Bass Pulse', category: 'nightclub', swatch: 'from-pink-500/45 to-indigo-600/45' },
  { id: 'clubSpotlight', label: 'Club Spotlight', category: 'nightclub', swatch: 'from-amber-300/45 to-violet-600/45', usesColor: true },
  { id: 'electricSparks', label: 'Electric Sparks', category: 'nightclub', swatch: 'from-cyan-300/50 to-blue-500/50', usesColor: true },
  { id: 'cyberpunkGrid', label: 'Cyberpunk Grid', category: 'nightclub', swatch: 'from-fuchsia-500/45 to-cyan-400/45', usesColor: true },
  { id: 'uvBlacklight', label: 'UV Blacklight', category: 'nightclub', swatch: 'from-violet-600/55 to-indigo-900/60' },
  { id: 'glitchStrobe', label: 'Glitch Strobe', category: 'nightclub', swatch: 'from-rose-500/50 to-cyan-400/50' },

  // Retro & Film (10)
  { id: 'vhs90s', label: '90s VHS Tape', category: 'retro', swatch: 'from-amber-500/45 to-rose-500/45' },
  { id: 'camcorderRec', label: 'Camcorder REC Overlay', category: 'retro', swatch: 'from-red-500/45 to-zinc-700/55' },
  { id: 'super8Grain', label: 'Super 8 Film Grain', category: 'retro', swatch: 'from-stone-400/45 to-stone-700/55' },
  { id: 'sepiaScratch', label: 'Sepia Scratch', category: 'retro', swatch: 'from-amber-700/55 to-yellow-900/55' },
  { id: 'crtScanlines', label: 'CRT TV Scanlines', category: 'retro', swatch: 'from-emerald-600/40 to-zinc-800/65' },
  { id: 'vintageBurn', label: 'Vintage Burn', category: 'retro', swatch: 'from-orange-500/50 to-red-700/45' },
  { id: 'polaroidFade', label: 'Polaroid Fade', category: 'retro', swatch: 'from-stone-200/40 to-amber-300/35' },
  { id: 'warmSunset', label: 'Warm Sunset', category: 'retro', swatch: 'from-orange-400/50 to-rose-500/40' },
  { id: 'kodakGold', label: 'Kodak Gold', category: 'retro', swatch: 'from-amber-400/50 to-yellow-600/45' },
  { id: 'silentFlicker', label: 'Silent Movie Flicker', category: 'retro', swatch: 'from-zinc-400/45 to-zinc-800/65' },

  // Distortion & Glitch (10)
  { id: 'glitchMatrix', label: 'Glitch Matrix', category: 'distortion', swatch: 'from-emerald-400/45 to-rose-500/45' },
  { id: 'waveRipple', label: 'Wave Ripple', category: 'distortion', swatch: 'from-cyan-500/45 to-blue-600/45' },
  { id: 'swirlVortex', label: 'Swirl Vortex', category: 'distortion', swatch: 'from-violet-500/50 to-cyan-500/45' },
  { id: 'earthquake', label: 'Earthquake', category: 'distortion', swatch: 'from-red-600/50 to-amber-500/45' },
  { id: 'mirrorKaleidoscope', label: 'Mirror Kaleidoscope', category: 'distortion', swatch: 'from-fuchsia-500/45 to-teal-400/45' },
  { id: 'pixelate8Bit', label: 'Pixelate 8-Bit', category: 'distortion', swatch: 'from-violet-400/40 to-fuchsia-500/45' },
  { id: 'tvStaticNoise', label: 'TV Static Noise', category: 'distortion', swatch: 'from-zinc-300/40 to-zinc-700/55' },
  { id: 'meltDistort', label: 'Melt Distort', category: 'distortion', swatch: 'from-pink-500/45 to-amber-400/45' },
  { id: 'split2x2', label: 'Split Screen 2x2', category: 'distortion', swatch: 'from-cyan-500/45 to-indigo-600/45' },
  { id: 'split3x3', label: 'Split Screen 3x3', category: 'distortion', swatch: 'from-blue-500/45 to-violet-600/45' },

  // Nature & Particles (8)
  { id: 'fallingSnow', label: 'Falling Snow', category: 'nature', swatch: 'from-sky-200/45 to-blue-500/40' },
  { id: 'heavyRain', label: 'Heavy Rain', category: 'nature', swatch: 'from-slate-400/45 to-cyan-700/50' },
  { id: 'goldenSunbeams', label: 'Golden Sunbeams', category: 'nature', swatch: 'from-amber-300/55 to-orange-500/40', usesColor: true },
  { id: 'floatingFireflies', label: 'Floating Fireflies', category: 'nature', swatch: 'from-lime-300/45 to-amber-500/45', usesColor: true },
  { id: 'risingEmbers', label: 'Rising Embers/Sparks', category: 'nature', swatch: 'from-orange-500/55 to-red-600/45', usesColor: true },
  { id: 'confettiParty', label: 'Confetti Party', category: 'nature', swatch: 'from-pink-400/50 to-cyan-400/50' },
  { id: 'cherryBlossoms', label: 'Cherry Blossom Petals', category: 'nature', swatch: 'from-pink-300/50 to-rose-400/45' },
  { id: 'dustMotes', label: 'Dust Motes', category: 'nature', swatch: 'from-amber-200/40 to-stone-500/35' },

  // Color & Mood (5)
  { id: 'thermalVision', label: 'Thermal Vision', category: 'color', swatch: 'from-red-500/55 to-blue-600/55' },
  { id: 'xrayNegative', label: 'X-Ray Negative', category: 'color', swatch: 'from-cyan-300/50 to-slate-800/70' },
  { id: 'duotoneCyanPink', label: 'Duo-Tone Cyan/Pink', category: 'color', swatch: 'from-cyan-400/50 to-pink-500/50', usesColor: true },
  { id: 'comicHalftone', label: 'Comic Halftone', category: 'color', swatch: 'from-yellow-400/50 to-cyan-500/45' },
  { id: 'sketchOutline', label: 'Sketch Outline', category: 'color', swatch: 'from-zinc-200/45 to-zinc-600/45' },

  // Beauty & Glow (3)
  { id: 'skinSoften', label: 'Skin Soften', category: 'beauty', swatch: 'from-rose-300/45 to-amber-200/45' },
  { id: 'neonBodyRimGlow', label: 'Neon Body Rim Glow', category: 'beauty', swatch: 'from-cyan-400/55 to-fuchsia-500/55', usesColor: true },
  { id: 'dreamyHighlight', label: 'Dreamy Highlight', category: 'beauty', swatch: 'from-amber-200/50 to-pink-400/45', usesColor: true },
];

export interface EffectPreTransform {
  scale: number;
  rot: number;
  dx: number;
  dy: number;
  blurPx: number;
  hueDeg: number;
  contrastPct: number;
  brightnessPct: number;
  saturatePct: number;
  sepiaPct: number;
  invertPct: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(34, 211, 238, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(34, 211, 238, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

export function getEffectPreTransform(
  effect: VisualEffect,
  intensityPct: number,
  speedMult: number,
  globalTime: number,
  w: number,
  h: number
): EffectPreTransform {
  const res: EffectPreTransform = {
    scale: 1,
    rot: 0,
    dx: 0,
    dy: 0,
    blurPx: 0,
    hueDeg: 0,
    contrastPct: 100,
    brightnessPct: 100,
    saturatePct: 100,
    sepiaPct: 0,
    invertPct: 0,
  };
  if (effect === 'none') return res;

  const k = clamp(intensityPct / 100, 0, 1);
  const t = globalTime * clamp(speedMult, 0.1, 3);

  switch (effect) {
    case 'velocityZoom': {
      const p = Math.pow(0.5 + 0.5 * Math.sin(t * 4.2), 2);
      res.scale = 1 + 0.28 * p * k;
      break;
    }
    case 'beatShake': {
      const beat = Math.pow(1 - (t % 0.55) / 0.55, 2);
      res.dx = Math.sin(t * 48) * w * 0.025 * beat * k;
      res.dy = Math.cos(t * 41) * h * 0.025 * beat * k;
      res.scale = 1 + 0.06 * beat * k;
      break;
    }
    case 'diamondZoom': {
      const p = 0.5 + 0.5 * Math.sin(t * 3.2);
      res.scale = 1 + 0.2 * p * k;
      res.rot = Math.sin(t * 1.6) * 0.09 * k;
      break;
    }
    case 'cameraJolt': {
      const pulse = (t % 1.1) < 0.18 ? 1 : 0;
      res.dx = pulse * Math.sin(t * 70) * w * 0.03 * k;
      res.dy = pulse * Math.cos(t * 63) * h * 0.03 * k;
      res.scale = 1 + pulse * 0.08 * k;
      break;
    }
    case 'focusPull': {
      res.blurPx = (0.5 + 0.5 * Math.sin(t * 2.4)) * 12 * k;
      res.scale = 1 + (0.5 + 0.5 * Math.sin(t * 2.4)) * 0.05 * k;
      break;
    }
    case 'gaussianBlur':
      res.blurPx = 15 * k;
      break;
    case 'discoColorCycle':
      res.hueDeg = ((t * 150) % 360) * k;
      res.saturatePct = 100 + Math.round(50 * k);
      break;
    case 'bassPulse': {
      const kick = Math.pow(1 - (t % 0.5) / 0.5, 2.5);
      res.scale = 1 + 0.22 * kick * k;
      break;
    }
    case 'uvBlacklight':
      res.contrastPct = 100 + Math.round(45 * k);
      res.saturatePct = 100 + Math.round(85 * k);
      res.hueDeg = -55 * k;
      break;
    case 'sepiaScratch':
      res.sepiaPct = Math.round(78 * k);
      break;
    case 'polaroidFade':
      res.contrastPct = Math.round(100 - 22 * k);
      res.brightnessPct = Math.round(100 + 14 * k);
      res.saturatePct = Math.round(100 - 25 * k);
      break;
    case 'kodakGold':
      res.contrastPct = Math.round(100 + 22 * k);
      res.saturatePct = Math.round(100 + 35 * k);
      res.sepiaPct = Math.round(24 * k);
      break;
    case 'silentFlicker':
      res.saturatePct = Math.round(100 - 100 * k);
      res.contrastPct = Math.round(100 + 35 * k);
      res.brightnessPct = Math.round(100 + Math.sin(t * 38) * 18 * k);
      break;
    case 'earthquake':
      res.dx = Math.sin(t * 64) * w * 0.042 * k;
      res.dy = Math.cos(t * 59) * h * 0.042 * k;
      res.rot = Math.sin(t * 48) * 0.06 * k;
      break;
    case 'thermalVision':
      res.saturatePct = Math.round(100 + 180 * k);
      res.contrastPct = Math.round(100 + 60 * k);
      res.hueDeg = 140 * k;
      break;
    case 'xrayNegative':
      res.invertPct = Math.round(100 * k);
      res.saturatePct = Math.round(100 - 65 * k);
      res.contrastPct = Math.round(100 + 35 * k);
      break;
    case 'comicHalftone':
      res.contrastPct = Math.round(100 + 65 * k);
      res.saturatePct = Math.round(100 + 55 * k);
      break;
    case 'skinSoften':
      res.brightnessPct = Math.round(100 + 8 * k);
      res.contrastPct = Math.round(100 - 10 * k);
      res.saturatePct = Math.round(100 + 6 * k);
      break;
    case 'dreamyHighlight':
      res.brightnessPct = Math.round(100 + 12 * k);
      res.saturatePct = Math.round(100 + 14 * k);
      break;
    default:
      break;
  }

  return res;
}

// Reusable scratch buffers to keep 60fps memory-allocation-free without OffscreenCanvas quirks
let scratchA: HTMLCanvasElement | null = null;
let scratchTiny: HTMLCanvasElement | null = null;
let halftonePattern: CanvasPattern | null = null;

function makeBufferCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function getScratch(w: number, h: number): HTMLCanvasElement {
  if (!scratchA) scratchA = makeBufferCanvas(w, h);
  if (scratchA.width !== w || scratchA.height !== h) {
    scratchA.width = w;
    scratchA.height = h;
  }
  return scratchA;
}

function getTiny(w: number, h: number): HTMLCanvasElement {
  if (!scratchTiny) scratchTiny = makeBufferCanvas(w, h);
  if (scratchTiny.width !== w || scratchTiny.height !== h) {
    scratchTiny.width = w;
    scratchTiny.height = h;
  }
  return scratchTiny;
}

function getHalftonePattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (halftonePattern) return halftonePattern;
  const pCanvas = makeBufferCanvas(12, 12);
  const pCtx = pCanvas.getContext('2d');
  if (pCtx) {
    pCtx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    pCtx.beginPath();
    pCtx.arc(6, 6, 3.2, 0, Math.PI * 2);
    pCtx.fill();
    halftonePattern = ctx.createPattern(pCanvas, 'repeat');
  }
  return halftonePattern;
}

export function applyEffectPostPass(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  effect: VisualEffect,
  intensityPct: number,
  speedMult: number,
  effectColor: string,
  globalTime: number,
  w: number,
  h: number
): void {
  if (
    effect === 'none' ||
    effect === 'velocityZoom' ||
    effect === 'beatShake' ||
    effect === 'diamondZoom' ||
    effect === 'cameraJolt' ||
    effect === 'focusPull' ||
    effect === 'gaussianBlur' ||
    effect === 'discoColorCycle' ||
    effect === 'bassPulse' ||
    effect === 'earthquake' ||
    effect === 'polaroidFade' ||
    effect === 'kodakGold'
  ) {
    // Pure transform/filter effects (except polaroid border or subtle tint handled below if needed)
    if (effect === 'polaroidFade') {
      const k = clamp(intensityPct / 100, 0, 1);
      ctx.strokeStyle = `rgba(245, 245, 240, ${(0.85 * k).toFixed(2)})`;
      ctx.lineWidth = Math.round(Math.min(w, h) * 0.04 * k);
      ctx.strokeRect(0, 0, w, h);
    }
    return;
  }

  const k = clamp(intensityPct / 100, 0, 1);
  if (k <= 0.01) return;
  const t = globalTime * clamp(speedMult, 0.1, 3);
  const tint = effectColor || '#22D3EE';

  const scratch = getScratch(w, h);
  const sCtx = scratch.getContext('2d');
  if (!sCtx) return;

  switch (effect) {
    case 'haloBlur':
    case 'softDreamyGlow':
    case 'reelsGlow': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.filter = `blur(${(18 * k).toFixed(1)}px) brightness(125%)`;
      sCtx.drawImage(sourceCanvas, 0, 0);
      sCtx.filter = 'none';
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = (effect === 'haloBlur' ? 0.65 : 0.5) * k;
      ctx.drawImage(scratch, 0, 0);
      ctx.fillStyle = hexToRgba(tint, 0.16 * k);
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      break;
    }

    case 'chromaticAberration':
    case 'tiktokRgbSplit': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      const wave = effect === 'tiktokRgbSplit' ? Math.sin(t * 9) : 0.75 + 0.25 * Math.sin(t * 5);
      const offX = Math.max(3, w * 0.02 * k * wave);
      const offY = effect === 'tiktokRgbSplit' ? Math.cos(t * 9) * 4 * k : 1.5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.42 * k;
      ctx.drawImage(scratch, -offX, -offY);
      ctx.drawImage(scratch, offX, offY);
      ctx.restore();
      break;
    }

    case 'flashWhite': {
      const flash = Math.pow(Math.max(0, Math.sin(t * 4.5)), 8) * 0.88 * k;
      if (flash > 0.01) {
        ctx.fillStyle = `rgba(255, 255, 255, ${flash})`;
        ctx.fillRect(0, 0, w, h);
      }
      break;
    }

    case 'flashBlack': {
      const dark = Math.pow(Math.max(0, Math.sin(t * 4.2)), 6) * 0.92 * k;
      if (dark > 0.01) {
        ctx.fillStyle = `rgba(0, 0, 0, ${dark})`;
        ctx.fillRect(0, 0, w, h);
      }
      break;
    }

    case 'whipBlur':
    case 'motionBlur': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      ctx.save();
      const dir = effect === 'whipBlur' ? Math.sin(t * 6) * 1.6 : Math.sin(t * 2.5);
      for (let i = 1; i <= 5; i++) {
        ctx.globalAlpha = (0.2 / i) * k;
        ctx.drawImage(scratch, dir * i * 11 * k, 0);
      }
      ctx.restore();
      break;
    }

    case 'radialZoomBlur': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      ctx.save();
      for (let i = 1; i <= 4; i++) {
        const sc = 1 + i * 0.035 * k;
        ctx.save();
        ctx.globalAlpha = (0.24 / i) * k;
        ctx.translate(w / 2, h / 2);
        ctx.scale(sc, sc);
        ctx.drawImage(scratch, -w / 2, -h / 2);
        ctx.restore();
      }
      ctx.restore();
      break;
    }

    case 'fisheyeWide': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      const rings = 5;
      for (let i = 1; i <= rings; i++) {
        const radius = Math.min(w, h) * 0.52 * (1 - (i - 1) / (rings + 1));
        const zoom = 1 + i * 0.08 * k;
        ctx.save();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, radius, 0, Math.PI * 2);
        ctx.clip();
        ctx.translate(w / 2, h / 2);
        ctx.scale(zoom, zoom);
        ctx.drawImage(scratch, -w / 2, -h / 2);
        ctx.restore();
      }
      break;
    }

    case 'tiltShift': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.filter = `blur(${(12 * k).toFixed(1)}px)`;
      sCtx.drawImage(sourceCanvas, 0, 0);
      sCtx.filter = 'none';
      const bandTop = h * 0.28;
      const bandBottom = h * 0.72;
      ctx.drawImage(scratch, 0, 0, w, bandTop, 0, 0, w, bandTop);
      ctx.drawImage(scratch, 0, bandBottom, w, h - bandBottom, 0, bandBottom, w, h - bandBottom);
      break;
    }

    case 'prismSplit': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.35 * k;
      const d = 16 * k;
      ctx.drawImage(scratch, -d, -d);
      ctx.drawImage(scratch, d, d);
      ctx.restore();
      break;
    }

    case 'lensFlare': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const fx = w * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.1)));
      const fy = h * 0.24;
      const g = ctx.createRadialGradient(fx, fy, 2, fx, fy, Math.min(w, h) * 0.48);
      g.addColorStop(0, `rgba(255,255,255,${(0.85 * k).toFixed(2)})`);
      g.addColorStop(0.25, hexToRgba(tint, 0.5 * k));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Anamorphic streak
      ctx.fillStyle = hexToRgba(tint, 0.35 * k);
      ctx.fillRect(0, fy - 3, w, 6);
      ctx.restore();
      break;
    }

    case 'vignetteDark':
    case 'vignetteWhite': {
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(
        1,
        effect === 'vignetteDark'
          ? `rgba(0, 0, 0, ${(0.88 * k).toFixed(2)})`
          : `rgba(255, 255, 255, ${(0.85 * k).toFixed(2)})`
      );
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      break;
    }

    case 'strobeFlash': {
      const v = Math.sin(t * 28);
      if (v > 0.35) {
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.6 * k).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      } else if (v < -0.6) {
        ctx.fillStyle = `rgba(0, 0, 0, ${(0.5 * k).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      }
      break;
    }

    case 'neonEdgeOutline':
    case 'sketchOutline': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      sCtx.save();
      sCtx.globalCompositeOperation = 'difference';
      sCtx.drawImage(sourceCanvas, 3, 3);
      sCtx.restore();

      ctx.save();
      if (effect === 'neonEdgeOutline') {
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.92 * k;
        ctx.filter = `saturate(260%) brightness(210%)`;
        ctx.drawImage(scratch, 0, 0);
        ctx.filter = 'none';
        ctx.globalCompositeOperation = 'color';
        ctx.fillStyle = hexToRgba(tint, 0.75 * k);
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.globalAlpha = 0.9 * k;
        ctx.filter = 'grayscale(100%) invert(100%) contrast(220%)';
        ctx.drawImage(scratch, 0, 0);
        ctx.filter = 'none';
      }
      ctx.restore();
      break;
    }

    case 'laserBeams': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 6; i++) {
        const originX = i % 2 === 0 ? w * 0.1 : w * 0.9;
        const targetX = w * (0.5 + 0.48 * Math.sin(t * 2.3 + i * 1.1));
        ctx.strokeStyle = i % 2 === 0 ? hexToRgba(tint, 0.72 * k) : `rgba(236, 72, 153, ${(0.65 * k).toFixed(2)})`;
        ctx.lineWidth = 4 + (i % 2) * 3;
        ctx.beginPath();
        ctx.moveTo(originX, 0);
        ctx.lineTo(targetX, h);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'clubSpotlight': {
      const cx = w * (0.5 + 0.3 * Math.sin(t * 1.8));
      const cy = h * (0.48 + 0.22 * Math.cos(t * 1.3));
      const spot = ctx.createRadialGradient(cx, cy, w * 0.05, cx, cy, Math.min(w, h) * 0.55);
      spot.addColorStop(0, hexToRgba(tint, 0.25 * k));
      spot.addColorStop(0.55, 'rgba(0,0,0,0.15)');
      spot.addColorStop(1, `rgba(0,0,0,${(0.82 * k).toFixed(2)})`);
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);
      break;
    }

    case 'electricSparks': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = hexToRgba(tint, 0.9 * k);
      ctx.lineWidth = 2.5;
      const seed = Math.floor(t * 22);
      for (let b = 0; b < 3; b++) {
        let px = (((seed * 73 + b * 191) % 100) / 100) * w;
        let py = 0;
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let seg = 1; seg <= 7; seg++) {
          px += Math.sin(seed * 13 + b * 7 + seg * 5) * w * 0.09;
          py = (seg / 7) * h;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'cyberpunkGrid': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = hexToRgba(tint, 0.55 * k);
      ctx.lineWidth = 1.5;
      const hy = h * 0.62;
      for (let i = 0; i < 10; i++) {
        const p = (i / 10 + ((t * 0.4) % 0.1)) % 1;
        const y = hy + Math.pow(p, 1.7) * (h - hy);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * w * 0.04, hy);
        ctx.lineTo(w * 0.5 + i * w * 0.25, h);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'uvBlacklight': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(91, 33, 182, ${(0.32 * k).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      break;
    }

    case 'glitchStrobe':
    case 'glitchMatrix': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      const seed = Math.floor(t * 16);
      const count = Math.max(3, Math.round(10 * k));
      for (let i = 0; i < count; i++) {
        const sliceY = (((seed * 73 + i * 137) % 100) / 100) * h;
        const sliceH = 8 + ((seed + i * 19) % 34);
        const shiftX = Math.sin(seed * 11 + i * 3) * w * 0.07 * k;
        ctx.drawImage(scratch, 0, sliceY, w, sliceH, shiftX, sliceY, w, sliceH);
        if (i % 2 === 0) {
          ctx.fillStyle = i % 4 === 0 ? 'rgba(34, 211, 238, 0.35)' : 'rgba(244, 63, 94, 0.35)';
          ctx.fillRect(0, sliceY, w, 3);
        }
      }
      if (effect === 'glitchStrobe' && Math.sin(t * 24) > 0.55) {
        ctx.fillStyle = `rgba(255,255,255,${(0.45 * k).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      }
      break;
    }

    case 'vhs90s': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      const bandY = ((t * 0.25) % 1) * h;
      ctx.drawImage(scratch, 0, bandY, w, 26, Math.sin(t * 24) * 10 * k, bandY, w, 26);
      ctx.fillStyle = `rgba(0, 0, 0, ${(0.22 * k).toFixed(2)})`;
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.5);
      ctx.fillStyle = `rgba(255, 190, 120, ${(0.08 * k).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
      break;
    }

    case 'camcorderRec': {
      ctx.save();
      ctx.globalAlpha = Math.max(0.35, k);
      const pad = Math.round(Math.min(w, h) * 0.06);
      const br = 24;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pad, pad + br); ctx.lineTo(pad, pad); ctx.lineTo(pad + br, pad);
      ctx.moveTo(w - pad - br, pad); ctx.lineTo(w - pad, pad); ctx.lineTo(w - pad, pad + br);
      ctx.moveTo(pad, h - pad - br); ctx.lineTo(pad, h - pad); ctx.lineTo(pad + br, h - pad);
      ctx.moveTo(w - pad - br, h - pad); ctx.lineTo(w - pad, h - pad); ctx.lineTo(w - pad, h - pad - br);
      ctx.stroke();

      if (Math.sin(t * 4) > -0.2) {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(pad + 18, pad + 26, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('REC', pad + 34, pad + 27);

      const mins = Math.floor(globalTime / 60);
      const secs = Math.floor(globalTime % 60);
      const frames = Math.floor((globalTime * 30) % 30);
      const tc = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
      ctx.textAlign = 'right';
      ctx.fillText(tc, w - pad - 12, h - pad - 20);
      ctx.restore();
      break;
    }

    case 'super8Grain':
    case 'tvStaticNoise': {
      const dots = Math.round((effect === 'tvStaticNoise' ? 280 : 100) * k);
      const seed = Math.floor(t * 28);
      for (let i = 0; i < dots; i++) {
        const gx = (((seed * 97 + i * 313) % 1000) / 1000) * w;
        const gy = (((seed * 53 + i * 719) % 1000) / 1000) * h;
        const size = effect === 'tvStaticNoise' ? 4 : 2;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.34)' : 'rgba(0,0,0,0.38)';
        ctx.fillRect(gx, gy, size, size);
      }
      break;
    }

    case 'sepiaScratch':
    case 'silentFlicker': {
      if (effect === 'sepiaScratch') {
        ctx.fillStyle = `rgba(112, 66, 20, ${(0.28 * k).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      }
      const seed = Math.floor(t * 18);
      ctx.strokeStyle = `rgba(255, 240, 210, ${(0.34 * k).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        const sx = (((seed * 131 + i * 257) % 100) / 100) * w;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx + Math.sin(seed + i) * 4, h);
        ctx.stroke();
      }
      break;
    }

    case 'crtScanlines': {
      ctx.fillStyle = `rgba(0, 0, 0, ${(0.38 * k).toFixed(2)})`;
      for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 2);
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(0,0,0,${(0.68 * k).toFixed(2)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      break;
    }

    case 'vintageBurn': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const pulse = 0.65 + 0.35 * Math.sin(t * 2.4);
      const bx = w * 0.12;
      const by = h * 0.14;
      const burn = ctx.createRadialGradient(bx, by, 4, bx, by, Math.max(w, h) * 0.55);
      burn.addColorStop(0, `rgba(255, 160, 40, ${(0.7 * k * pulse).toFixed(2)})`);
      burn.addColorStop(0.5, `rgba(239, 68, 68, ${(0.35 * k * pulse).toFixed(2)})`);
      burn.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = burn;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      break;
    }

    case 'warmSunset': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const warm = ctx.createLinearGradient(0, 0, w, h);
      warm.addColorStop(0, `rgba(251, 146, 60, ${(0.35 * k).toFixed(2)})`);
      warm.addColorStop(1, `rgba(244, 63, 94, ${(0.24 * k).toFixed(2)})`);
      ctx.fillStyle = warm;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      break;
    }

    case 'waveRipple':
    case 'meltDistort': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      if (effect === 'waveRipple') {
        const sliceH = 6;
        for (let y = 0; y < h; y += sliceH) {
          const dx = Math.sin(y * 0.04 + t * 5.5) * w * 0.028 * k;
          ctx.drawImage(scratch, 0, y, w, sliceH, dx, y, w, sliceH);
        }
      } else {
        const sliceW = 8;
        for (let x = 0; x < w; x += sliceW) {
          const dy = (0.5 + 0.5 * Math.sin(x * 0.05 + t * 4)) * h * 0.08 * k;
          ctx.drawImage(scratch, x, 0, sliceW, h, x, dy, sliceW, h);
        }
      }
      break;
    }

    case 'swirlVortex': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      const rings = 7;
      const maxR = Math.hypot(w, h) * 0.55;
      for (let i = 1; i <= rings; i++) {
        const r = maxR * (1 - i / (rings + 1));
        const angle = Math.sin(t * 2.5) * (i / rings) * 0.6 * k;
        ctx.save();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(angle);
        ctx.drawImage(scratch, -w / 2, -h / 2);
        ctx.restore();
      }
      break;
    }

    case 'mirrorKaleidoscope': {
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      const hw = w / 2;
      const hh = h / 2;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.save();
      ctx.translate(w, 0); ctx.scale(-1, 1);
      ctx.drawImage(scratch, 0, 0, hw, hh, 0, 0, hw, hh);
      ctx.restore();
      ctx.save();
      ctx.translate(0, h); ctx.scale(1, -1);
      ctx.drawImage(scratch, 0, 0, hw, hh, 0, 0, hw, hh);
      ctx.restore();
      ctx.save();
      ctx.translate(w, h); ctx.scale(-1, -1);
      ctx.drawImage(scratch, 0, 0, hw, hh, 0, 0, hw, hh);
      ctx.restore();
      ctx.restore();
      break;
    }

    case 'pixelate8Bit': {
      const pixelBlock = Math.max(2, Math.round(4 + 28 * k));
      const tw = Math.max(8, Math.floor(w / pixelBlock));
      const th = Math.max(8, Math.floor(h / pixelBlock));
      const tiny = getTiny(tw, th);
      const tCtx = tiny.getContext('2d');
      if (tCtx) {
        tCtx.imageSmoothingEnabled = true;
        tCtx.clearRect(0, 0, tw, th);
        tCtx.drawImage(sourceCanvas, 0, 0, tw, th);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, 0, 0, tw, th, 0, 0, w, h);
        ctx.restore();
      }
      break;
    }

    case 'split2x2':
    case 'split3x3': {
      const grid = effect === 'split2x2' ? 2 : 3;
      sCtx.clearRect(0, 0, w, h);
      sCtx.drawImage(sourceCanvas, 0, 0);
      const cw = w / grid;
      const ch = h / grid;
      ctx.save();
      ctx.globalAlpha = k;
      for (let r = 0; r < grid; r++) {
        for (let c = 0; c < grid; c++) {
          ctx.drawImage(scratch, 0, 0, w, h, c * cw, r * ch, cw, ch);
        }
      }
      ctx.strokeStyle = `rgba(15, 15, 15, ${(0.85 * k).toFixed(2)})`;
      ctx.lineWidth = 3;
      for (let i = 1; i < grid; i++) {
        ctx.beginPath(); ctx.moveTo(i * cw, 0); ctx.lineTo(i * cw, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * ch); ctx.lineTo(w, i * ch); ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'fallingSnow': {
      const flakes = Math.round(70 * k);
      for (let i = 0; i < flakes; i++) {
        const x = (((i * 0.137 + Math.sin(t * 0.8 + i) * 0.04) % 1) + 1) % 1 * w;
        const y = ((i * 0.293 + t * (0.14 + (i % 4) * 0.04)) % 1) * h;
        const r = 2 + (i % 4) * 1.4;
        ctx.fillStyle = `rgba(240, 249, 255, ${(0.55 + (i % 3) * 0.15).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'heavyRain': {
      const drops = Math.round(95 * k);
      ctx.save();
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.5 * k).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < drops; i++) {
        const x = ((i * 0.193 + t * 0.08) % 1) * w;
        const y = ((i * 0.371 + t * (0.85 + (i % 3) * 0.18)) % 1) * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 8, y + 32);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'goldenSunbeams': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const sweep = Math.sin(t * 0.9 + i * 1.2) * 0.08;
        const grad = ctx.createLinearGradient(0, 0, w * (0.65 + sweep), h * 0.9);
        grad.addColorStop(0, hexToRgba(tint === '#22D3EE' ? '#FDE047' : tint, 0.38 * k));
        grad.addColorStop(0.6, `rgba(251, 146, 60, ${(0.12 * k).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(w * (i * 0.18), 0);
        ctx.lineTo(w * (i * 0.18 + 0.14), 0);
        ctx.lineTo(w * (i * 0.32 + 0.35 + sweep), h);
        ctx.lineTo(w * (i * 0.32 + 0.08 + sweep), h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'floatingFireflies':
    case 'risingEmbers': {
      const count = Math.round(42 * k);
      const isEmber = effect === 'risingEmbers';
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < count; i++) {
        const x = (((i * 0.217 + Math.sin(t * 1.4 + i) * 0.06) % 1) + 1) % 1 * w;
        const y = isEmber
          ? (1 - ((i * 0.179 + t * (0.2 + (i % 5) * 0.04)) % 1)) * h
          : (((i * 0.179 + Math.cos(t * 0.7 + i) * 0.08) % 1) + 1) % 1 * h;
        const r = 4 + (i % 4) * 3;
        const c = tint === '#22D3EE' ? (isEmber ? '#FB923C' : '#BEF264') : tint;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
        g.addColorStop(0, 'rgba(255, 255, 220, 0.95)');
        g.addColorStop(0.45, hexToRgba(c, 0.55));
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'confettiParty': {
      const palette = ['#22D3EE', '#F43F5E', '#FBBF24', '#A855F7', '#10B981'];
      const count = Math.round(55 * k);
      for (let i = 0; i < count; i++) {
        const x = (((i * 0.163 + Math.sin(t * 1.8 + i) * 0.05) % 1) + 1) % 1 * w;
        const y = ((i * 0.271 + t * (0.22 + (i % 4) * 0.05)) % 1) * h;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * 4 + i);
        ctx.fillStyle = palette[i % palette.length];
        ctx.fillRect(-5, -3, 10, 6);
        ctx.restore();
      }
      break;
    }

    case 'cherryBlossoms': {
      const count = Math.round(45 * k);
      for (let i = 0; i < count; i++) {
        const x = (((i * 0.171 + t * 0.07 + Math.sin(t * 1.4 + i) * 0.04) % 1) + 1) % 1 * w;
        const y = ((i * 0.239 + t * (0.12 + (i % 3) * 0.03)) % 1) * h;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * 2 + i);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 207, 232, 0.85)' : 'rgba(244, 114, 182, 0.78)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'dustMotes': {
      const count = Math.round(40 * k);
      for (let i = 0; i < count; i++) {
        const x = (((i * 0.197 + Math.sin(t * 0.5 + i) * 0.03) % 1) + 1) % 1 * w;
        const y = (((i * 0.311 + Math.cos(t * 0.4 + i) * 0.03) % 1) + 1) % 1 * h;
        const a = (0.25 + 0.3 * Math.sin(t * 2 + i)) * k;
        ctx.fillStyle = `rgba(254, 243, 199, ${Math.max(0.05, a).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.5 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'duotoneCyanPink': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const duo = ctx.createLinearGradient(0, 0, w, h);
      duo.addColorStop(0, hexToRgba(tint, 0.38 * k));
      duo.addColorStop(1, `rgba(236, 72, 153, ${(0.38 * k).toFixed(2)})`);
      ctx.fillStyle = duo;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      break;
    }

    case 'comicHalftone': {
      const pat = getHalftonePattern(ctx);
      if (pat) {
        ctx.save();
        ctx.globalAlpha = 0.6 * k;
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
      break;
    }

    case 'skinSoften': {
      // Soft high-frequency skin smoothing via diffused warm screen overlay
      sCtx.clearRect(0, 0, w, h);
      sCtx.save();
      sCtx.filter = `blur(${Math.round(8 * k)}px)`;
      sCtx.drawImage(sourceCanvas, 0, 0, w, h);
      sCtx.restore();
      ctx.save();
      ctx.globalAlpha = 0.38 * k;
      ctx.globalCompositeOperation = 'lighten';
      ctx.drawImage(scratch, 0, 0, w, h);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(255, 224, 200, 0.28)';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      break;
    }

    case 'neonBodyRimGlow': {
      // Neon body/subject rim bloom with soft outer color halo
      sCtx.clearRect(0, 0, w, h);
      sCtx.save();
      sCtx.filter = `blur(${Math.round(14 * k)}px) contrast(165%)`;
      sCtx.drawImage(sourceCanvas, 0, 0, w, h);
      sCtx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.58 * k;
      ctx.drawImage(scratch, 0, 0, w, h);
      const rimGrad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.16, w / 2, h / 2, Math.max(w, h) * 0.65);
      rimGrad.addColorStop(0, 'rgba(0,0,0,0)');
      rimGrad.addColorStop(0.65, hexToRgba(tint, 0.32 * k));
      rimGrad.addColorStop(1, 'rgba(236, 72, 153, 0.42)');
      ctx.fillStyle = rimGrad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      break;
    }

    case 'dreamyHighlight': {
      // Orton-style dreamy specular highlight bloom
      sCtx.clearRect(0, 0, w, h);
      sCtx.save();
      sCtx.filter = `blur(${Math.round(18 * k)}px) brightness(135%)`;
      sCtx.drawImage(sourceCanvas, 0, 0, w, h);
      sCtx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.45 * k;
      ctx.drawImage(scratch, 0, 0, w, h);
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, Math.max(w, h) * 0.6);
      glow.addColorStop(0, hexToRgba(tint === '#22D3EE' ? '#FDE68A' : tint, 0.25 * k));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      break;
    }

    default:
      break;
  }
}
