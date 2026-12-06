export type AspectRatio = '9:16' | '16:9' | '1:1';

export type FilterPreset =
  | 'none'
  | 'vintage'
  | 'bw'
  | 'cyberpunk'
  | 'skinSoften'
  | 'neonRimGlow'
  | 'dreamyHighlight';

export type EffectCategory =
  | 'all'
  | 'trending'
  | 'beauty'
  | 'lens'
  | 'nightclub'
  | 'retro'
  | 'distortion'
  | 'nature'
  | 'color';

export type VisualEffect =
  | 'none'
  // Trending / Viral (12)
  | 'velocityZoom'
  | 'beatShake'
  | 'haloBlur'
  | 'diamondZoom'
  | 'chromaticAberration'
  | 'flashWhite'
  | 'flashBlack'
  | 'cameraJolt'
  | 'whipBlur'
  | 'focusPull'
  | 'tiktokRgbSplit'
  | 'reelsGlow'
  // Lens & Blur (10)
  | 'gaussianBlur'
  | 'motionBlur'
  | 'radialZoomBlur'
  | 'fisheyeWide'
  | 'tiltShift'
  | 'prismSplit'
  | 'lensFlare'
  | 'softDreamyGlow'
  | 'vignetteDark'
  | 'vignetteWhite'
  // Nightclub & Party (10)
  | 'strobeFlash'
  | 'neonEdgeOutline'
  | 'laserBeams'
  | 'discoColorCycle'
  | 'bassPulse'
  | 'clubSpotlight'
  | 'electricSparks'
  | 'cyberpunkGrid'
  | 'uvBlacklight'
  | 'glitchStrobe'
  // Retro & Film (10)
  | 'vhs90s'
  | 'camcorderRec'
  | 'super8Grain'
  | 'sepiaScratch'
  | 'crtScanlines'
  | 'vintageBurn'
  | 'polaroidFade'
  | 'warmSunset'
  | 'kodakGold'
  | 'silentFlicker'
  // Distortion & Glitch (10)
  | 'glitchMatrix'
  | 'waveRipple'
  | 'swirlVortex'
  | 'earthquake'
  | 'mirrorKaleidoscope'
  | 'pixelate8Bit'
  | 'tvStaticNoise'
  | 'meltDistort'
  | 'split2x2'
  | 'split3x3'
  // Nature & Particles (8)
  | 'fallingSnow'
  | 'heavyRain'
  | 'goldenSunbeams'
  | 'floatingFireflies'
  | 'risingEmbers'
  | 'confettiParty'
  | 'cherryBlossoms'
  | 'dustMotes'
  // Color & Mood (5)
  | 'thermalVision'
  | 'xrayNegative'
  | 'duotoneCyanPink'
  | 'comicHalftone'
  | 'sketchOutline'
  // Beauty & Glow (3)
  | 'skinSoften'
  | 'neonBodyRimGlow'
  | 'dreamyHighlight';

export type TransitionType = 'none' | 'fade' | 'slide' | 'zoom' | 'spin';

// IN Animations (40 CapCut presets + none + legacy aliases)
export type InAnimationType =
  | 'none'
  | 'fadeIn'
  | 'popUp'
  | 'zoomIn'
  | 'zoomOutSnap'
  | 'slideUp'
  | 'slideDown'
  | 'slideLeft'
  | 'slideRight'
  | 'spinInCW'
  | 'spinInCCW'
  | 'dropDown'
  | 'bounceIn'
  | 'whipInLeft'
  | 'whipInRight'
  | 'blurIn'
  | 'wipeRight'
  | 'wipeLeft'
  | 'wipeUp'
  | 'wipeDown'
  | 'flipHorizontal'
  | 'flipVertical'
  | 'expandCenter'
  | 'diagonalTopLeft'
  | 'diagonalTopRight'
  | 'diagonalBottomLeft'
  | 'diagonalBottomRight'
  | 'rollInLeft'
  | 'rollInRight'
  | 'swingInTop'
  | 'swingInBottom'
  | 'elasticPop'
  | 'shutterHorizontal'
  | 'shutterVertical'
  | 'irisCircleIn'
  | 'diamondWipeIn'
  | 'skewSlideLeft'
  | 'skewSlideRight'
  | 'vortexSpinIn'
  | 'glitchSnapIn'
  | 'flashFadeIn'
  // Legacy aliases
  | 'rollIn'
  | 'swingIn'
  | 'typewriter';

