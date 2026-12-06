import {
  CanvasBackgroundConfig,
  ChromaKeyConfig,
  ClipFilters,
  DEFAULT_ANIMATIONS,
  EditorProject,
  EXPORT_DIMENSIONS,
  ExportResolution,
  HslAdjustments,
  HslChannelId,
  MaskConfig,
  OverlayItem,
  PipOverlayClip,
  ProceduralScene,
  PROXY_DIMENSIONS_60FPS,
  PROXY_DIMENSIONS_HD,
  StickerKind,
  TransitionType,
  VideoClip,
} from '../types/editor';
import {
  evaluateKeyframes,
  evaluateLayerAnimations,
  evaluateSpeedCurveMediaTime,
  WipeDirection,
} from './animationsEngine';
import { applyEffectPostPass, EffectPreTransform, getEffectPreTransform } from './effectsRegistry';

export interface MediaRegistry {
  videos: Map<string, HTMLVideoElement>;
  images: Map<string, HTMLImageElement>;
}

export interface RenderOptions {
  isExport?: boolean;
  smooth60fps?: boolean;
  motionBlur?: boolean;
  exportResolution?: ExportResolution;
  compareSplit?: number | null;
}

export interface BgGradientPreset {
  id: string;
  label: string;
  colors: [string, string, string?];
  angleDeg: number;
}

export const CANVAS_BG_GRADIENTS: BgGradientPreset[] = [
  { id: 'saffron-royal', label: 'Saffron Gold', colors: ['#7C2D12', '#EA580C', '#F59E0B'], angleDeg: 145 },
  { id: 'banjara-crimson', label: 'Banjara Royal', colors: ['#4C0519', '#BE123C', '#D97706'], angleDeg: 135 },
  { id: 'midnight-cyan', label: 'Studio Cyan', colors: ['#09090B', '#0F172A', '#0E7490'], angleDeg: 160 },
  { id: 'sunset-amber', label: 'Warm Sunset', colors: ['#1E1B4B', '#9D174D', '#F59E0B'], angleDeg: 140 },
  { id: 'emerald-mist', label: 'Emerald Night', colors: ['#022C22', '#065F46', '#0F172A'], angleDeg: 150 },
  { id: 'obsidian-gold', label: 'Obsidian Gold', colors: ['#0A0A0A', '#272014', '#92400E'], angleDeg: 135 },
];

const TRANSITION_DURATION = 0.6;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function createBufferCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function applyWipeClip(
  ctx: CanvasRenderingContext2D,
  dir: WipeDirection,
  progress: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): void {
  if (dir === 'none') return;
  const p = clamp(progress, 0, 1);
  ctx.beginPath();
  if (dir === 'right') {
    ctx.rect(bx, by, bw * p, bh);
  } else if (dir === 'left') {
    const rw = bw * p;
    ctx.rect(bx + bw - rw, by, rw, bh);
  } else if (dir === 'up') {
    const rh = bh * p;
    ctx.rect(bx, by + bh - rh, bw, rh);
  } else if (dir === 'down') {
    ctx.rect(bx, by, bw, bh * p);
  } else if (dir === 'centerH') {
    const cw = bw * p;
    ctx.rect(bx + (bw - cw) / 2, by, cw, bh);
  } else if (dir === 'centerV') {
    const ch = bh * p;
    ctx.rect(bx, by + (bh - ch) / 2, bw, ch);
  } else if (dir === 'shutterH') {
    const bands = 4;
    const bandH = bh / bands;
    for (let i = 0; i < bands; i++) {
      ctx.rect(bx, by + i * bandH, bw, bandH * p + 0.5);
    }
  } else if (dir === 'shutterV') {
    const bands = 4;
    const bandW = bw / bands;
    for (let i = 0; i < bands; i++) {
      ctx.rect(bx + i * bandW, by, bandW * p + 0.5, bh);
    }
  } else if (dir === 'iris') {
    const cx = bx + bw / 2;
    const cy = by + bh / 2;
    const maxR = Math.hypot(bw / 2, bh / 2) * 1.02;
    ctx.arc(cx, cy, Math.max(0.5, maxR * p), 0, Math.PI * 2);
  } else if (dir === 'diamond') {
    const cx = bx + bw / 2;
    const cy = by + bh / 2;
    const hw = Math.max(1, bw * p * 1.02);
    const hh = Math.max(1, bh * p * 1.02);
    ctx.moveTo(cx, cy - hh);
    ctx.lineTo(cx + hw, cy);
    ctx.lineTo(cx, cy + hh);
    ctx.lineTo(cx - hw, cy);
    ctx.closePath();
  }
  ctx.clip();
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return [0, 255, 0];
}

let chromaScratch: HTMLCanvasElement | null = null;
function getChromaScratch(w: number, h: number): HTMLCanvasElement {
  if (!chromaScratch) chromaScratch = createBufferCanvas(w, h);
  if (chromaScratch.width !== w || chromaScratch.height !== h) {
    chromaScratch.width = w;
    chromaScratch.height = h;
  }
  return chromaScratch;
}

function applyChromaKeyOnCanvas(
  targetCanvas: HTMLCanvasElement,
  cfg: ChromaKeyConfig,
  w: number,
  h: number
): void {
  if (!cfg.enabled) return;
  const [tr, tg, tb] = parseHexRgb(cfg.color || '#00FF00');
  const readCanvas = getChromaScratch(w, h);
  const rCtx = readCanvas.getContext('2d', { willReadFrequently: true });
  const tCtx = targetCanvas.getContext('2d');
  if (!rCtx || !tCtx) return;

  rCtx.clearRect(0, 0, w, h);
  rCtx.drawImage(targetCanvas, 0, 0, w, h);

  const imgData = rCtx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const maxDist = (clamp(cfg.tolerance, 0, 100) / 100) * 245;
  const featherSpan = Math.max(4, (clamp(cfg.feather, 0, 50) / 50) * 110);
  const isGreenKey = tg > tr + 35 && tg > tb + 35;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const dr = r - tr;
    const dg = g - tg;
    const db = b - tb;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    if (dist <= maxDist) {
      data[i + 3] = 0;
    } else if (dist < maxDist + featherSpan) {
      const k = (dist - maxDist) / featherSpan;
      data[i + 3] = Math.round(data[i + 3] * k);
      if (isGreenKey) {
        data[i + 1] = Math.min(g, Math.round((r + b) * 0.52 + 12));
      }
    }
  }

  rCtx.putImageData(imgData, 0, 0);
  tCtx.clearRect(0, 0, w, h);
  tCtx.drawImage(readCanvas, 0, 0, w, h);
}

const HSL_CHANNEL_CENTERS: Record<HslChannelId, { center: number; width: number }> = {
  red: { center: 0, width: 34 },
  orange: { center: 28, width: 26 },
  yellow: { center: 58, width: 30 },
  green: { center: 125, width: 52 },
  blue: { center: 220, width: 52 },
  purple: { center: 288, width: 44 },
};

function hasActiveHsl(hsl: HslAdjustments | undefined): boolean {
  if (!hsl) return false;
  for (const key of Object.keys(hsl) as HslChannelId[]) {
    const ch = hsl[key];
    if (ch && (ch.hue !== 0 || ch.saturation !== 0 || ch.luminance !== 0)) {
      return true;
    }
  }
  return false;
}

const lutH = new Float32Array(360);
const lutS = new Float32Array(360);
const lutL = new Float32Array(360);

