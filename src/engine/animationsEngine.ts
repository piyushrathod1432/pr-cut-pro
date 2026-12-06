import {
  ComboAnimationType,
  InAnimationType,
  Keyframe,
  LayerAnimations,
  OutAnimationType,
  TextAnimationPreset,
} from '../types/editor';

export interface AnimationOption<T extends string> {
  id: T;
  label: string;
  textOnly?: boolean;
}

// 40 CapCut IN Presets (+ none)
export const IN_ANIMATION_OPTIONS: AnimationOption<InAnimationType>[] = [
  { id: 'none', label: 'None' },
  { id: 'fadeIn', label: 'Fade In' },
  { id: 'popUp', label: 'Pop Up' },
  { id: 'zoomIn', label: 'Zoom In' },
  { id: 'zoomOutSnap', label: 'Zoom Out Snap' },
  { id: 'slideUp', label: 'Slide Up' },
  { id: 'slideDown', label: 'Slide Down' },
  { id: 'slideLeft', label: 'Slide Left' },
  { id: 'slideRight', label: 'Slide Right' },
  { id: 'spinInCW', label: 'Spin In CW' },
  { id: 'spinInCCW', label: 'Spin In CCW' },
  { id: 'dropDown', label: 'Drop Down' },
  { id: 'bounceIn', label: 'Bounce In' },
  { id: 'whipInLeft', label: 'Whip In Left' },
  { id: 'whipInRight', label: 'Whip In Right' },
  { id: 'blurIn', label: 'Blur In' },
  { id: 'wipeRight', label: 'Wipe Right' },
  { id: 'wipeLeft', label: 'Wipe Left' },
  { id: 'wipeUp', label: 'Wipe Up' },
  { id: 'wipeDown', label: 'Wipe Down' },
  { id: 'flipHorizontal', label: 'Flip Horizontal' },
  { id: 'flipVertical', label: 'Flip Vertical' },
  { id: 'expandCenter', label: 'Expand Center' },
  { id: 'diagonalTopLeft', label: 'Diagonal Top-Left' },
  { id: 'diagonalTopRight', label: 'Diagonal Top-Right' },
  { id: 'diagonalBottomLeft', label: 'Diagonal Bottom-Left' },
  { id: 'diagonalBottomRight', label: 'Diagonal Bottom-Right' },
  { id: 'rollInLeft', label: 'Roll In Left' },
  { id: 'rollInRight', label: 'Roll In Right' },
  { id: 'swingInTop', label: 'Swing In Top' },
  { id: 'swingInBottom', label: 'Swing In Bottom' },
  { id: 'elasticPop', label: 'Elastic Pop' },
  { id: 'shutterHorizontal', label: 'Shutter Horizontal' },
  { id: 'shutterVertical', label: 'Shutter Vertical' },
  { id: 'irisCircleIn', label: 'Iris Circle In' },
  { id: 'diamondWipeIn', label: 'Diamond Wipe In' },
  { id: 'skewSlideLeft', label: 'Skew Slide Left' },
  { id: 'skewSlideRight', label: 'Skew Slide Right' },
  { id: 'vortexSpinIn', label: 'Vortex Spin In' },
  { id: 'glitchSnapIn', label: 'Glitch Snap In' },
  { id: 'flashFadeIn', label: 'Flash Fade In' },
];