// OUT Animations (40 CapCut presets + none + legacy aliases)
export type OutAnimationType =
  | 'none'
  | 'fadeOut'
  | 'shrinkOut'
  | 'zoomOut'
  | 'zoomInBlast'
  | 'slideOutUp'
  | 'slideOutDown'
  | 'slideOutLeft'
  | 'slideOutRight'
  | 'spinOutCW'
  | 'spinOutCCW'
  | 'fallDown'
  | 'bounceOut'
  | 'whipOutLeft'
  | 'whipOutRight'
  | 'blurOut'
  | 'wipeOutLeft'
  | 'wipeOutRight'
  | 'wipeOutUp'
  | 'wipeOutDown'
  | 'flipOutH'
  | 'flipOutV'
  | 'collapseCenter'
  | 'diagonalOutTL'
  | 'diagonalOutTR'
  | 'diagonalOutBL'
  | 'diagonalOutBR'
  | 'rollOutLeft'
  | 'rollOutRight'
  | 'swingOutTop'
  | 'swingOutBottom'
  | 'elasticShrink'
  | 'shutterOutH'
  | 'shutterOutV'
  | 'irisCircleOut'
  | 'diamondWipeOut'
  | 'skewOutLeft'
  | 'skewOutRight'
  | 'vortexSpinOut'
  | 'glitchSnapOut'
  | 'flashFadeOut'
  // Legacy aliases
  | 'diagonalBottomRight'
  | 'rollOut'
  | 'swingOut';

// COMBO / Viral Loop Animations (30 CapCut presets + none + legacy aliases)
export type ComboAnimationType =
  | 'none'
  | 'pendulum1'
  | 'pendulum2'
  | 'distortLeft'
  | 'distortRight'
  | 'trainLeft'
  | 'trainRight'
  | 'rockHorizontal'
  | 'rockVertical'
  | 'swingTop'
  | 'swingBottom'
  | 'bounce1'
  | 'bounce2'
  | 'heartbeatPulse'
  | 'floatUpDown'
  | 'jelloWobble'
  | 'cameraShake'
  | 'earthquakeLoop'
  | 'spin360CW'
  | 'spin360CCW'
  | 'elasticStretchH'
  | 'elasticStretchV'
  | 'zoomBreathe'
  | 'waveRipple'
  | 'glitchTwitch'
  | 'flipCard3D'
  | 'orbitCircle'
  | 'flashBlink'
  | 'tiltRock'
  | 'beatPump'
  | 'spiralZoom'
  // Legacy aliases
  | 'train1'
  | 'train2'
  | 'spin360Loop'
  | 'elasticStretch'
  | 'flipCardLoop';

// TEXT FX Specific Animations (15 presets + none)
export type TextAnimationPreset =
  | 'none'
  | 'typewriter'
  | 'wordPop'
  | 'karaokeHighlight'
  | 'waveLetters'
  | 'glitchReveal'
  | 'neonPulse'
  | 'dropLetters'
  | 'bounceLetters'
  | 'slideReveal'
  | 'stretchText'
  | 'blurReveal'
  | 'splitReveal'
  | 'zoomBounceText'
  | 'shakeText'
  | 'rainbowCycle'
  // Legacy aliases
  | 'glitchText'
  | 'neonFlicker';

export type StickerKind =
  | 'like'
  | 'subscribe'
  | 'fire'
  | 'star'
  | 'jaiSevalal'
  | 'jaiGormati'
  | 'banjaraBorder'
  | 'festiveFlame'
  | 'nagadaDhol';

export type HslChannelId = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';

export interface HslChannelAdjustment {
  hue: number; // -45 to 45 deg
  saturation: number; // -100 to 100
  luminance: number; // -100 to 100
}

export type HslAdjustments = Partial<Record<HslChannelId, HslChannelAdjustment>>;

export type CanvasBackgroundMode = 'none' | 'blur' | 'solid' | 'gradient';

export interface CanvasBackgroundConfig {
  mode: CanvasBackgroundMode;
  blurAmount: number; // 8 to 40
  fgScale: number; // 0.6 to 1.0
  fgRadius: number; // 0 to 36
  solidColor: string;
  gradientId: string;
}

export const DEFAULT_CANVAS_BACKGROUND: CanvasBackgroundConfig = {
  mode: 'none',
  blurAmount: 22,
  fgScale: 0.88,
  fgRadius: 18,
  solidColor: '#0A0A0A',
  gradientId: 'saffron-royal',
};

export type ExportResolution = '720p' | '1080p';
export type ExportFps = 30 | 60;