function hue2rgb(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

function applyHslColorGrading(
  targetCanvas: HTMLCanvasElement,
  hsl: HslAdjustments | undefined,
  w: number,
  h: number
): void {
  if (!hasActiveHsl(hsl) || !hsl) return;

  // Build 360-degree LUT in < 0.02ms
  for (let deg = 0; deg < 360; deg++) {
    let dh = 0;
    let ds = 0;
    let dl = 0;
    for (const chKey of Object.keys(HSL_CHANNEL_CENTERS) as HslChannelId[]) {
      const adj = hsl[chKey];
      if (!adj || (adj.hue === 0 && adj.saturation === 0 && adj.luminance === 0)) continue;
      const spec = HSL_CHANNEL_CENTERS[chKey];
      let dist = Math.abs(deg - spec.center);
      if (dist > 180) dist = 360 - dist;
      if (dist < spec.width) {
        const weight = 1 - dist / spec.width;
        dh += adj.hue * weight;
        ds += (adj.saturation / 100) * weight;
        dl += (adj.luminance / 100) * weight;
      }
    }
    lutH[deg] = dh;
    lutS[deg] = ds;
    lutL[deg] = dl;
  }

  const readCanvas = getChromaScratch(w, h);
  const rCtx = readCanvas.getContext('2d', { willReadFrequently: true });
  const tCtx = targetCanvas.getContext('2d');
  if (!rCtx || !tCtx) return;

  rCtx.clearRect(0, 0, w, h);
  rCtx.drawImage(targetCanvas, 0, 0, w, h);
  const imgData = rCtx.getImageData(0, 0, w, h);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;
    const max = r > g ? (r > b ? r : b) : g > b ? g : b;
    const min = r < g ? (r < b ? r : b) : g < b ? g : b;
    const d = max - min;
    if (d < 0.01) continue;

    const l = (max + min) * 0.5;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    let hNorm = 0;
    if (max === r) {
      hNorm = (g - b) / d + (g < b ? 6 : 0);
    } else if (max === g) {
      hNorm = (b - r) / d + 2;
    } else {
      hNorm = (r - g) / d + 4;
    }
    const deg = Math.floor((hNorm * 60 + 360) % 360);

    const dh = lutH[deg];
    const ds = lutS[deg];
    const dl = lutL[deg];
    if (dh === 0 && ds === 0 && dl === 0) continue;

    const nextH = (((deg + dh) % 360) + 360) % 360 / 360;
    const nextS = clamp(s * (1 + ds), 0, 1);
    const nextL = clamp(l + dl * 0.35 * Math.min(1, s * 1.4), 0, 1);

    if (nextS === 0) {
      const gray = Math.round(nextL * 255);
      data[i] = gray;
      data[i + 1] = gray;
      data[i + 2] = gray;
    } else {
      const q = nextL < 0.5 ? nextL * (1 + nextS) : nextL + nextS - nextL * nextS;
      const p = 2 * nextL - q;
      data[i] = Math.round(hue2rgb(p, q, nextH + 1 / 3) * 255);
      data[i + 1] = Math.round(hue2rgb(p, q, nextH) * 255);
      data[i + 2] = Math.round(hue2rgb(p, q, nextH - 1 / 3) * 255);
    }
  }

  rCtx.putImageData(imgData, 0, 0);
  tCtx.clearRect(0, 0, w, h);
  tCtx.drawImage(readCanvas, 0, 0, w, h);
}

let maskAlphaCanvas: HTMLCanvasElement | null = null;
function getMaskAlphaCanvas(w: number, h: number): HTMLCanvasElement {
  if (!maskAlphaCanvas) maskAlphaCanvas = createBufferCanvas(w, h);
  if (maskAlphaCanvas.width !== w || maskAlphaCanvas.height !== h) {
    maskAlphaCanvas.width = w;
    maskAlphaCanvas.height = h;
  }
  return maskAlphaCanvas;
}

function buildMaskPath(ctx: CanvasRenderingContext2D, mask: MaskConfig, w: number, h: number): void {
  const cx = clamp(mask.x ?? 0.5, 0, 1) * w;
  const cy = clamp(mask.y ?? 0.5, 0, 1) * h;
  const sc = clamp(mask.scale ?? 0.72, 0.2, 1.8);
  const rot = ((mask.rotation ?? 0) * Math.PI) / 180;
  const base = Math.min(w, h) * 0.44 * sc;
  const diag = Math.hypot(w, h) * 1.5;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();

  if (mask.shape === 'splitH') {
    ctx.rect(-diag, -diag, diag * 2, diag);
  } else if (mask.shape === 'splitV') {
    ctx.rect(-diag, -diag, diag, diag * 2);
  } else if (mask.shape === 'circle') {
    ctx.arc(0, 0, base, 0, Math.PI * 2);
  } else if (mask.shape === 'rect') {
    const rw = w * 0.42 * sc * 2;
    const rh = h * 0.36 * sc * 2;
    ctx.roundRect(-rw / 2, -rh / 2, rw, rh, Math.min(rw, rh) * 0.08);
  } else if (mask.shape === 'heart') {
    const s = base * 0.95;
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s * 1.35, s * 0.1, -s * 0.9, -s * 1.05, 0, -s * 0.36);
    ctx.bezierCurveTo(s * 0.9, -s * 1.05, s * 1.35, s * 0.1, 0, s * 0.85);
    ctx.closePath();
  } else if (mask.shape === 'star') {
    const spikes = 5;
    const outerR = base * 1.08;
    const innerR = outerR * 0.46;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  ctx.restore();
}

function applyMaskToLayer(
  targetCanvas: HTMLCanvasElement,
  mask: MaskConfig | undefined,
  w: number,
  h: number
): void {
  if (!mask || mask.shape === 'none') return;
  const tCtx = targetCanvas.getContext('2d');
  const alphaCanvas = getMaskAlphaCanvas(w, h);
  const mCtx = alphaCanvas.getContext('2d');
  if (!tCtx || !mCtx) return;

  mCtx.clearRect(0, 0, w, h);
  mCtx.save();
  const featherPx = Math.max(0, mask.feather || 0) * (w / 540);
  if (featherPx > 0.2) {
    mCtx.filter = `blur(${featherPx.toFixed(1)}px)`;
  }
  buildMaskPath(mCtx, mask, w, h);
  mCtx.fillStyle = '#FFFFFF';
  mCtx.fill();
  mCtx.restore();
  mCtx.filter = 'none';

  tCtx.save();
  tCtx.globalCompositeOperation = mask.invert ? 'destination-out' : 'destination-in';
  tCtx.drawImage(alphaCanvas, 0, 0, w, h);
  tCtx.restore();
}

function drawPreviewCheckerboard(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const cell = Math.max(16, Math.round(Math.min(w, h) / 24));
  ctx.fillStyle = '#121216';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1A1A22';
  for (let y = 0; y < h; y += cell) {
    for (let x = ((y / cell) % 2) * cell; x < w; x += cell * 2) {
      ctx.fillRect(x, y, cell, cell);
    }
  }
}

function drawProceduralScene(
  ctx: CanvasRenderingContext2D,
  scene: ProceduralScene,
  w: number,
  h: number,
  localTime: number
): void {
  if (scene === 'skyline') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#090D1F');
    grad.addColorStop(0.5, '#191339');
    grad.addColorStop(1, '#0F172A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const sunY = h * 0.36 + Math.sin(localTime * 1.1) * h * 0.025;
    const sunGrad = ctx.createRadialGradient(w * 0.5, sunY, w * 0.02, w * 0.5, sunY, w * 0.42);
    sunGrad.addColorStop(0, 'rgba(34, 211, 238, 0.95)');
    sunGrad.addColorStop(0.35, 'rgba(168, 85, 247, 0.55)');
    sunGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w * 0.5, sunY, w * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.lineWidth = 1.5;
    const horizonY = h * 0.62;
    for (let i = 0; i < 10; i++) {
      const p = (i / 10 + ((localTime * 0.35) % 0.1)) % 1;
      const y = horizonY + Math.pow(p, 1.8) * (h - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * w * 0.03, horizonY);
      ctx.lineTo(w * 0.5 + i * w * 0.24, h);
      ctx.stroke();
    }

    const buildings = 14;
    const bw = w / buildings;
    for (let i = 0; i < buildings; i++) {
      const bh = h * (0.14 + ((Math.sin(i * 2.17) + 1) * 0.5) * 0.22);
      const bx = i * bw;
      const by = horizonY - bh;
      ctx.fillStyle = '#070A14';
      ctx.fillRect(bx, by, bw + 1, bh + 2);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 211, 238, 0.55)' : 'rgba(244, 114, 182, 0.45)';
      for (let wy = by + 12; wy < horizonY - 12; wy += 18) {
        for (let wx = bx + 8; wx < bx + bw - 10; wx += 14) {
          if (Math.sin(wx * 13 + wy * 7 + Math.floor(localTime * 2)) > 0.25) {
            ctx.fillRect(wx, wy, 6, 8);
          }
        }
      }
    }
  } else if (scene === 'ocean') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#042F2E');
    grad.addColorStop(0.45, '#0C4A6E');
    grad.addColorStop(1, '#090D16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let layer = 0; layer < 6; layer++) {
      ctx.beginPath();
      const baseY = h * (0.28 + layer * 0.11);
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 14) {
        const y =
          baseY +
          Math.sin(x * 0.012 + localTime * (1.4 + layer * 0.25) + layer) * (24 + layer * 6) +
          Math.cos(x * 0.025 - localTime * 1.1) * 10;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      const alpha = 0.22 + layer * 0.1;
      ctx.fillStyle = layer % 2 === 0 ? `rgba(34, 211, 238, ${alpha})` : `rgba(14, 165, 233, ${alpha})`;
      ctx.fill();
    }

    for (let i = 0; i < 18; i++) {
      const ox = (((i * 0.173 + localTime * 0.04) % 1.1) - 0.05) * w;
      const oy = ((Math.sin(i * 3.1 + localTime * 0.9) + 1) * 0.4 + 0.1) * h;
      const r = 8 + (i % 4) * 10;
      const orb = ctx.createRadialGradient(ox, oy, 0, ox, oy, r);
      orb.addColorStop(0, 'rgba(186, 230, 253, 0.6)');
      orb.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    grad.addColorStop(0, '#1E1B4B');
    grad.addColorStop(0.55, '#111827');
    grad.addColorStop(1, '#09090B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    const rings = 9;
    for (let i = 0; i < rings; i++) {
      const size = Math.min(w, h) * (0.14 + i * 0.09);
      const rot = localTime * (i % 2 === 0 ? 0.55 : -0.45) + i * 0.35;
      ctx.save();
      ctx.rotate(rot);
      ctx.strokeStyle =
        i % 3 === 0
          ? 'rgba(34, 211, 238, 0.75)'
          : i % 3 === 1
          ? 'rgba(168, 85, 247, 0.65)'
          : 'rgba(244, 114, 182, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(-size / 2, -size / 2, size, size);
      ctx.restore();
    }
    ctx.restore();
  }
}