// 40 CapCut OUT Presets (+ none)
export const OUT_ANIMATION_OPTIONS: AnimationOption<OutAnimationType>[] = [
  { id: 'none', label: 'None' },
  { id: 'fadeOut', label: 'Fade Out' },
  { id: 'shrinkOut', label: 'Shrink Out' },
  { id: 'zoomOut', label: 'Zoom Out' },
  { id: 'zoomInBlast', label: 'Zoom In Blast' },
  { id: 'slideOutUp', label: 'Slide Out Up' },
  { id: 'slideOutDown', label: 'Slide Out Down' },
  { id: 'slideOutLeft', label: 'Slide Out Left' },
  { id: 'slideOutRight', label: 'Slide Out Right' },
  { id: 'spinOutCW', label: 'Spin Out CW' },
  { id: 'spinOutCCW', label: 'Spin Out CCW' },
  { id: 'fallDown', label: 'Fall Down' },
  { id: 'bounceOut', label: 'Bounce Out' },
  { id: 'whipOutLeft', label: 'Whip Out Left' },
  { id: 'whipOutRight', label: 'Whip Out Right' },
  { id: 'blurOut', label: 'Blur Out' },
  { id: 'wipeOutLeft', label: 'Wipe Out Left' },
  { id: 'wipeOutRight', label: 'Wipe Out Right' },
  { id: 'wipeOutUp', label: 'Wipe Out Up' },
  { id: 'wipeOutDown', label: 'Wipe Out Down' },
  { id: 'flipOutH', label: 'Flip Out H' },
  { id: 'flipOutV', label: 'Flip Out V' },
  { id: 'collapseCenter', label: 'Collapse Center' },
  { id: 'diagonalOutTL', label: 'Diagonal Out TL' },
  { id: 'diagonalOutTR', label: 'Diagonal Out TR' },
  { id: 'diagonalOutBL', label: 'Diagonal Out BL' },
  { id: 'diagonalOutBR', label: 'Diagonal Out BR' },
  { id: 'rollOutLeft', label: 'Roll Out Left' },
  { id: 'rollOutRight', label: 'Roll Out Right' },
  { id: 'swingOutTop', label: 'Swing Out Top' },
  { id: 'swingOutBottom', label: 'Swing Out Bottom' },
  { id: 'elasticShrink', label: 'Elastic Shrink' },
  { id: 'shutterOutH', label: 'Shutter Out H' },
  { id: 'shutterOutV', label: 'Shutter Out V' },
  { id: 'irisCircleOut', label: 'Iris Circle Out' },
  { id: 'diamondWipeOut', label: 'Diamond Wipe Out' },
  { id: 'skewOutLeft', label: 'Skew Out Left' },
  { id: 'skewOutRight', label: 'Skew Out Right' },
  { id: 'vortexSpinOut', label: 'Vortex Spin Out' },
  { id: 'glitchSnapOut', label: 'Glitch Snap Out' },
  { id: 'flashFadeOut', label: 'Flash Fade Out' },
];

// 30 CapCut COMBO / Viral Loop Presets (+ none)
export const COMBO_ANIMATION_OPTIONS: AnimationOption<ComboAnimationType>[] = [
  { id: 'none', label: 'None' },
  { id: 'pendulum1', label: 'Pendulum 1' },
  { id: 'pendulum2', label: 'Pendulum 2' },
  { id: 'distortLeft', label: 'Distort Left' },
  { id: 'distortRight', label: 'Distort Right' },
  { id: 'trainLeft', label: 'Train Left' },
  { id: 'trainRight', label: 'Train Right' },
  { id: 'rockHorizontal', label: 'Rock Horizontal' },
  { id: 'rockVertical', label: 'Rock Vertical' },
  { id: 'swingTop', label: 'Swing Top' },
  { id: 'swingBottom', label: 'Swing Bottom' },
  { id: 'bounce1', label: 'Bounce 1' },
  { id: 'bounce2', label: 'Bounce 2' },
  { id: 'heartbeatPulse', label: 'Heartbeat Pulse' },
  { id: 'floatUpDown', label: 'Float Up/Down' },
  { id: 'jelloWobble', label: 'Jello Wobble' },
  { id: 'cameraShake', label: 'Camera Shake' },
  { id: 'earthquakeLoop', label: 'Earthquake Loop' },
  { id: 'spin360CW', label: '360 Spin CW' },
  { id: 'spin360CCW', label: '360 Spin CCW' },
  { id: 'elasticStretchH', label: 'Elastic Stretch H' },
  { id: 'elasticStretchV', label: 'Elastic Stretch V' },
  { id: 'zoomBreathe', label: 'Zoom Breathe' },
  { id: 'waveRipple', label: 'Wave Ripple' },
  { id: 'glitchTwitch', label: 'Glitch Twitch' },
  { id: 'flipCard3D', label: 'Flip Card 3D' },
  { id: 'orbitCircle', label: 'Orbit Circle' },
  { id: 'flashBlink', label: 'Flash Blink' },
  { id: 'tiltRock', label: 'Tilt Rock' },
  { id: 'beatPump', label: 'Beat Pump' },
  { id: 'spiralZoom', label: 'Spiral Zoom' },
];