export type ProceduralScene = 'skyline' | 'ocean' | 'kinetic';

export type SpeedCurvePreset = 'none' | 'montage' | 'hero' | 'bullet' | 'jumpCut' | 'flashInOut';

export type SfxId =
  | 'whoosh'
  | 'pop'
  | 'bassDrop'
  | 'cinematicBoom'
  | 'ding'
  | 'shutter'
  | 'glitchZap'
  | 'applause'
  | 'riser'
  | 'bell'
  | 'swooshHit'
  | 'coinSpark'
  | 'vinylScratch'
  | 'subThump'
  | 'laserPew';

export type ProceduralBeatId =
  | 'phonk-drift'
  | 'phonk-memphis'
  | 'phonk-tokyo'
  | 'lofi-rain'
  | 'lofi-study'
  | 'lofi-midnight'
  | 'vlog-sunny'
  | 'vlog-summer'
  | 'vlog-studio'
  | 'cinematic-epic'
  | 'cinematic-horizon'
  | 'bass-festival'
  | 'bass-club'
  | 'acoustic-guitar'
  | 'acoustic-sunset';

export type CaptionStyle = 'popupHighlight' | 'neonBox' | 'boldShadow';

export type BlendMode = 'source-over' | 'screen' | 'multiply' | 'overlay';

export type MaskShape = 'none' | 'splitH' | 'splitV' | 'circle' | 'rect' | 'heart' | 'star';

export interface MaskConfig {
  shape: MaskShape;
  feather: number; // 0 to 40px
  invert: boolean;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  scale: number; // 0.2 to 1.5
  rotation: number; // degrees -180..180
}

export const DEFAULT_MASK: MaskConfig = {
  shape: 'none',
  feather: 0,
  invert: false,
  x: 0.5,
  y: 0.5,
  scale: 0.72,
  rotation: 0,
};

export interface Keyframe {
  id: string;
  time: number; // local seconds from clip startTime
  x: number; // 0..1 (0.5 center for video)
  y: number; // 0..1 (0.5 center for video)
  scale: number; // 0.25..3.0
  rotation: number; // degrees -180..180
  opacity: number; // 0..1
}

export interface ChromaKeyConfig {
  enabled: boolean;
  color: string; // default #00FF00
  tolerance: number; // 0..100
  feather: number; // 0..50
}

export const DEFAULT_CHROMA_KEY: ChromaKeyConfig = {
  enabled: false,
  color: '#00FF00',
  tolerance: 38,
  feather: 12,
};

export interface ClipFilters {
  brightness: number; // 50 to 150
  contrast: number; // 50 to 150
  saturation: number; // 0 to 200
  preset: FilterPreset;
  hsl?: HslAdjustments;
}

export interface LayerAnimations {
  inType: InAnimationType;
  inDuration: number; // 0.1 to 5.0s
  outType: OutAnimationType;
  outDuration: number; // 0.1 to 5.0s
  comboType: ComboAnimationType;
  comboDuration: number; // 0.1 to 5.0s
  textStylePreset?: TextAnimationPreset;
}

export const DEFAULT_ANIMATIONS: LayerAnimations = {
  inType: 'none',
  inDuration: 0.6,
  outType: 'none',
  outDuration: 0.6,
  comboType: 'none',
  comboDuration: 1.2,
  textStylePreset: 'none',
};

export interface VideoClip {
  id: string;
  name: string;
  sourceType: 'video' | 'image' | 'procedural';
  mediaUrl?: string;
  proceduralScene?: ProceduralScene;
  startTime: number;
  duration: number;
  sourceOffset: number;
  mediaDuration: number;
  speed: number; // 0.25 to 4
  smoothSlowMo?: boolean;
  reversed?: boolean;
  speedCurvePreset: SpeedCurvePreset;
  speedCurvePoints: number[]; // 5 control points (0.25x..4.0x)
  volume: number; // 0 to 2
  rotation: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
  filters: ClipFilters;
  chromaKey: ChromaKeyConfig;
  mask?: MaskConfig;
  effect: VisualEffect;
  effectIntensity: number; // 0 to 100
  effectSpeed: number; // 0.1 to 3.0
  effectColor: string;
  animations: LayerAnimations;
  keyframes: Keyframe[];
  transitionIn: TransitionType;
}