function buildFilterString(
  filters: ClipFilters,
  pre: EffectPreTransform,
  animBlur: number,
  animBrightnessBoost = 100
): string {
  let b = Math.round(((filters.brightness * pre.brightnessPct) / 100) * (animBrightnessBoost / 100));
  let c = Math.round((filters.contrast * pre.contrastPct) / 100);
  let s = Math.round((filters.saturation * pre.saturatePct) / 100);
  let sepia = pre.sepiaPct;
  let hue = pre.hueDeg;

  if (filters.preset === 'vintage') {
    sepia = Math.min(100, sepia + 55);
    c = Math.round(c * 0.95);
    s = Math.round(s * 0.85);
    b = Math.round(b * 1.03);
  } else if (filters.preset === 'bw') {
    s = 0;
    c = Math.round(c * 1.18);
  } else if (filters.preset === 'cyberpunk') {
    s = Math.round(s * 1.45);
    c = Math.round(c * 1.2);
    hue -= 12;
  } else if (filters.preset === 'skinSoften') {
    c = Math.round(c * 0.92);
    b = Math.round(b * 1.05);
    s = Math.round(s * 0.95);
    sepia = Math.min(100, sepia + 12);
  } else if (filters.preset === 'neonRimGlow') {
    s = Math.round(s * 1.32);
    c = Math.round(c * 1.16);
  } else if (filters.preset === 'dreamyHighlight') {
    b = Math.round(b * 1.07);
    c = Math.round(c * 0.94);
    s = Math.round(s * 1.12);
  }

  const totalBlur = pre.blurPx + animBlur;
  const parts = [`brightness(${b}%)`, `contrast(${c}%)`, `saturate(${s}%)`];
  if (sepia > 0) parts.push(`sepia(${sepia}%)`);
  if (hue !== 0) parts.push(`hue-rotate(${Math.round(hue)}deg)`);
  if (pre.invertPct > 0) parts.push(`invert(${pre.invertPct}%)`);
  if (totalBlur > 0.1) parts.push(`blur(${totalBlur.toFixed(1)}px)`);
  return parts.join(' ');
}

function drawCoverSource(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number
): void {
  if (srcW <= 0 || srcH <= 0) return;
  const scale = Math.max(targetW / srcW, targetH / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const dx = (targetW - drawW) / 2;
  const dy = (targetH - drawH) / 2;
  ctx.drawImage(source, dx, dy, drawW, drawH);
}

function drawAnySourcePixels(
  ctx: CanvasRenderingContext2D,
  sourceType: 'video' | 'image' | 'procedural',
  mediaUrl: string | undefined,
  proceduralScene: ProceduralScene | undefined,
  localMediaTime: number,
  drawW: number,
  drawH: number,
  registry: MediaRegistry
): void {
  if (sourceType === 'procedural') {
    drawProceduralScene(ctx, proceduralScene || 'skyline', drawW, drawH, localMediaTime);
  } else if (sourceType === 'video' && mediaUrl) {
    const vid = registry.videos.get(mediaUrl);
    if (vid && vid.readyState >= 2) {
      drawCoverSource(ctx, vid, vid.videoWidth, vid.videoHeight, drawW, drawH);
    } else {
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 0, drawW, drawH);
    }
  } else if (sourceType === 'image' && mediaUrl) {
    const img = registry.images.get(mediaUrl);
    if (img && img.complete && img.naturalWidth > 0) {
      drawCoverSource(ctx, img, img.naturalWidth, img.naturalHeight, drawW, drawH);
    } else {
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 0, drawW, drawH);
    }
  }
}

function drawClipSourcePixels(
  ctx: CanvasRenderingContext2D,
  clip: VideoClip,
  localMediaTime: number,
  drawW: number,
  drawH: number,
  registry: MediaRegistry
): void {
  drawAnySourcePixels(
    ctx,
    clip.sourceType,
    clip.mediaUrl,
    clip.proceduralScene,
    localMediaTime,
    drawW,
    drawH,
    registry
  );
}

let layerA: HTMLCanvasElement | null = null;
let layerB: HTMLCanvasElement | null = null;
let pipLayerCanvas: HTMLCanvasElement | null = null;
let slowMoPrevCanvas: HTMLCanvasElement | null = null;
let slowMoState = { clipId: '', mediaTime: -1 };
let exportMotionCanvas: HTMLCanvasElement | null = null;
let exportMotionState = { time: -1 };

function getExportMotionCanvas(w: number, h: number): HTMLCanvasElement {
  if (!exportMotionCanvas) exportMotionCanvas = createBufferCanvas(w, h);
  if (exportMotionCanvas.width !== w || exportMotionCanvas.height !== h) {
    exportMotionCanvas.width = w;
    exportMotionCanvas.height = h;
    exportMotionState.time = -1;
  }
  return exportMotionCanvas;
}

function getLayerCanvases(w: number, h: number): [HTMLCanvasElement, HTMLCanvasElement] {
  if (!layerA) layerA = createBufferCanvas(w, h);
  if (!layerB) layerB = createBufferCanvas(w, h);
  if (layerA.width !== w || layerA.height !== h) {
    layerA.width = w;
    layerA.height = h;
  }
  if (layerB.width !== w || layerB.height !== h) {
    layerB.width = w;
    layerB.height = h;
  }
  return [layerA, layerB];
}

function getPipLayerCanvas(w: number, h: number): HTMLCanvasElement {
  if (!pipLayerCanvas) pipLayerCanvas = createBufferCanvas(w, h);
  if (pipLayerCanvas.width !== w || pipLayerCanvas.height !== h) {
    pipLayerCanvas.width = w;
    pipLayerCanvas.height = h;
  }
  return pipLayerCanvas;
}

function getSlowMoPrevCanvas(w: number, h: number): HTMLCanvasElement {
  if (!slowMoPrevCanvas) slowMoPrevCanvas = createBufferCanvas(w, h);
  if (slowMoPrevCanvas.width !== w || slowMoPrevCanvas.height !== h) {
    slowMoPrevCanvas.width = w;
    slowMoPrevCanvas.height = h;
  }
  return slowMoPrevCanvas;
}