// 15 TEXT Specific Animations (+ none)
export const TEXT_ANIMATION_PRESETS: AnimationOption<TextAnimationPreset>[] = [
  { id: 'none', label: 'Standard' },
  { id: 'typewriter', label: 'Typewriter' },
  { id: 'wordPop', label: 'Word-by-Word Pop' },
  { id: 'karaokeHighlight', label: 'Karaoke Highlight' },
  { id: 'waveLetters', label: 'Wave Letters' },
  { id: 'glitchReveal', label: 'Glitch Text' },
  { id: 'neonPulse', label: 'Neon Flicker' },
  { id: 'dropLetters', label: 'Drop Letters' },
  { id: 'bounceLetters', label: 'Bounce Letters' },
  { id: 'slideReveal', label: 'Slide Reveal' },
  { id: 'stretchText', label: 'Stretch Text' },
  { id: 'blurReveal', label: 'Blur Reveal' },
  { id: 'splitReveal', label: 'Split Reveal' },
  { id: 'zoomBounceText', label: 'Zoom Bounce Text' },
  { id: 'shakeText', label: 'Shake Text' },
  { id: 'rainbowCycle', label: 'Rainbow Cycle' },
];

export type WipeDirection =
  | 'none'
  | 'right'
  | 'left'
  | 'up'
  | 'down'
  | 'centerH'
  | 'centerV'
  | 'shutterH'
  | 'shutterV'
  | 'iris'
  | 'diamond';

export interface ComputedAnimTransform {
  alpha: number;
  scaleX: number;
  scaleY: number;
  skewX: number;
  skewY: number;
  offsetX: number;
  offsetY: number;
  rotationRad: number;
  blurPx: number;
  brightnessBoost: number;
  wipeDir: WipeDirection;
  wipeProgress: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number, t: number): number {
  const x = clamp(t, 0, 1);
  if (x === 0 || x === 1) return x;
  let u = x;
  for (let i = 0; i < 4; i++) {
    const inv = 1 - u;
    const bx = 3 * inv * inv * u * p1x + 3 * inv * u * u * p2x + u * u * u;
    const dx = 3 * inv * inv * p1x + 6 * inv * u * (p2x - p1x) + 3 * u * u * (1 - p2x);
    if (Math.abs(dx) < 1e-5) break;
    u = clamp(u - (bx - x) / dx, 0, 1);
  }
  const inv = 1 - u;
  return 3 * inv * inv * u * p1y + 3 * inv * u * u * p2y + u * u * u;
}

const easeOutSmooth = (t: number) => cubicBezier(0.16, 1, 0.3, 1, t);
const easeInSmooth = (t: number) => cubicBezier(0.7, 0, 0.84, 0, t);
const easeSnap = (t: number) => cubicBezier(0.22, 1.35, 0.36, 1, t);

function easeOutElastic(t: number): number {
  const x = clamp(t, 0, 1);
  if (x === 0 || x === 1) return x;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
}

function easeOutBounce(t: number): number {
  const n1 = 7.5625;
  const d1 = 2.75;
  let x = clamp(t, 0, 1);
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
}