export interface PipOverlayClip {
  id: string;
  name: string;
  sourceType: 'video' | 'image' | 'procedural';
  mediaUrl?: string;
  proceduralScene?: ProceduralScene;
  startTime: number;
  duration: number;
  sourceOffset: number;
  mediaDuration: number;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  scale: number; // 0.15..1.5
  rotation: number; // degrees -180..180
  opacity: number; // 0..1
  blendMode: BlendMode;
  chromaKey: ChromaKeyConfig;
  mask: MaskConfig;
  animations: LayerAnimations;
  keyframes: Keyframe[];
}

export interface OverlayItem {
  id: string;
  kind: 'text' | 'sticker';
  startTime: number;
  duration: number;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  scale: number; // 0.4..3
  rotation: number;
  opacity?: number;
  animations: LayerAnimations;
  keyframes: Keyframe[];
  // Text properties
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  backgroundColor?: string;
  hasBackground?: boolean;
  hasShadow?: boolean;
  // Sticker properties
  stickerKind?: StickerKind;
}

export interface AudioClip {
  id: string;
  name: string;
  sourceType: 'audio' | 'procedural' | 'sfx';
  mediaUrl?: string;
  sfxId?: SfxId;
  proceduralTrackId?: ProceduralBeatId;
  startTime: number;
  duration: number;
  sourceOffset: number;
  mediaDuration: number;
  volume: number; // 0 to 2
  speed: number; // 0.25 to 4
  reduceNoise?: boolean;
  beatMarkers?: number[]; // local seconds from clip startTime
}

export type TrackKind = 'video' | 'pip' | 'overlay' | 'audio';

export interface Selection {
  track: TrackKind;
  id: string;
}

export interface EditorProject {
  aspectRatio: AspectRatio;
  canvasBackground?: CanvasBackgroundConfig;
  videoClips: VideoClip[];
  pipClips?: PipOverlayClip[];
  overlays: OverlayItem[];
  audioClips: AudioClip[];
}

export interface DraftRecord {
  id: string;
  name: string;
  updatedAt: number;
  project: EditorProject;
}

export type InspectorTab =
  | 'clip'
  | 'pip'
  | 'mask'
  | 'filters'
  | 'background'
  | 'effects'
  | 'animation'
  | 'transitions'
  | 'text'
  | 'stickers'
  | 'audio';

// Full export resolution (1080p / 4K-ready crisp) vs proxy live preview resolution
export const EXPORT_DIMENSIONS: Record<AspectRatio, { width: number; height: number; label: string }> = {
  '9:16': { width: 1080, height: 1920, label: '9:16 Reels' },
  '16:9': { width: 1920, height: 1080, label: '16:9 YouTube' },
  '1:1': { width: 1080, height: 1080, label: '1:1 Post' },
};

export const PROXY_DIMENSIONS_60FPS: Record<AspectRatio, { width: number; height: number }> = {
  '9:16': { width: 540, height: 960 },
  '16:9': { width: 960, height: 540 },
  '1:1': { width: 540, height: 540 },
};

export const PROXY_DIMENSIONS_HD: Record<AspectRatio, { width: number; height: number }> = {
  '9:16': { width: 720, height: 1280 },
  '16:9': { width: 1280, height: 720 },
  '1:1': { width: 720, height: 720 },
};

export const ASPECT_DIMENSIONS = EXPORT_DIMENSIONS;

export const DEFAULT_FILTERS: ClipFilters = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  preset: 'none',
};

export const SPEED_CURVE_PRESETS: Record<SpeedCurvePreset, { label: string; points: number[] }> = {
  none: { label: 'Normal', points: [1, 1, 1, 1, 1] },
  montage: { label: 'Montage', points: [0.6, 2.4, 0.8, 2.6, 0.7] },
  hero: { label: 'Hero', points: [2.2, 2.0, 0.4, 2.0, 2.2] },
  bullet: { label: 'Bullet', points: [1.8, 0.45, 0.35, 0.45, 2.2] },
  jumpCut: { label: 'Jump Cut', points: [0.7, 3.2, 0.6, 3.2, 0.8] },
  flashInOut: { label: 'Flash In/Out', points: [3.2, 0.9, 0.8, 0.9, 3.2] },
};

export const OVERLAY_FONTS = [
  { label: 'Plus Jakarta', value: '"Plus Jakarta Sans", sans-serif' },
  { label: 'DM Sans', value: '"DM Sans", sans-serif' },
  { label: 'Oswald Bold', value: '"Oswald", sans-serif' },
  { label: 'Bricolage', value: '"Bricolage Grotesque", sans-serif' },
  { label: 'Playfair Serif', value: '"Playfair Display", serif' },
  { label: 'JetBrains Mono', value: '"JetBrains Mono", monospace' },
];