// Draws a clip directly onto targetCtx with real-time animationsEngine transforms applied on the visible canvas
function renderAnimatedClip(
  targetCtx: CanvasRenderingContext2D,
  scratchLayer: HTMLCanvasElement,
  clip: VideoClip,
  globalTime: number,
  w: number,
  h: number,
  registry: MediaRegistry
): void {
  const elapsed = Math.max(0, globalTime - clip.startTime);
  const forwardMapped = evaluateSpeedCurveMediaTime(
    elapsed,
    clip.duration,
    clip.speed,
    clip.speedCurvePreset || 'none',
    clip.speedCurvePoints
  );
  const totalMappedSpan = clip.reversed
    ? evaluateSpeedCurveMediaTime(
        clip.duration,
        clip.duration,
        clip.speed,
        clip.speedCurvePreset || 'none',
        clip.speedCurvePoints
      )
    : 0;
  const localMediaTime =
    clip.sourceOffset +
    (clip.reversed ? Math.max(0, totalMappedSpan - forwardMapped) : forwardMapped);

  // Direct calculation from animationsEngine.ts based on currentTime - clip.startTime
  const anim = evaluateLayerAnimations(clip.animations, elapsed, clip.duration, w, h);
  const kf = evaluateKeyframes(clip.keyframes, elapsed, {
    x: 0.5,
    y: 0.5,
    scale: 1,
    rotation: 0,
    opacity: 1,
  });
  const pre = getEffectPreTransform(
    clip.effect,
    clip.effectIntensity ?? 75,
    clip.effectSpeed ?? 1,
    globalTime,
    w,
    h
  );

  const hasMask = Boolean(clip.mask && clip.mask.shape !== 'none');
  const hasSmoothSlowMo = Boolean(clip.smoothSlowMo && clip.speed < 1.0);
  const hasHsl = hasActiveHsl(clip.filters.hsl);
  const needsLayerBuffer =
    Boolean(clip.chromaKey?.enabled) ||
    hasMask ||
    hasSmoothSlowMo ||
    hasHsl ||
    clip.effect !== 'none' ||
    clip.filters.preset === 'vintage' ||
    clip.filters.preset === 'cyberpunk' ||
    clip.filters.preset === 'skinSoften' ||
    clip.filters.preset === 'neonRimGlow' ||
    clip.filters.preset === 'dreamyHighlight';

  if (!needsLayerBuffer) {
    // Fast direct hardware-accelerated path onto the primary canvas context
    targetCtx.save();
    applyWipeClip(targetCtx, anim.wipeDir, anim.wipeProgress, 0, 0, w, h);
    targetCtx.globalAlpha = clamp(anim.alpha * kf.opacity, 0, 1);
    const filterStr = buildFilterString(clip.filters, pre, anim.blurPx, anim.brightnessBoost);
    if (filterStr !== 'brightness(100%) contrast(100%) saturate(100%)') {
      targetCtx.filter = filterStr;
    }

    targetCtx.translate(
      w / 2 + (kf.x - 0.5) * w + pre.dx + anim.offsetX,
      h / 2 + (kf.y - 0.5) * h + pre.dy + anim.offsetY
    );
    if (anim.skewX !== 0 || anim.skewY !== 0) {
      targetCtx.transform(1, anim.skewY, anim.skewX, 1, 0, 0);
    }
    targetCtx.scale(
      anim.scaleX * pre.scale * kf.scale * (clip.flipH ? -1 : 1),
      anim.scaleY * pre.scale * kf.scale * (clip.flipV ? -1 : 1)
    );
    targetCtx.rotate(((clip.rotation + kf.rotation) * Math.PI) / 180 + anim.rotationRad + pre.rot);

    const drawW = clip.rotation === 90 || clip.rotation === 270 ? h : w;
    const drawH = clip.rotation === 90 || clip.rotation === 270 ? w : h;
    targetCtx.translate(-drawW / 2, -drawH / 2);
    drawClipSourcePixels(targetCtx, clip, localMediaTime, drawW, drawH, registry);
    targetCtx.restore();
    targetCtx.filter = 'none';
    return;
  }

  // Buffered path when Chroma Key, Mask, Smooth Slow-Mo, Beauty preset, or Effect needs layer compositing
  if (scratchLayer.width !== w || scratchLayer.height !== h) {
    scratchLayer.width = w;
    scratchLayer.height = h;
  }
  const sCtx = scratchLayer.getContext('2d');
  if (!sCtx) return;

  sCtx.clearRect(0, 0, w, h);
  sCtx.save();
  sCtx.filter = buildFilterString(clip.filters, pre, 0);
  sCtx.translate(w / 2 + pre.dx, h / 2 + pre.dy);
  sCtx.scale(pre.scale * (clip.flipH ? -1 : 1), pre.scale * (clip.flipV ? -1 : 1));
  sCtx.rotate((clip.rotation * Math.PI) / 180 + pre.rot);

  const drawW = clip.rotation === 90 || clip.rotation === 270 ? h : w;
  const drawH = clip.rotation === 90 || clip.rotation === 270 ? w : h;
  sCtx.translate(-drawW / 2, -drawH / 2);
  drawClipSourcePixels(sCtx, clip, localMediaTime, drawW, drawH, registry);
  sCtx.restore();
  sCtx.filter = 'none';

  // Smooth Slow-Motion optical-flow-style frame cross-dissolve blending
  if (hasSmoothSlowMo) {
    const prevCanvas = getSlowMoPrevCanvas(w, h);
    const pCtx = prevCanvas.getContext('2d');
    const timeDelta = Math.abs(localMediaTime - slowMoState.mediaTime);
    if (
      pCtx &&
      slowMoState.clipId === clip.id &&
      timeDelta > 0.0005 &&
      timeDelta < 0.28
    ) {
      const blendAlpha = clamp((1 - clip.speed) * 0.44, 0.12, 0.36);
      sCtx.save();
      sCtx.globalAlpha = blendAlpha;
      sCtx.drawImage(prevCanvas, 0, 0, w, h);
      sCtx.restore();
    }
    if (pCtx) {
      pCtx.clearRect(0, 0, w, h);
      pCtx.drawImage(scratchLayer, 0, 0, w, h);
      slowMoState = { clipId: clip.id, mediaTime: localMediaTime };
    }
  }

  if (hasHsl) {
    applyHslColorGrading(scratchLayer, clip.filters.hsl, w, h);
  }

  if (clip.chromaKey?.enabled) {
    applyChromaKeyOnCanvas(scratchLayer, clip.chromaKey, w, h);
  }

  if (clip.filters.preset === 'vintage') {
    const vig = sCtx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(255, 220, 170, 0.04)');
    vig.addColorStop(1, 'rgba(40, 20, 5, 0.48)');
    sCtx.fillStyle = vig;
    sCtx.fillRect(0, 0, w, h);
  } else if (clip.filters.preset === 'cyberpunk') {
    const cyber = sCtx.createLinearGradient(0, 0, w, h);
    cyber.addColorStop(0, 'rgba(236, 72, 153, 0.18)');
    cyber.addColorStop(1, 'rgba(34, 211, 238, 0.22)');
    sCtx.save();
    sCtx.globalCompositeOperation = 'screen';
    sCtx.fillStyle = cyber;
    sCtx.fillRect(0, 0, w, h);
    sCtx.restore();
  } else if (clip.filters.preset === 'skinSoften') {
    sCtx.save();
    sCtx.globalCompositeOperation = 'soft-light';
    sCtx.globalAlpha = 0.26;
    sCtx.filter = `blur(${Math.max(4, Math.round(w * 0.012))}px) brightness(110%)`;
    sCtx.drawImage(scratchLayer, 0, 0, w, h);
    sCtx.restore();
    sCtx.filter = 'none';
  } else if (clip.filters.preset === 'neonRimGlow') {
    sCtx.save();
    sCtx.globalCompositeOperation = 'screen';
    sCtx.globalAlpha = 0.34;
    sCtx.filter = `blur(${Math.max(6, Math.round(w * 0.018))}px) saturate(180%)`;
    sCtx.drawImage(scratchLayer, 0, 0, w, h);
    sCtx.restore();
    sCtx.filter = 'none';
    const rim = sCtx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.24, w / 2, h / 2, Math.max(w, h) * 0.68);
    rim.addColorStop(0, 'rgba(34, 211, 238, 0)');
    rim.addColorStop(0.7, 'rgba(34, 211, 238, 0.12)');
    rim.addColorStop(1, 'rgba(168, 85, 247, 0.32)');
    sCtx.save();
    sCtx.globalCompositeOperation = 'screen';
    sCtx.fillStyle = rim;
    sCtx.fillRect(0, 0, w, h);
    sCtx.restore();
  } else if (clip.filters.preset === 'dreamyHighlight') {
    sCtx.save();
    sCtx.globalCompositeOperation = 'screen';
    sCtx.globalAlpha = 0.32;
    sCtx.filter = `blur(${Math.max(7, Math.round(w * 0.02))}px) brightness(118%)`;
    sCtx.drawImage(scratchLayer, 0, 0, w, h);
    sCtx.restore();
    sCtx.filter = 'none';
  }

  applyEffectPostPass(
    sCtx,
    scratchLayer,
    clip.effect,
    clip.effectIntensity ?? 75,
    clip.effectSpeed ?? 1,
    clip.effectColor || '#22D3EE',
    globalTime,
    w,
    h
  );

  if (hasMask) {
    applyMaskToLayer(scratchLayer, clip.mask, w, h);
  }

  // Now composite the processed clip onto targetCtx with real-time In/Out/Combo + Keyframe transforms
  targetCtx.save();
  applyWipeClip(targetCtx, anim.wipeDir, anim.wipeProgress, 0, 0, w, h);
  targetCtx.globalAlpha = clamp(anim.alpha * kf.opacity, 0, 1);
  const compFilters: string[] = [];
  if (anim.blurPx > 0.1) compFilters.push(`blur(${anim.blurPx.toFixed(1)}px)`);
  if (Math.abs(anim.brightnessBoost - 100) > 2) compFilters.push(`brightness(${Math.round(anim.brightnessBoost)}%)`);
  if (compFilters.length > 0) {
    targetCtx.filter = compFilters.join(' ');
  }
  targetCtx.translate(w / 2 + (kf.x - 0.5) * w + anim.offsetX, h / 2 + (kf.y - 0.5) * h + anim.offsetY);
  if (anim.skewX !== 0 || anim.skewY !== 0) {
    targetCtx.transform(1, anim.skewY, anim.skewX, 1, 0, 0);
  }
  targetCtx.scale(anim.scaleX * kf.scale, anim.scaleY * kf.scale);
  targetCtx.rotate((kf.rotation * Math.PI) / 180 + anim.rotationRad);
  targetCtx.drawImage(scratchLayer, -w / 2, -h / 2, w, h);
  targetCtx.restore();
  targetCtx.filter = 'none';
}