export function evaluateLayerAnimations(
  animations: LayerAnimations,
  elapsed: number,
  duration: number,
  w: number,
  h: number
): ComputedAnimTransform {
  let alpha = 1;
  let scaleX = 1;
  let scaleY = 1;
  let skewX = 0;
  let skewY = 0;
  let offsetX = 0;
  let offsetY = 0;
  let rotationRad = 0;
  let blurPx = 0;
  let brightnessBoost = 100;
  let wipeDir: WipeDirection = 'none';
  let wipeProgress = 1;

  // 1. IN ANIMATIONS (40 presets + legacy aliases)
  if (animations.inType !== 'none' && animations.inType !== 'typewriter') {
    const inDur = Math.max(0.1, Math.min(duration * 0.92, animations.inDuration || 0.6));
    if (elapsed < inDur) {
      const p = clamp(elapsed / inDur, 0, 1);
      const e = easeOutSmooth(p);
      switch (animations.inType) {
        case 'fadeIn':
          alpha *= e;
          break;
        case 'popUp': {
          const s = 0.2 + 0.8 * easeSnap(p);
          scaleX *= s;
          scaleY *= s;
          alpha *= clamp(p * 2.5, 0, 1);
          break;
        }
        case 'zoomIn': {
          const s = 0.12 + 0.88 * e;
          scaleX *= s;
          scaleY *= s;
          alpha *= clamp(p * 1.8, 0, 1);
          break;
        }
        case 'zoomOutSnap': {
          const s = 2.25 - 1.25 * easeSnap(p);
          scaleX *= s;
          scaleY *= s;
          alpha *= clamp(p * 2.2, 0, 1);
          break;
        }
        case 'slideUp':
          offsetY += (1 - e) * h * 0.5;
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'slideDown':
          offsetY -= (1 - e) * h * 0.5;
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'slideLeft':
          offsetX += (1 - e) * w * 0.55;
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'slideRight':
          offsetX -= (1 - e) * w * 0.55;
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'spinInCW': {
          rotationRad += (1 - e) * -Math.PI * 2;
          const s = 0.2 + 0.8 * e;
          scaleX *= s;
          scaleY *= s;
          alpha *= clamp(p * 1.8, 0, 1);
          break;
        }
        case 'spinInCCW': {
          rotationRad += (1 - e) * Math.PI * 2;
          const s = 0.2 + 0.8 * e;
          scaleX *= s;
          scaleY *= s;
          alpha *= clamp(p * 1.8, 0, 1);
          break;
        }
        case 'dropDown':
          offsetY -= (1 - easeOutBounce(p)) * h * 0.56;
          alpha *= clamp(p * 3, 0, 1);
          break;
        case 'bounceIn': {
          const s = 0.28 + 0.72 * easeOutBounce(p);
          scaleX *= s;
          scaleY *= s;
          alpha *= clamp(p * 2.8, 0, 1);
          break;
        }
        case 'whipInLeft':
          offsetX += (1 - e) * w * 0.82;
          skewX += (1 - e) * 0.48;
          blurPx += (1 - e) * 12;
          alpha *= clamp(p * 2.5, 0, 1);
          break;
        case 'whipInRight':
          offsetX -= (1 - e) * w * 0.82;
          skewX += (1 - e) * -0.48;
          blurPx += (1 - e) * 12;
          alpha *= clamp(p * 2.5, 0, 1);
          break;
        case 'blurIn':
          blurPx += (1 - e) * 26;
          alpha *= e;
          break;
        case 'wipeRight':
          wipeDir = 'right';
          wipeProgress = e;
          break;
        case 'wipeLeft':
          wipeDir = 'left';
          wipeProgress = e;
          break;
        case 'wipeUp':
          wipeDir = 'up';
          wipeProgress = e;
          break;
        case 'wipeDown':
          wipeDir = 'down';
          wipeProgress = e;
          break;
        case 'flipHorizontal':
          scaleX *= Math.cos((1 - e) * Math.PI * 0.5);
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'flipVertical':
          scaleY *= Math.cos((1 - e) * Math.PI * 0.5);
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'expandCenter':
          wipeDir = 'centerH';
          wipeProgress = e;
          break;
        case 'diagonalTopLeft':
          offsetX -= (1 - e) * w * 0.45;
          offsetY -= (1 - e) * h * 0.45;
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'diagonalTopRight':
          offsetX += (1 - e) * w * 0.45;
          offsetY -= (1 - e) * h * 0.45;
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'diagonalBottomLeft':
          offsetX -= (1 - e) * w * 0.45;
          offsetY += (1 - e) * h * 0.45;
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'diagonalBottomRight':
          offsetX += (1 - e) * w * 0.45;
          offsetY += (1 - e) * h * 0.45;
          alpha *= clamp(p * 2, 0, 1);
          break;
        case 'rollIn':
        case 'rollInLeft':
          offsetX -= (1 - e) * w * 0.6;
          rotationRad += (1 - e) * -Math.PI * 1.4;
          alpha *= clamp(p * 2.2, 0, 1);
          break;
        case 'rollInRight':
          offsetX += (1 - e) * w * 0.6;
          rotationRad += (1 - e) * Math.PI * 1.4;
          alpha *= clamp(p * 2.2, 0, 1);
          break;
        case 'swingIn':
        case 'swingInTop':
          offsetY -= (1 - e) * h * 0.14;
          rotationRad += Math.sin((1 - p) * Math.PI * 2.5) * (1 - p) * 0.5;
          alpha *= clamp(p * 2.4, 0, 1);
          break;
        case 'swingInBottom':
          offsetY += (1 - e) * h * 0.14;
          rotationRad -= Math.sin((1 - p) * Math.PI * 2.5) * (1 - p) * 0.5;
          alpha *= clamp(p * 2.4, 0, 1);
          break;
        case 'elasticPop': {
          const s = 0.25 + 0.75 * easeOutElastic(p);
          scaleX *= s;
          scaleY *= s;
          alpha *= clamp(p * 3, 0, 1);
          break;
        }
        case 'shutterHorizontal':
          wipeDir = 'shutterH';
          wipeProgress = e;
          break;
        case 'shutterVertical':
          wipeDir = 'shutterV';
          wipeProgress = e;
          break;
        case 'irisCircleIn':
          wipeDir = 'iris';
          wipeProgress = e;
          break;
        case 'diamondWipeIn':
          wipeDir = 'diamond';
          wipeProgress = e;
          break;
        case 'skewSlideLeft':
          offsetX += (1 - e) * w * 0.58;
          skewX += (1 - e) * -0.42;
          alpha *= clamp(p * 2.2, 0, 1);
          break;
        case 'skewSlideRight':
          offsetX -= (1 - e) * w * 0.58;
          skewX += (1 - e) * 0.42;
          alpha *= clamp(p * 2.2, 0, 1);
          break;
        case 'vortexSpinIn': {
          const s = 0.08 + 0.92 * e;
          scaleX *= s;
          scaleY *= s;
          rotationRad += (1 - e) * Math.PI * 4;
          blurPx += (1 - e) * 8;
          alpha *= clamp(p * 2, 0, 1);
          break;
        }
        case 'glitchSnapIn': {
          const jit = p < 0.72 ? Math.sin(p * 55) * w * 0.06 * (1 - p) : 0;
          offsetX += jit;
          skewX += p < 0.72 ? Math.cos(p * 48) * 0.32 * (1 - p) : 0;
          scaleY *= p < 0.5 ? 1.18 : 1;
          alpha *= p < 0.15 ? 0.35 : 1;
          break;
        }
        case 'flashFadeIn':
          alpha *= clamp(p * 1.4, 0, 1);
          brightnessBoost += (1 - e) * 140;
          break;
      }
    }
  }

  // 2. OUT ANIMATIONS (40 presets + legacy aliases)
  if (animations.outType !== 'none') {
    const outDur = Math.max(0.1, Math.min(duration * 0.92, animations.outDuration || 0.6));
    const remaining = duration - elapsed;
    if (remaining < outDur) {
      const p = clamp(1 - remaining / outDur, 0, 1);
      const e = easeInSmooth(p);
      switch (animations.outType) {
        case 'fadeOut':
          alpha *= 1 - e;
          break;
        case 'shrinkOut': {
          const s = Math.max(0.02, 1 - e * 0.95);
          scaleX *= s;
          scaleY *= s;
          alpha *= 1 - e;
          break;
        }
        case 'zoomOut': {
          const s = 1 + e * 0.95;
          scaleX *= s;
          scaleY *= s;
          alpha *= 1 - e;
          break;
        }
        case 'zoomInBlast': {
          const s = 1 + e * 2.4;
          scaleX *= s;
          scaleY *= s;
          blurPx += e * 14;
          alpha *= 1 - e;
          break;
        }
        case 'slideOutUp':
          offsetY -= e * h * 0.52;
          alpha *= 1 - e;
          break;
        case 'slideOutDown':
          offsetY += e * h * 0.52;
          alpha *= 1 - e;
          break;
        case 'slideOutLeft':
          offsetX -= e * w * 0.58;
          alpha *= 1 - e;
          break;
        case 'slideOutRight':
          offsetX += e * w * 0.58;
          alpha *= 1 - e;
          break;
        case 'spinOutCW': {
          rotationRad += e * Math.PI * 2;
          const s = Math.max(0.03, 1 - e * 0.92);
          scaleX *= s;
          scaleY *= s;
          alpha *= 1 - e;
          break;
        }
        case 'spinOutCCW': {
          rotationRad -= e * Math.PI * 2;
          const s = Math.max(0.03, 1 - e * 0.92);
          scaleX *= s;
          scaleY *= s;
          alpha *= 1 - e;
          break;
        }
        case 'fallDown':
          offsetY += e * h * 0.62;
          rotationRad += e * 0.38;
          alpha *= 1 - Math.pow(p, 2);
          break;
        case 'bounceOut': {
          const s = Math.max(0.02, 1 - easeOutBounce(p));
          scaleX *= s;
          scaleY *= s;
          alpha *= 1 - p * 0.9;
          break;
        }
        case 'whipOutLeft':
          offsetX -= e * w * 0.82;
          skewX += e * -0.48;
          blurPx += e * 12;
          alpha *= 1 - e;
          break;
        case 'whipOutRight':
          offsetX += e * w * 0.82;
          skewX += e * 0.48;
          blurPx += e * 12;
          alpha *= 1 - e;
          break;
        case 'blurOut':
          blurPx += e * 26;
          alpha *= 1 - e;
          break;
        case 'wipeOutLeft':
          wipeDir = 'left';
          wipeProgress = 1 - e;
          break;
        case 'wipeOutRight':
          wipeDir = 'right';
          wipeProgress = 1 - e;
          break;
        case 'wipeOutUp':
          wipeDir = 'up';
          wipeProgress = 1 - e;
          break;
        case 'wipeOutDown':
          wipeDir = 'down';
          wipeProgress = 1 - e;
          break;
        case 'flipOutH':
          scaleX *= Math.cos(e * Math.PI * 0.5);
          alpha *= 1 - e;
          break;
        case 'flipOutV':
          scaleY *= Math.cos(e * Math.PI * 0.5);
          alpha *= 1 - e;
          break;
        case 'collapseCenter':
          wipeDir = 'centerV';
          wipeProgress = 1 - e;
          break;
        case 'diagonalOutTL':
          offsetX -= e * w * 0.48;
          offsetY -= e * h * 0.48;
          alpha *= 1 - e;
          break;
        case 'diagonalOutTR':
          offsetX += e * w * 0.48;
          offsetY -= e * h * 0.48;
          alpha *= 1 - e;
          break;
        case 'diagonalOutBL':
          offsetX -= e * w * 0.48;
          offsetY += e * h * 0.48;
          alpha *= 1 - e;
          break;
        case 'diagonalBottomRight':
        case 'diagonalOutBR':
          offsetX += e * w * 0.48;
          offsetY += e * h * 0.48;
          alpha *= 1 - e;
          break;
        case 'rollOut':
        case 'rollOutRight':
          offsetX += e * w * 0.6;
          rotationRad += e * Math.PI * 1.4;
          alpha *= 1 - e;
          break;
        case 'rollOutLeft':
          offsetX -= e * w * 0.6;
          rotationRad -= e * Math.PI * 1.4;
          alpha *= 1 - e;
          break;
        case 'swingOut':
        case 'swingOutTop':
          offsetY -= e * h * 0.14;
          rotationRad += Math.sin(p * Math.PI * 2) * p * 0.48;
          alpha *= 1 - e;
          break;
        case 'swingOutBottom':
          offsetY += e * h * 0.14;
          rotationRad -= Math.sin(p * Math.PI * 2) * p * 0.48;
          alpha *= 1 - e;
          break;
        case 'elasticShrink': {
          const s = Math.max(0.02, 1 - easeOutElastic(p));
          scaleX *= s;
          scaleY *= s;
          alpha *= 1 - p * 0.88;
          break;
        }
        case 'shutterOutH':
          wipeDir = 'shutterH';
          wipeProgress = 1 - e;
          break;
        case 'shutterOutV':
          wipeDir = 'shutterV';
          wipeProgress = 1 - e;
          break;
        case 'irisCircleOut':
          wipeDir = 'iris';
          wipeProgress = 1 - e;
          break;
        case 'diamondWipeOut':
          wipeDir = 'diamond';
          wipeProgress = 1 - e;
          break;
        case 'skewOutLeft':
          offsetX -= e * w * 0.6;
          skewX += e * -0.42;
          alpha *= 1 - e;
          break;
        case 'skewOutRight':
          offsetX += e * w * 0.6;
          skewX += e * 0.42;
          alpha *= 1 - e;
          break;
        case 'vortexSpinOut': {
          const s = Math.max(0.02, 1 - e * 0.94);
          scaleX *= s;
          scaleY *= s;
          rotationRad -= e * Math.PI * 4;
          blurPx += e * 8;
          alpha *= 1 - e;
          break;
        }
        case 'glitchSnapOut': {
          const jit = p > 0.2 ? Math.sin(p * 55) * w * 0.06 * p : 0;
          offsetX += jit;
          skewX += p > 0.2 ? Math.cos(p * 48) * 0.34 * p : 0;
          alpha *= 1 - e;
          break;
        }
        case 'flashFadeOut':
          alpha *= 1 - e;
          brightnessBoost += e * 150;
          break;
      }
    }
  }

  // 3. COMBO / VIRAL LOOP ANIMATIONS (30 presets + legacy aliases)
  if (animations.comboType !== 'none') {
    const cycle = Math.max(0.1, animations.comboDuration || 1.2);
    const norm = (elapsed % cycle) / cycle;
    const phase = norm * Math.PI * 2;
    switch (animations.comboType) {
      case 'pendulum1':
        rotationRad += Math.sin(phase) * 0.18;
        break;
      case 'pendulum2':
        rotationRad += Math.sin(phase) * 0.26;
        offsetX += Math.sin(phase) * (w * 0.05);
        break;
      case 'distortLeft':
        skewX += -0.26 * Math.abs(Math.sin(phase));
        offsetX -= 0.035 * w * Math.abs(Math.sin(phase));
        break;
      case 'distortRight':
        skewX += 0.26 * Math.abs(Math.sin(phase));
        offsetX += 0.035 * w * Math.abs(Math.sin(phase));
        break;
      case 'train1':
      case 'trainLeft': {
        const s = cubicBezier(0.45, 0, 0.55, 1, norm);
        offsetX += (0.5 - s) * w * 0.28;
        break;
      }
      case 'train2':
      case 'trainRight': {
        const s = cubicBezier(0.45, 0, 0.55, 1, norm);
        offsetX += (s - 0.5) * w * 0.28;
        break;
      }
      case 'rockHorizontal':
        offsetX += Math.sin(phase) * (w * 0.06);
        break;
      case 'rockVertical':
        offsetY += Math.sin(phase) * (h * 0.05);
        break;
      case 'swingTop':
        rotationRad += Math.sin(phase) * 0.16;
        offsetY -= Math.abs(Math.sin(phase)) * (h * 0.025);
        break;
      case 'swingBottom':
        rotationRad -= Math.sin(phase) * 0.16;
        offsetY += Math.abs(Math.sin(phase)) * (h * 0.025);
        break;
      case 'bounce1':
        offsetY -= Math.abs(Math.sin(phase)) * (h * 0.065);
        break;
      case 'bounce2': {
        const b = Math.abs(Math.sin(phase));
        offsetY -= b * (h * 0.085);
        scaleY *= 1 - (1 - b) * 0.09;
        scaleX *= 1 + (1 - b) * 0.07;
        break;
      }
      case 'heartbeatPulse': {
        const beat = Math.pow(Math.max(0, Math.sin(phase)), 4);
        const s = 1 + beat * 0.2;
        scaleX *= s;
        scaleY *= s;
        break;
      }
      case 'floatUpDown':
        offsetY += Math.sin(phase) * (h * 0.042);
        break;
      case 'jelloWobble': {
        const sq = Math.sin(phase * 2) * 0.13;
        scaleX *= 1 + sq;
        scaleY *= 1 - sq;
        skewX += Math.cos(phase * 2) * 0.09;
        break;
      }
      case 'cameraShake':
        offsetX += Math.sin(phase * 5.2) * (w * 0.02);
        offsetY += Math.cos(phase * 4.7) * (h * 0.02);
        break;
      case 'earthquakeLoop':
        offsetX += Math.sin(phase * 9.3) * (w * 0.032);
        offsetY += Math.cos(phase * 8.1) * (h * 0.032);
        rotationRad += Math.sin(phase * 7) * 0.05;
        break;
      case 'spin360Loop':
      case 'spin360CW':
        rotationRad += norm * Math.PI * 2;
        break;
      case 'spin360CCW':
        rotationRad -= norm * Math.PI * 2;
        break;
      case 'elasticStretch':
      case 'elasticStretchH': {
        const st = Math.sin(phase) * 0.22;
        scaleX *= 1 + st;
        scaleY *= 1 - st * 0.65;
        break;
      }
      case 'elasticStretchV': {
        const st = Math.sin(phase) * 0.22;
        scaleY *= 1 + st;
        scaleX *= 1 - st * 0.65;
        break;
      }
      case 'zoomBreathe': {
        const s = 1 + (0.5 + 0.5 * Math.sin(phase)) * 0.18;
        scaleX *= s;
        scaleY *= s;
        break;
      }
      case 'waveRipple':
        skewY += Math.sin(phase) * 0.11;
        offsetY += Math.cos(phase) * (h * 0.025);
        break;
      case 'glitchTwitch': {
        const twitch = Math.sin(phase * 7) > 0.78 ? 1 : 0;
        offsetX += twitch * (Math.cos(phase * 19) * w * 0.055);
        skewX += twitch * 0.28;
        break;
      }
      case 'flipCardLoop':
      case 'flipCard3D':
        scaleX *= Math.cos(phase);
        break;
      case 'orbitCircle':
        offsetX += Math.cos(phase) * (w * 0.05);
        offsetY += Math.sin(phase) * (h * 0.05);
        break;
      case 'flashBlink':
        alpha *= Math.sin(phase * 2) > -0.2 ? 1 : 0.2;
        break;
      case 'tiltRock':
        rotationRad += Math.sin(phase) * 0.14;
        skewY += Math.cos(phase) * 0.08;
        break;
      case 'beatPump': {
        const pump = Math.pow(Math.abs(Math.sin(phase * 2)), 3);
        const s = 1 + pump * 0.22;
        scaleX *= s;
        scaleY *= s;
        brightnessBoost += pump * 28;
        break;
      }
      case 'spiralZoom': {
        const s = 1 + 0.24 * Math.sin(phase);
        scaleX *= s;
        scaleY *= s;
        rotationRad += norm * Math.PI * 2;
        break;
      }
    }
  }

  return {
    alpha,
    scaleX,
    scaleY,
    skewX,
    skewY,
    offsetX,
    offsetY,
    rotationRad,
    blurPx,
    brightnessBoost,
    wipeDir,
    wipeProgress,
  };
}