function renderPipClip(
  targetCtx: CanvasRenderingContext2D,
  pip: PipOverlayClip,
  globalTime: number,
  w: number,
  h: number,
  registry: MediaRegistry
): void {
  const elapsed = globalTime - pip.startTime;
  if (elapsed < 0 || elapsed > pip.duration) return;

  const localMediaTime = pip.sourceOffset + elapsed;
  const anim = evaluateLayerAnimations(pip.animations, elapsed, pip.duration, w, h);
  const kf = evaluateKeyframes(pip.keyframes, elapsed, {
    x: pip.x,
    y: pip.y,
    scale: pip.scale,
    rotation: pip.rotation,
    opacity: pip.opacity,
  });

  const pipCanvas = getPipLayerCanvas(w, h);
  const pCtx = pipCanvas.getContext('2d');
  if (!pCtx) return;

  pCtx.clearRect(0, 0, w, h);
  drawAnySourcePixels(
    pCtx,
    pip.sourceType,
    pip.mediaUrl,
    pip.proceduralScene,
    localMediaTime,
    w,
    h,
    registry
  );

  if (pip.chromaKey?.enabled) {
    applyChromaKeyOnCanvas(pipCanvas, pip.chromaKey, w, h);
  }
  if (pip.mask && pip.mask.shape !== 'none') {
    applyMaskToLayer(pipCanvas, pip.mask, w, h);
  }

  targetCtx.save();
  targetCtx.globalCompositeOperation = pip.blendMode || 'source-over';
  targetCtx.globalAlpha = clamp(anim.alpha * kf.opacity, 0, 1);
  if (anim.blurPx > 0.1) {
    targetCtx.filter = `blur(${anim.blurPx.toFixed(1)}px)`;
  }

  const cx = kf.x * w + anim.offsetX;
  const cy = kf.y * h + anim.offsetY;
  targetCtx.translate(cx, cy);
  if (anim.skewX !== 0 || anim.skewY !== 0) {
    targetCtx.transform(1, anim.skewY, anim.skewX, 1, 0, 0);
  }
  targetCtx.rotate((kf.rotation * Math.PI) / 180 + anim.rotationRad);
  targetCtx.scale(kf.scale * anim.scaleX, kf.scale * anim.scaleY);
  applyWipeClip(targetCtx, anim.wipeDir, anim.wipeProgress, -w / 2, -h / 2, w, h);
  targetCtx.drawImage(pipCanvas, -w / 2, -h / 2, w, h);
  targetCtx.restore();
  targetCtx.filter = 'none';
}

function drawStickerOnCanvas(
  ctx: CanvasRenderingContext2D,
  kind: StickerKind,
  size: number,
  canvasW: number,
  canvasH: number
): void {
  const half = size / 2;
  ctx.save();
  if (kind === 'like') {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.roundRect(-half * 1.1, -half * 0.55, size * 1.1, size * 0.55, half * 0.28);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(size * 0.28)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❤ LIKE', 0, -half * 0.26);
  } else if (kind === 'subscribe') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(-half * 1.35, -half * 0.45, size * 1.35, size * 0.45, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(size * 0.22)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SUBSCRIBE', 0, -half * 0.22);
  } else if (kind === 'fire') {
    ctx.font = `${Math.round(size * 0.85)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔥', 0, 0);
  } else if (kind === 'star') {
    ctx.font = `${Math.round(size * 0.85)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⭐', 0, 0);
  } else if (kind === 'jaiSevalal') {
    const bw = size * 2.35;
    const bh = size * 0.86;
    const grad = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
    grad.addColorStop(0, '#7C2D12');
    grad.addColorStop(0.5, '#C2410C');
    grad.addColorStop(1, '#78350F');
    ctx.shadowColor = 'rgba(245, 158, 11, 0.7)';
    ctx.shadowBlur = size * 0.2;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh * 0.24);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = Math.max(2, size * 0.032);
    ctx.stroke();

    // Ornamental mirror diamond accents left & right
    const dotX = bw / 2 - size * 0.24;
    ctx.fillStyle = '#FEF08A';
    for (const sx of [-dotX, dotX]) {
      ctx.beginPath();
      ctx.moveTo(sx, -size * 0.11);
      ctx.lineTo(sx + size * 0.09, 0);
      ctx.lineTo(sx, size * 0.11);
      ctx.lineTo(sx - size * 0.09, 0);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#FEF3C7';
    ctx.font = `700 ${Math.round(size * 0.34)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('जय सेवालाल', 0, -size * 0.06);

    ctx.fillStyle = '#FCD34D';
    ctx.font = `700 ${Math.round(size * 0.14)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('JAI SEVALAL', 0, size * 0.23);
  } else if (kind === 'jaiGormati') {
    const bw = size * 2.35;
    const bh = size * 0.86;
    const grad = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
    grad.addColorStop(0, '#881337');
    grad.addColorStop(0.5, '#BE123C');
    grad.addColorStop(1, '#92400E');
    ctx.shadowColor = 'rgba(244, 63, 94, 0.55)';
    ctx.shadowBlur = size * 0.18;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh * 0.24);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = Math.max(2, size * 0.032);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(size * 0.33)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('जय गोरमाटी', 0, -size * 0.06);

    ctx.fillStyle = '#FDE68A';
    ctx.font = `700 ${Math.round(size * 0.14)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('GORMATI PRIDE', 0, size * 0.23);
  } else if (kind === 'banjaraBorder') {
    const pad = Math.max(10, Math.round(Math.min(canvasW, canvasH) * 0.025));
    const bw = canvasW - pad * 2;
    const bh = canvasH - pad * 2;
    const strip = Math.max(10, Math.round(Math.min(canvasW, canvasH) * 0.022));

    // Outer saffron & crimson Banjara embroidered border frame
    ctx.strokeStyle = '#9F1239';
    ctx.lineWidth = strip;
    ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = Math.max(2, strip * 0.24);
    ctx.strokeRect(-bw / 2 + strip * 0.65, -bh / 2 + strip * 0.65, bw - strip * 1.3, bh - strip * 1.3);
    ctx.strokeRect(-bw / 2 - strip * 0.5, -bh / 2 - strip * 0.5, bw + strip, bh + strip);

    // Traditional mirror-work (Abhla Bharat) sparkling diamond tiles along edges
    const step = Math.max(26, strip * 2.2);
    const r = Math.max(4, strip * 0.34);
    const drawMirror = (mx: number, my: number) => {
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.moveTo(mx, my - r);
      ctx.lineTo(mx + r * 0.82, my);
      ctx.lineTo(mx, my + r);
      ctx.lineTo(mx - r * 0.82, my);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = Math.max(1.2, r * 0.28);
      ctx.stroke();
    };

    for (let x = -bw / 2; x <= bw / 2; x += step) {
      drawMirror(x, -bh / 2);
      drawMirror(x, bh / 2);
    }
    for (let y = -bh / 2 + step; y <= bh / 2 - step; y += step) {
      drawMirror(-bw / 2, y);
      drawMirror(bw / 2, y);
    }
  } else if (kind === 'festiveFlame') {
    // Festive Diya & Saffron Flame
    const glow = ctx.createRadialGradient(0, -size * 0.14, 0, 0, -size * 0.14, size * 0.68);
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
    glow.addColorStop(0.5, 'rgba(249, 115, 22, 0.28)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -size * 0.14, size * 0.68, 0, Math.PI * 2);
    ctx.fill();

    // Flame
    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.56);
    ctx.bezierCurveTo(size * 0.24, -size * 0.25, size * 0.2, 0, 0, size * 0.06);
    ctx.bezierCurveTo(-size * 0.2, 0, -size * 0.24, -size * 0.25, 0, -size * 0.56);
    ctx.fill();

    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.36);
    ctx.bezierCurveTo(size * 0.11, -size * 0.18, size * 0.09, 0, 0, size * 0.04);
    ctx.bezierCurveTo(-size * 0.09, 0, -size * 0.11, -size * 0.18, 0, -size * 0.36);
    ctx.fill();

    // Brass Diya bowl
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.moveTo(-size * 0.38, size * 0.08);
    ctx.lineTo(size * 0.38, size * 0.08);
    ctx.quadraticCurveTo(size * 0.26, size * 0.36, 0, size * 0.36);
    ctx.quadraticCurveTo(-size * 0.26, size * 0.36, -size * 0.38, size * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = Math.max(2, size * 0.03);
    ctx.stroke();
  } else if (kind === 'nagadaDhol') {
    // Traditional Nagada / Dhol drum
    const dw = size * 0.92;
    const dh = size * 0.62;
    const grad = ctx.createLinearGradient(-dw / 2, 0, dw / 2, 0);
    grad.addColorStop(0, '#9F1239');
    grad.addColorStop(0.5, '#EA580C');
    grad.addColorStop(1, '#9F1239');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-dw / 2, -dh / 2, dw, dh, size * 0.14);
    ctx.fill();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = Math.max(2, size * 0.035);
    ctx.stroke();

    // Zig-zag dhol rope lacing
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = Math.max(1.6, size * 0.025);
    ctx.beginPath();
    const segs = 5;
    for (let i = 0; i <= segs; i++) {
      const px = -dw * 0.36 + (i / segs) * dw * 0.72;
      const py = i % 2 === 0 ? -dh * 0.42 : dh * 0.42;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Drum heads
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.ellipse(-dw * 0.46, 0, size * 0.08, dh * 0.46, 0, 0, Math.PI * 2);
    ctx.ellipse(dw * 0.46, 0, size * 0.08, dh * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Drumsticks
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = Math.max(2.5, size * 0.04);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-size * 0.32, -size * 0.45);
    ctx.lineTo(-size * 0.05, -size * 0.12);
    ctx.moveTo(size * 0.32, -size * 0.45);
    ctx.lineTo(size * 0.05, -size * 0.12);
    ctx.stroke();
  }
  ctx.restore();
}

function renderOverlay(
  ctx: CanvasRenderingContext2D,
  ov: OverlayItem,
  globalTime: number,
  w: number,
  h: number
): void {
  const elapsed = globalTime - ov.startTime;
  if (elapsed < 0 || elapsed > ov.duration) return;

  const anim = evaluateLayerAnimations(ov.animations, elapsed, ov.duration, w, h);
  const kf = evaluateKeyframes(ov.keyframes, elapsed, {
    x: ov.x,
    y: ov.y,
    scale: ov.scale,
    rotation: ov.rotation,
    opacity: ov.opacity ?? 1,
  });

  ctx.save();
  ctx.globalAlpha = clamp(anim.alpha * kf.opacity, 0, 1);

  const textPreset = ov.kind === 'text' ? ov.animations.textStylePreset || 'none' : 'none';
  const fxDur = Math.max(0.25, ov.animations.inDuration || 0.85);
  const fxNorm = clamp(elapsed / fxDur, 0, 1);

  let fxBlur = anim.blurPx;
  let fxScaleX = 1;
  let fxScaleY = 1;
  let fxOffsetX = 0;
  let fxOffsetY = 0;
  let fxRot = 0;
  let fxAlpha = 1;

  if (textPreset === 'stretchText') {
    const wave = Math.sin(elapsed * 4.5);
    const intro = 1 - Math.pow(1 - fxNorm, 3);
    fxScaleX *= (0.4 + 0.6 * intro) + 0.16 * wave;
    fxScaleY *= 1 - 0.1 * wave;
  } else if (textPreset === 'blurReveal') {
    const ease = 1 - Math.pow(1 - fxNorm, 3);
    fxBlur += (1 - ease) * 20;
    const s = 1.22 - 0.22 * ease;
    fxScaleX *= s;
    fxScaleY *= s;
    fxAlpha *= ease;
  } else if (textPreset === 'zoomBounceText') {
    const ease = fxNorm < 1 ? 1 + Math.sin(fxNorm * Math.PI) * 0.26 : 1;
    const s = fxNorm < 1 ? (0.2 + 0.8 * fxNorm) * ease : 1;
    fxScaleX *= s;
    fxScaleY *= s;
    fxAlpha *= clamp(fxNorm * 3, 0, 1);
  } else if (textPreset === 'shakeText') {
    const sf = w / 540;
    fxOffsetX += Math.sin(elapsed * 46) * 4.5 * sf;
    fxOffsetY += Math.cos(elapsed * 41) * 3.5 * sf;
    fxRot += Math.sin(elapsed * 33) * 0.035;
  } else if (textPreset === 'slideReveal') {
    const ease = 1 - Math.pow(1 - fxNorm, 3);
    fxOffsetX -= (1 - ease) * 24 * (w / 540);
  }

  ctx.globalAlpha = clamp(anim.alpha * kf.opacity * fxAlpha, 0, 1);
  if (fxBlur > 0.2) {
    ctx.filter = `blur(${fxBlur.toFixed(1)}px)`;
  }

  ctx.translate(kf.x * w + anim.offsetX + fxOffsetX, kf.y * h + anim.offsetY + fxOffsetY);
  if (anim.skewX !== 0 || anim.skewY !== 0) {
    ctx.transform(1, anim.skewY, anim.skewX, 1, 0, 0);
  }
  ctx.rotate((kf.rotation * Math.PI) / 180 + anim.rotationRad + fxRot);
  ctx.scale(kf.scale * anim.scaleX * fxScaleX, kf.scale * anim.scaleY * fxScaleY);

  if (ov.kind === 'text') {
    const rawText = ov.text || 'Text';
    let displayText = rawText;

    if (ov.animations.inType === 'typewriter' || textPreset === 'typewriter') {
      const charCount = Math.max(1, Math.ceil(rawText.length * fxNorm));
      const typing = charCount < rawText.length && Math.floor(elapsed * 6) % 2 === 0;
      displayText = rawText.slice(0, charCount) + (typing ? '|' : '');
    } else if (textPreset === 'wordPop') {
      const words = rawText.split(/\s+/);
      const revealDur = Math.max(0.35, Math.min(ov.duration * 0.85, fxDur * 1.4));
      const count = Math.max(1, Math.ceil(words.length * clamp(elapsed / revealDur, 0, 1)));
      displayText = words.slice(0, count).join(' ');
    }

    const scaleFactor = w / 540;
    const fontSize = Math.round((ov.fontSize || 42) * scaleFactor);
    const fontFamily = ov.fontFamily || '"Plus Jakarta Sans", sans-serif';
    ctx.font = `700 ${fontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const lines = displayText.split('\n');
    const lineHeight = fontSize * 1.24;
    const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width), 24);
    const totalH = lines.length * lineHeight;
    const padX = fontSize * 0.45;
    const padY = fontSize * 0.24;
    const boxW = maxLineW + padX * 2 + 16;
    const boxH = totalH + padY * 2 + 28 * scaleFactor;

    // Apply wipe clip centered on the overlay's own bounds (including slideReveal & splitReveal presets)
    if (textPreset === 'slideReveal') {
      const ease = 1 - Math.pow(1 - fxNorm, 3);
      applyWipeClip(ctx, 'right', ease, -boxW / 2, -boxH / 2, boxW, boxH);
    } else if (textPreset === 'splitReveal') {
      const ease = 1 - Math.pow(1 - fxNorm, 3);
      applyWipeClip(ctx, 'centerH', ease, -boxW / 2, -boxH / 2, boxW, boxH);
    } else {
      applyWipeClip(ctx, anim.wipeDir, anim.wipeProgress, -boxW / 2, -boxH / 2, boxW, boxH);
    }

    if (ov.hasBackground) {
      ctx.fillStyle = ov.backgroundColor || 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(
        -maxLineW / 2 - padX,
        -totalH / 2 - padY,
        maxLineW + padX * 2,
        totalH + padY * 2,
        12 * scaleFactor
      );
      ctx.fill();
    } else if (ov.hasShadow !== false) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.82)';
      ctx.shadowBlur = 12 * scaleFactor;
      ctx.shadowOffsetY = 2 * scaleFactor;
    }

    if (textPreset === 'neonPulse' || textPreset === 'neonFlicker') {
      const flicker =
        Math.sin(elapsed * 29) > 0.78 && Math.cos(elapsed * 13) > 0.3
          ? 0.42
          : 0.7 + 0.3 * Math.sin(elapsed * 7.5);
      ctx.globalAlpha = clamp(ctx.globalAlpha * (0.65 + flicker * 0.35), 0, 1);
      ctx.shadowColor = ov.color && ov.color !== '#FFFFFF' ? ov.color : '#22D3EE';
      ctx.shadowBlur = (10 + flicker * 22) * scaleFactor;
    }

    if (textPreset === 'karaokeHighlight') {
      const progress = clamp(elapsed / Math.max(0.2, ov.duration), 0, 0.999);
      lines.forEach((line, idx) => {
        const ly = (idx - (lines.length - 1) / 2) * lineHeight;
        const words = line.split(' ');
        const lineW = ctx.measureText(line).width;
        let cursorX = -lineW / 2;
        const activeWordIdx = Math.floor(progress * words.length);
        words.forEach((word, wIdx) => {
          const wordWithSpace = wIdx < words.length - 1 ? `${word} ` : word;
          const wordW = ctx.measureText(word).width;
          const fullW = ctx.measureText(wordWithSpace).width;
          if (idx === 0 && wIdx === activeWordIdx) {
            ctx.save();
            ctx.fillStyle = 'rgba(34, 211, 238, 0.92)';
            ctx.beginPath();
            ctx.roundRect(cursorX - 5, ly - fontSize * 0.56, wordW + 10, fontSize * 1.12, 7);
            ctx.fill();
            ctx.restore();
            ctx.fillStyle = '#09090B';
          } else {
            ctx.fillStyle = ov.color || '#FFFFFF';
          }
          ctx.textAlign = 'left';
          ctx.fillText(wordWithSpace, cursorX, ly);
          cursorX += fullW;
        });
      });
      ctx.textAlign = 'center';
    } else if (
      textPreset === 'waveLetters' ||
      textPreset === 'dropLetters' ||
      textPreset === 'bounceLetters' ||
      textPreset === 'rainbowCycle'
    ) {
      let globalCharIdx = 0;
      lines.forEach((line, idx) => {
        const ly = (idx - (lines.length - 1) / 2) * lineHeight;
        const chars = Array.from(line);
        const lineW = ctx.measureText(line).width;
        let cursorX = -lineW / 2;
        ctx.textAlign = 'left';

        chars.forEach((ch) => {
          const chW = ctx.measureText(ch).width;
          let cy = ly;
          let charAlpha = 1;

          if (textPreset === 'waveLetters') {
            cy += Math.sin(elapsed * 6.5 - globalCharIdx * 0.65) * 10 * scaleFactor;
          } else if (textPreset === 'bounceLetters') {
            cy -= Math.abs(Math.sin(elapsed * 5.2 - globalCharIdx * 0.5)) * 13 * scaleFactor;
          } else if (textPreset === 'dropLetters') {
            const stagger = clamp((elapsed - globalCharIdx * 0.045) / Math.max(0.22, fxDur * 0.45), 0, 1);
            const bounce = stagger < 0.7 ? stagger / 0.7 : 1 + Math.sin(((stagger - 0.7) / 0.3) * Math.PI) * 0.14;
            cy -= (1 - bounce) * 56 * scaleFactor;
            charAlpha = clamp(stagger * 3, 0, 1);
          }

          ctx.save();
          if (charAlpha < 1) ctx.globalAlpha *= charAlpha;
          ctx.fillStyle =
            textPreset === 'rainbowCycle'
              ? `hsl(${Math.round((elapsed * 200 + globalCharIdx * 28) % 360)}, 95%, 64%)`
              : ov.color || '#FFFFFF';
          ctx.fillText(ch, cursorX, cy);
          ctx.restore();
          cursorX += chW;
          globalCharIdx++;
        });
      });
      ctx.textAlign = 'center';
    } else if (textPreset === 'glitchReveal' || textPreset === 'glitchText') {
      const jitter = Math.sin(elapsed * 42) > 0.35 ? Math.sin(elapsed * 71) * 5.5 * scaleFactor : 0;
      lines.forEach((line, idx) => {
        const ly = (idx - (lines.length - 1) / 2) * lineHeight;
        if (Math.abs(jitter) > 0.5) {
          ctx.fillStyle = 'rgba(34, 211, 238, 0.78)';
          ctx.fillText(line, -jitter, ly);
          ctx.fillStyle = 'rgba(244, 63, 94, 0.78)';
          ctx.fillText(line, jitter, ly);
        }
        ctx.fillStyle = ov.color || '#FFFFFF';
        ctx.fillText(line, 0, ly);
      });
    } else {
      ctx.fillStyle = ov.color || '#FFFFFF';
      lines.forEach((line, idx) => {
        const ly = (idx - (lines.length - 1) / 2) * lineHeight;
        ctx.fillText(line, 0, ly);
      });
    }
  } else {
    const stkSize = Math.round(96 * (w / 540));
    if (ov.stickerKind !== 'banjaraBorder') {
      applyWipeClip(ctx, anim.wipeDir, anim.wipeProgress, -stkSize * 2, -stkSize * 2, stkSize * 4, stkSize * 4);
    }
    drawStickerOnCanvas(ctx, ov.stickerKind || 'fire', stkSize, w, h);
  }

  ctx.restore();
  ctx.filter = 'none';
}