export interface EvaluatedKeyframes {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
}

export function evaluateKeyframes(
  keyframes: Keyframe[] | undefined,
  localTime: number,
  defaults: EvaluatedKeyframes
): EvaluatedKeyframes {
  if (!keyframes || keyframes.length === 0) return defaults;
  const sorted = [...keyframes].sort((a, b) => a.time - b.time);
  if (localTime <= sorted[0].time) {
    const k = sorted[0];
    return { x: k.x, y: k.y, scale: k.scale, rotation: k.rotation, opacity: k.opacity };
  }
  if (localTime >= sorted[sorted.length - 1].time) {
    const k = sorted[sorted.length - 1];
    return { x: k.x, y: k.y, scale: k.scale, rotation: k.rotation, opacity: k.opacity };
  }
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (localTime >= a.time && localTime <= b.time) {
      const span = Math.max(0.001, b.time - a.time);
      const t = cubicBezier(0.42, 0, 0.58, 1, (localTime - a.time) / span);
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        scale: a.scale + (b.scale - a.scale) * t,
        rotation: a.rotation + (b.rotation - a.rotation) * t,
        opacity: a.opacity + (b.opacity - a.opacity) * t,
      };
    }
  }
  return defaults;
}

// Integrates a 5-point velocity curve (points at 0%, 25%, 50%, 75%, 100%) to compute mapped source media time
export function evaluateSpeedCurveMediaTime(
  elapsed: number,
  clipDuration: number,
  baseSpeed: number,
  curvePreset: string,
  points: number[] | undefined
): number {
  if (curvePreset === 'none' || !points || points.length < 5 || clipDuration <= 0) {
    return elapsed * baseSpeed;
  }
  const normEnd = clamp(elapsed / clipDuration, 0, 1);
  const steps = 16;
  const dt = elapsed / steps;
  let accum = 0;
  for (let s = 0; s < steps; s++) {
    const p = ((s + 0.5) / steps) * normEnd;
    const scaled = p * 4;
    const idx = Math.min(3, Math.floor(scaled));
    const frac = scaled - idx;
    const spd = points[idx] + (points[idx + 1] - points[idx]) * frac;
    accum += spd * dt;
  }
  return accum;
}