function drawTransitionPair(
  ctx: CanvasRenderingContext2D,
  prevCanvas: HTMLCanvasElement,
  nextCanvas: HTMLCanvasElement,
  transition: TransitionType,
  progress: number,
  w: number,
  h: number
): void {
  const p = clamp(progress, 0, 1);
  if (transition === 'fade') {
    ctx.drawImage(prevCanvas, 0, 0);
    ctx.save();
    ctx.globalAlpha = p;
    ctx.drawImage(nextCanvas, 0, 0);
    ctx.restore();
  } else if (transition === 'slide') {
    const ease = easeOutCubic(p);
    ctx.drawImage(prevCanvas, -w * ease, 0);
    ctx.drawImage(nextCanvas, w * (1 - ease), 0);
  } else if (transition === 'zoom') {
    const ease = easeOutCubic(p);
    ctx.save();
    ctx.globalAlpha = 1 - ease;
    ctx.translate(w / 2, h / 2);
    ctx.scale(1 + ease * 0.35, 1 + ease * 0.35);
    ctx.drawImage(prevCanvas, -w / 2, -h / 2);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = ease;
    ctx.translate(w / 2, h / 2);
    ctx.scale(0.75 + ease * 0.25, 0.75 + ease * 0.25);
    ctx.drawImage(nextCanvas, -w / 2, -h / 2);
    ctx.restore();
  } else if (transition === 'spin') {
    const ease = easeOutCubic(p);
    ctx.save();
    ctx.globalAlpha = 1 - ease;
    ctx.translate(w / 2, h / 2);
    ctx.rotate(ease * Math.PI * 0.5);
    ctx.scale(1 - ease * 0.25, 1 - ease * 0.25);
    ctx.drawImage(prevCanvas, -w / 2, -h / 2);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = ease;
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-(1 - ease) * Math.PI * 0.5);
    ctx.scale(0.8 + ease * 0.2, 0.8 + ease * 0.2);
    ctx.drawImage(nextCanvas, -w / 2, -h / 2);
    ctx.restore();
  } else {
    ctx.drawImage(nextCanvas, 0, 0);
  }
}

let transScratchA: HTMLCanvasElement | null = null;
let transScratchB: HTMLCanvasElement | null = null;

function getTransScratches(w: number, h: number): [HTMLCanvasElement, HTMLCanvasElement] {
  if (!transScratchA) transScratchA = createBufferCanvas(w, h);
  if (!transScratchB) transScratchB = createBufferCanvas(w, h);
  if (transScratchA.width !== w || transScratchA.height !== h) {
    transScratchA.width = w;
    transScratchA.height = h;
  }
  if (transScratchB.width !== w || transScratchB.height !== h) {
    transScratchB.width = w;
    transScratchB.height = h;
  }
  return [transScratchA, transScratchB];
}

let fgFrameCanvas: HTMLCanvasElement | null = null;
function getFgFrameCanvas(w: number, h: number): HTMLCanvasElement {
  if (!fgFrameCanvas) fgFrameCanvas = createBufferCanvas(w, h);
  if (fgFrameCanvas.width !== w || fgFrameCanvas.height !== h) {
    fgFrameCanvas.width = w;
    fgFrameCanvas.height = h;
  }
  return fgFrameCanvas;
}

let compareRawCanvas: HTMLCanvasElement | null = null;
function getCompareRawCanvas(w: number, h: number): HTMLCanvasElement {
  if (!compareRawCanvas) compareRawCanvas = createBufferCanvas(w, h);
  if (compareRawCanvas.width !== w || compareRawCanvas.height !== h) {
    compareRawCanvas.width = w;
    compareRawCanvas.height = h;
  }
  return compareRawCanvas;
}

function drawCanvasBackground(
  ctx: CanvasRenderingContext2D,
  bg: CanvasBackgroundConfig,
  activeClip: VideoClip | undefined,
  playheadTime: number,
  w: number,
  h: number,
  registry: MediaRegistry
): void {
  if (bg.mode === 'solid') {
    ctx.fillStyle = bg.solidColor || '#0A0A0A';
    ctx.fillRect(0, 0, w, h);
    return;
  }

  if (bg.mode === 'gradient') {
    const preset = CANVAS_BG_GRADIENTS.find((g) => g.id === bg.gradientId) || CANVAS_BG_GRADIENTS[0];
    const rad = ((preset.angleDeg - 90) * Math.PI) / 180;
    const dx = Math.cos(rad) * w * 0.6;
    const dy = Math.sin(rad) * h * 0.6;
    const grad = ctx.createLinearGradient(w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy);
    grad.addColorStop(0, preset.colors[0]);
    if (preset.colors[2]) {
      grad.addColorStop(0.52, preset.colors[1]);
      grad.addColorStop(1, preset.colors[2]);
    } else {
      grad.addColorStop(1, preset.colors[1]);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  if (bg.mode === 'blur' && activeClip) {
    const elapsed = Math.max(0, playheadTime - activeClip.startTime);
    const localMediaTime =
      activeClip.sourceOffset +
      evaluateSpeedCurveMediaTime(
        elapsed,
        activeClip.duration,
        activeClip.speed,
        activeClip.speedCurvePreset || 'none',
        activeClip.speedCurvePoints
      );
    const blurPx = Math.max(6, Math.round((bg.blurAmount ?? 22) * (w / 540)));
    ctx.save();
    ctx.filter = `blur(${blurPx}px) brightness(68%) saturate(115%)`;
    ctx.translate(w / 2, h / 2);
    ctx.scale(1.24, 1.24);
    ctx.translate(-w / 2, -h / 2);
    drawClipSourcePixels(ctx, activeClip, localMediaTime, w, h, registry);
    ctx.restore();
    ctx.filter = 'none';
  }
}

export function renderFrameAtTime(
  canvas: HTMLCanvasElement,
  project: EditorProject,
  playheadTime: number,
  registry: MediaRegistry,
  options: RenderOptions = {}
): void {
  const {
    isExport = false,
    smooth60fps = true,
    exportResolution = '1080p',
    compareSplit = null,
  } = options;
  const dims = isExport
    ? exportResolution === '720p'
      ? PROXY_DIMENSIONS_HD[project.aspectRatio]
      : EXPORT_DIMENSIONS[project.aspectRatio]
    : smooth60fps
    ? PROXY_DIMENSIONS_60FPS[project.aspectRatio]
    : PROXY_DIMENSIONS_HD[project.aspectRatio];

  if (canvas.width !== dims.width || canvas.height !== dims.height) {
    canvas.width = dims.width;
    canvas.height = dims.height;
  }

  const ctx =
    (canvas.getContext('2d', { alpha: false }) as CanvasRenderingContext2D | null) ||
    canvas.getContext('2d');
  if (!ctx) return;

  const w = dims.width;
  const h = dims.height;

  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, w, h);

  const sortedClips = [...project.videoClips].sort((a, b) => a.startTime - b.startTime);
  const activeIdx = sortedClips.findIndex(
    (c) => playheadTime >= c.startTime && playheadTime <= c.startTime + c.duration
  );
  const activeClip = activeIdx !== -1 ? sortedClips[activeIdx] : undefined;
  const bg = project.canvasBackground;
  const hasCustomBg = Boolean(bg && bg.mode !== 'none');

  if (hasCustomBg && bg) {
    drawCanvasBackground(ctx, bg, activeClip, playheadTime, w, h, registry);
  }

  const renderMainVideoLayer = (targetCtx: CanvasRenderingContext2D) => {
    if (activeIdx !== -1 && activeClip) {
      if (!isExport && !hasCustomBg && activeClip.chromaKey?.enabled) {
        drawPreviewCheckerboard(targetCtx, w, h);
      }

      const [canA, canB] = getLayerCanvases(w, h);
      const prevClip = activeIdx > 0 ? sortedClips[activeIdx - 1] : null;
      const elapsedInClip = playheadTime - activeClip.startTime;

      const hasTransition =
        prevClip &&
        activeClip.transitionIn !== 'none' &&
        Math.abs(activeClip.startTime - (prevClip.startTime + prevClip.duration)) < 0.08 &&
        elapsedInClip < TRANSITION_DURATION;

      if (hasTransition && prevClip) {
        const ctxA = canA.getContext('2d');
        const ctxB = canB.getContext('2d');
        const [scratchA, scratchB] = getTransScratches(w, h);
        if (ctxA && ctxB) {
          ctxA.clearRect(0, 0, w, h);
          ctxB.clearRect(0, 0, w, h);
          renderAnimatedClip(ctxA, scratchA, prevClip, playheadTime, w, h, registry);
          renderAnimatedClip(ctxB, scratchB, activeClip, playheadTime, w, h, registry);
          drawTransitionPair(
            targetCtx,
            canA,
            canB,
            activeClip.transitionIn,
            elapsedInClip / TRANSITION_DURATION,
            w,
            h
          );
        }
      } else {
        renderAnimatedClip(targetCtx, canB, activeClip, playheadTime, w, h, registry);
      }
    } else if (sortedClips.length === 0) {
      targetCtx.fillStyle = '#0F0F12';
      targetCtx.fillRect(0, 0, w, h);
    }
  };

  if (hasCustomBg && bg && activeClip) {
    const fgCan = getFgFrameCanvas(w, h);
    const fgCtx = fgCan.getContext('2d');
    if (fgCtx) {
      fgCtx.clearRect(0, 0, w, h);
      renderMainVideoLayer(fgCtx);

      const fgScale = clamp(bg.fgScale ?? 0.88, 0.55, 1.0);
      const drawW = w * fgScale;
      const drawH = h * fgScale;
      const dx = (w - drawW) / 2;
      const dy = (h - drawH) / 2;
      const rad = Math.max(0, (bg.fgRadius ?? 18) * (w / 540));

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = Math.round(22 * (w / 540));
      ctx.shadowOffsetY = Math.round(8 * (w / 540));
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.roundRect(dx, dy, drawW, drawH, rad);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(dx, dy, drawW, drawH, rad);
      ctx.clip();
      ctx.drawImage(fgCan, dx, dy, drawW, drawH);
      ctx.restore();
    }
  } else {
    renderMainVideoLayer(ctx);
  }

  // Before / After split compare (left = unedited raw video, right = edited & color-graded)
  if (!isExport && compareSplit !== null && compareSplit > 0.01 && activeClip) {
    const rawCan = getCompareRawCanvas(w, h);
    const rCtx = rawCan.getContext('2d');
    if (rCtx) {
      rCtx.clearRect(0, 0, w, h);
      const elapsed = Math.max(0, playheadTime - activeClip.startTime);
      const forwardMapped = evaluateSpeedCurveMediaTime(
        elapsed,
        activeClip.duration,
        activeClip.speed,
        activeClip.speedCurvePreset || 'none',
        activeClip.speedCurvePoints
      );
      const localMediaTime = activeClip.sourceOffset + forwardMapped;
      drawClipSourcePixels(rCtx, activeClip, localMediaTime, w, h, registry);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w * clamp(compareSplit, 0.02, 0.98), h);
      ctx.clip();
      ctx.drawImage(rawCan, 0, 0, w, h);
      ctx.restore();
    }
  }

  if (project.pipClips && project.pipClips.length > 0) {
    for (const pip of project.pipClips) {
      renderPipClip(ctx, pip, playheadTime, w, h, registry);
    }
  }

  for (const ov of project.overlays) {
    renderOverlay(ctx, ov, playheadTime, w, h);
  }

  if (options.motionBlur) {
    const mCanvas = getExportMotionCanvas(w, h);
    const dt = playheadTime - exportMotionState.time;
    if (exportMotionState.time >= 0 && dt > 0.002 && dt < 0.14) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(mCanvas, 0, 0, w, h);
      ctx.restore();
    }
    const mCtx = mCanvas.getContext('2d');
    if (mCtx) {
      mCtx.clearRect(0, 0, w, h);
      mCtx.drawImage(canvas, 0, 0, w, h);
    }
    exportMotionState.time = playheadTime;
  } else if (exportMotionState.time !== -1) {
    exportMotionState.time = -1;
  }
}

export async function captureCoverFramePng(
  project: EditorProject,
  playheadTime: number,
  registry: MediaRegistry,
  resolution: ExportResolution = '1080p'
): Promise<Blob | null> {
  const dims =
    resolution === '720p'
      ? PROXY_DIMENSIONS_HD[project.aspectRatio]
      : EXPORT_DIMENSIONS[project.aspectRatio];
  const offCanvas = createBufferCanvas(dims.width, dims.height);
  renderFrameAtTime(offCanvas, project, playheadTime, registry, {
    isExport: true,
    smooth60fps: false,
    exportResolution: resolution,
    compareSplit: null,
  });
  return new Promise<Blob | null>((resolve) =>
    offCanvas.toBlob((b) => resolve(b), 'image/png')
  );
}

export async function captureClipSnapshot(
  project: EditorProject,
  clip: VideoClip,
  playheadTime: number,
  registry: MediaRegistry
): Promise<{ url: string; img: HTMLImageElement } | null> {
  const dims = EXPORT_DIMENSIONS[project.aspectRatio];
  const offCanvas = createBufferCanvas(dims.width, dims.height);
  const ctx = offCanvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, dims.width, dims.height);
  const scratch = createBufferCanvas(dims.width, dims.height);

  const staticClip: VideoClip = {
    ...clip,
    animations: { ...DEFAULT_ANIMATIONS },
  };
  renderAnimatedClip(ctx, scratch, staticClip, playheadTime, dims.width, dims.height, registry);

  const blob = await new Promise<Blob | null>((resolve) =>
    offCanvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) return null;

  const url = URL.createObjectURL(blob);
  const img = new Image();
  await new Promise<void>((resolve) => {
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });
  return { url, img };
}

