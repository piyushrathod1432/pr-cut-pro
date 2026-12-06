import {
  AspectRatio,
  ClipFilters,
  ComboAnimationType,
  DEFAULT_ANIMATIONS,
  DEFAULT_CHROMA_KEY,
  DEFAULT_FILTERS,
  EditorProject,
  FilterPreset,
  InAnimationType,
  OverlayItem,
  Selection,
  StickerKind,
  TransitionType,
} from '../types/editor';
import { EFFECT_CATALOG } from './effectsRegistry';

export interface MagicEditResult {
  applied: boolean;
  summary: string;
  project: EditorProject;
  newSelection?: Selection | null;
}

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export function parseMagicEditCommand(
  rawInput: string,
  project: EditorProject,
  selection: Selection | null,
  playheadTime: number
): MagicEditResult {
  const input = rawInput.trim();
  if (!input) {
    return { applied: false, summary: 'Type a command such as "vintage filter" or "add title Hello".', project };
  }

  const lower = input.toLowerCase();
  const next: EditorProject = structuredClone(project);
  const actions: string[] = [];
  let newSelection: Selection | null | undefined = undefined;

  const findTargetVideoIndex = (): number => {
    if (selection?.track === 'video') {
      const idx = next.videoClips.findIndex((c) => c.id === selection.id);
      if (idx !== -1) return idx;
    }
    const atPlayhead = next.videoClips.findIndex(
      (c) => playheadTime >= c.startTime && playheadTime <= c.startTime + c.duration
    );
    if (atPlayhead !== -1) return atPlayhead;
    return next.videoClips.length > 0 ? 0 : -1;
  };

  const targetVidIdx = findTargetVideoIndex();

  // 1. Add Title / Text
  const titleMatch = input.match(/(?:add\s+title|add\s+text|title|text)\s*[:\-]?\s*["']?(.+?)["']?$/i);
  if (titleMatch && titleMatch[1] && !/^(animation|fade|pop|typewriter|bounce|slide)/i.test(titleMatch[1].trim())) {
    const cleanText = titleMatch[1].replace(/["']$/g, '').trim();
    if (cleanText.length > 0) {
      const newOverlay: OverlayItem = {
        id: uid('ov'),
        kind: 'text',
        startTime: Math.max(0, playheadTime),
        duration: 3.5,
        x: 0.5,
        y: 0.5,
        scale: 1,
        rotation: 0,
        opacity: 1,
        animations: { ...DEFAULT_ANIMATIONS, inType: 'popUp', inDuration: 0.6 },
        keyframes: [],
        text: cleanText,
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: 44,
        color: '#FFFFFF',
        backgroundColor: '#09090B',
        hasBackground: true,
      };
      next.overlays.push(newOverlay);
      newSelection = { track: 'overlay', id: newOverlay.id };
      actions.push(`Added title "${cleanText}"`);
    }
  }

  // 2. Add Sticker
  const stickerMap: Array<[RegExp, StickerKind, string]> = [
    [/\b(like|heart|thumbs)\b/i, 'like', 'Like'],
    [/\b(subscribe|sub|bell)\b/i, 'subscribe', 'Subscribe'],
    [/\b(fire|flame|lit)\b/i, 'fire', 'Fire'],
    [/\b(star|sparkle|rating)\b/i, 'star', 'Star'],
  ];
  if (/\b(add\s+sticker|sticker)\b/i.test(lower)) {
    let matchedSticker: [StickerKind, string] = ['fire', 'Fire'];
    for (const [re, kind, label] of stickerMap) {
      if (re.test(lower)) {
        matchedSticker = [kind, label];
        break;
      }
    }
    const stickerOverlay: OverlayItem = {
      id: uid('stk'),
      kind: 'sticker',
      startTime: Math.max(0, playheadTime),
      duration: 3.0,
      x: 0.5,
      y: 0.35,
      scale: 1.15,
      rotation: 0,
      opacity: 1,
      animations: { ...DEFAULT_ANIMATIONS, inType: 'popUp' },
      keyframes: [],
      stickerKind: matchedSticker[0],
    };
    next.overlays.push(stickerOverlay);
    newSelection = { track: 'overlay', id: stickerOverlay.id };
    actions.push(`Added ${matchedSticker[1]} sticker`);
  }

  // 3. Aspect Ratio
  const aspectMap: Array<[RegExp, AspectRatio]> = [
    [/\b(9:16|reels|tiktok|shorts|vertical|portrait)\b/i, '9:16'],
    [/\b(16:9|youtube|landscape|widescreen)\b/i, '16:9'],
    [/\b(1:1|square|instagram|post)\b/i, '1:1'],
  ];
  for (const [re, ratio] of aspectMap) {
    if (re.test(lower)) {
      next.aspectRatio = ratio;
      actions.push(`Switched aspect ratio to ${ratio}`);
      break;
    }
  }

  // 4. Video Clip Target Commands
  if (targetVidIdx !== -1) {
    const clip = next.videoClips[targetVidIdx];
    const explicitSpeed = lower.match(/(\d+(?:\.\d+)?)\s*x\b/);
    let nextSpeed: number | null = null;
    if (explicitSpeed) {
      nextSpeed = Math.min(4, Math.max(0.25, parseFloat(explicitSpeed[1])));
    } else if (/\b(slow\s*mo(?:tion)?|slower|slow\s*down)\b/i.test(lower)) {
      nextSpeed = 0.5;
    } else if (/\b(super\s*slow)\b/i.test(lower)) {
      nextSpeed = 0.25;
    } else if (/\b(fast|speed\s*up|timelapse|hyperlapse)\b/i.test(lower)) {
      nextSpeed = 2.0;
    } else if (/\b(normal\s*speed|reset\s*speed)\b/i.test(lower)) {
      nextSpeed = 1.0;
    }
    if (nextSpeed !== null) {
      const ratio = clip.speed / nextSpeed;
      clip.speed = nextSpeed;
      clip.speedCurvePreset = 'none';
      clip.speedCurvePoints = [nextSpeed, nextSpeed, nextSpeed, nextSpeed, nextSpeed];
      clip.duration = Math.max(0.5, Number((clip.duration * ratio).toFixed(2)));
      for (let i = 1; i < next.videoClips.length; i++) {
        next.videoClips[i].startTime = Number(
          (next.videoClips[i - 1].startTime + next.videoClips[i - 1].duration).toFixed(2)
        );
      }
      actions.push(`Set "${clip.name}" speed to ${nextSpeed}x`);
    }

    // Green Screen / Chroma Key toggle
    if (/\b(green\s*screen|chroma\s*key|remove\s*green)\b/i.test(lower)) {
      clip.chromaKey = { ...DEFAULT_CHROMA_KEY, enabled: true };
      actions.push(`Enabled Chroma Key on "${clip.name}"`);
    }

    // 5. Filter Presets
    const presetChecks: Array<[RegExp, FilterPreset, string]> = [
      [/\b(vintage|retro\s*film|sepia|warm\s*film)\b/i, 'vintage', 'Vintage'],
      [/\b(b&w|black\s*(?:and|&)\s*white|monochrome|grayscale|noir)\b/i, 'bw', 'B&W'],
      [/\b(cyberpunk|neon\s*grade|synthwave|vaporwave)\b/i, 'cyberpunk', 'Cyberpunk'],
      [/\b(reset\s*filter|clear\s*filter|no\s*filter)\b/i, 'none', 'None'],
    ];
    for (const [re, preset, label] of presetChecks) {
      if (re.test(lower)) {
        clip.filters.preset = preset;
        if (preset === 'none') clip.filters = { ...DEFAULT_FILTERS };
        actions.push(`Applied ${label} filter to "${clip.name}"`);
        break;
      }
    }

    if (/\b(brighter|increase\s*brightness|brighten)\b/i.test(lower)) {
      clip.filters.brightness = Math.min(150, clip.filters.brightness + 20);
      actions.push(`Boosted brightness to ${clip.filters.brightness}%`);
    } else if (/\b(darker|dim|decrease\s*brightness)\b/i.test(lower)) {
      clip.filters.brightness = Math.max(50, clip.filters.brightness - 20);
      actions.push(`Lowered brightness to ${clip.filters.brightness}%`);
    }

    // 6. Dynamic match against all 65 effects in effectsRegistry + common aliases
    if (/\b(clear\s*effect|remove\s*effect|no\s*effect)\b/i.test(lower)) {
      clip.effect = 'none';
      actions.push(`Cleared effect on "${clip.name}"`);
    } else {
      const aliasChecks: Array<[RegExp, typeof clip.effect]> = [
        [/\b(glitch)\b/i, 'glitchMatrix'],
        [/\b(vhs|retro\s*vhs)\b/i, 'vhs90s'],
        [/\b(rgb\s*split|tiktok)\b/i, 'tiktokRgbSplit'],
        [/\b(shake)\b/i, 'beatShake'],
        [/\b(blur)\b/i, 'gaussianBlur'],
        [/\b(snow)\b/i, 'fallingSnow'],
        [/\b(rain)\b/i, 'heavyRain'],
        [/\b(confetti)\b/i, 'confettiParty'],
        [/\b(thermal)\b/i, 'thermalVision'],
        [/\b(x-?ray|negative)\b/i, 'xrayNegative'],
        [/\b(sketch)\b/i, 'sketchOutline'],
        [/\b(halftone|comic)\b/i, 'comicHalftone'],
        [/\b(pixel|8-?bit)\b/i, 'pixelate8Bit'],
        [/\b(laser)\b/i, 'laserBeams'],
        [/\b(neon\s*edge|neon\s*glow)\b/i, 'neonEdgeOutline'],
        [/\b(kaleidoscope)\b/i, 'mirrorKaleidoscope'],
      ];

      let matched = EFFECT_CATALOG.find((item) => lower.includes(item.label.toLowerCase()));
      if (!matched) {
        for (const [re, effId] of aliasChecks) {
          if (re.test(lower)) {
            matched = EFFECT_CATALOG.find((item) => item.id === effId);
            if (matched) break;
          }
        }
      }
      if (matched) {
        clip.effect = matched.id;
        actions.push(`Applied ${matched.label} effect to "${clip.name}"`);
      }
    }

    // 7. Transitions
    const transitionChecks: Array<[RegExp, TransitionType, string]> = [
      [/\b(fade\s*transition|crossfade|dissolve)\b/i, 'fade', 'Fade'],
      [/\b(slide\s*transition|wipe)\b/i, 'slide', 'Slide'],
      [/\b(zoom\s*transition)\b/i, 'zoom', 'Zoom'],
      [/\b(spin\s*transition|whirl)\b/i, 'spin', 'Spin'],
    ];
    for (const [re, trans, label] of transitionChecks) {
      if (re.test(lower)) {
        const transTargetIdx = targetVidIdx === 0 && next.videoClips.length > 1 ? 1 : targetVidIdx;
        next.videoClips[transTargetIdx].transitionIn = trans;
        actions.push(`Set ${label} transition before "${next.videoClips[transTargetIdx].name}"`);
        break;
      }
    }

    // 8. Transform
    if (/\b(rotate|turn)\b/i.test(lower)) {
      clip.rotation = (((clip.rotation + 90) % 360) as 0 | 90 | 180 | 270);
      actions.push(`Rotated "${clip.name}" to ${clip.rotation}°`);
    }
    if (/\b(flip|mirror)\b/i.test(lower) && !/kaleidoscope|flip\s*horizontal/i.test(lower)) {
      clip.flipH = !clip.flipH;
      actions.push(`Flipped "${clip.name}" horizontally`);
    }
    if (/\b(mute|silent|no\s*sound)\b/i.test(lower)) {
      clip.volume = 0;
      next.audioClips.forEach((a) => {
        a.volume = 0;
      });
      actions.push('Muted project audio');
    }

    // 9. In & Combo Animations (updated for 75+ library)
    const inAnimChecks: Array<[RegExp, InAnimationType, string]> = [
      [/\b(typewriter)\b/i, 'typewriter', 'Typewriter'],
      [/\b(pop\s*up|pop)\b/i, 'popUp', 'Pop Up'],
      [/\b(slide\s*up)\b/i, 'slideUp', 'Slide Up'],
      [/\b(slide\s*down)\b/i, 'slideDown', 'Slide Down'],
      [/\b(slide\s*left)\b/i, 'slideLeft', 'Slide Left'],
      [/\b(slide\s*right)\b/i, 'slideRight', 'Slide Right'],
      [/\b(zoom\s*in)\b/i, 'zoomIn', 'Zoom In'],
      [/\b(spin\s*in)\b/i, 'spinInCW', 'Spin In CW'],
      [/\b(drop\s*down|drop\s*bounce)\b/i, 'dropDown', 'Drop Down'],
      [/\b(bounce\s*in)\b/i, 'bounceIn', 'Bounce In'],
      [/\b(whip\s*in)\b/i, 'whipInRight', 'Whip In Right'],
      [/\b(fade\s*in)\b/i, 'fadeIn', 'Fade In'],
    ];
    for (const [re, anim, label] of inAnimChecks) {
      if (re.test(lower)) {
        if (selection?.track === 'overlay') {
          const ov = next.overlays.find((o) => o.id === selection.id);
          if (ov) {
            ov.animations.inType = anim;
            actions.push(`Set ${label} In animation on overlay`);
            break;
          }
        }
        if (anim !== 'typewriter') {
          clip.animations.inType = anim;
          actions.push(`Set ${label} In animation on "${clip.name}"`);
        }
        break;
      }
    }

    const comboChecks: Array<[RegExp, ComboAnimationType, string]> = [
      [/\b(pendulum)\b/i, 'pendulum1', 'Pendulum 1'],
      [/\b(bounce\s*loop|bounce)\b/i, 'bounce1', 'Bounce 1'],
      [/\b(heartbeat)\b/i, 'heartbeatPulse', 'Heartbeat Pulse'],
      [/\b(float)\b/i, 'floatUpDown', 'Float Up/Down'],
      [/\b(jello|wobble)\b/i, 'jelloWobble', 'Jello Wobble'],
      [/\b(distort\s*left)\b/i, 'distortLeft', 'Distort Left'],
      [/\b(distort\s*right)\b/i, 'distortRight', 'Distort Right'],
      [/\b(zoom\s*breathe)\b/i, 'zoomBreathe', 'Zoom Breathe'],
      [/\b(camera\s*shake)\b/i, 'cameraShake', 'Camera Shake'],
    ];
    for (const [re, combo, label] of comboChecks) {
      if (re.test(lower)) {
        if (selection?.track === 'overlay') {
          const ov = next.overlays.find((o) => o.id === selection.id);
          if (ov) {
            ov.animations.comboType = combo;
            actions.push(`Set ${label} Combo animation on overlay`);
            break;
          }
        }
        clip.animations.comboType = combo;
        actions.push(`Set ${label} Combo animation on "${clip.name}"`);
        break;
      }
    }

    // 10. Reset all
    if (/\b(reset\s*all|clear\s*all)\b/i.test(lower)) {
      clip.filters = { ...DEFAULT_FILTERS } as ClipFilters;
      clip.chromaKey = { ...DEFAULT_CHROMA_KEY };
      clip.effect = 'none';
      clip.effectIntensity = 75;
      clip.effectSpeed = 1;
      clip.effectColor = '#22D3EE';
      clip.animations = { ...DEFAULT_ANIMATIONS };
      clip.speed = 1;
      clip.speedCurvePreset = 'none';
      clip.speedCurvePoints = [1, 1, 1, 1, 1];
      clip.keyframes = [];
      clip.rotation = 0;
      clip.flipH = false;
      clip.flipV = false;
      actions.push(`Reset all adjustments on "${clip.name}"`);
    }
  }

  if (actions.length === 0) {
    return {
      applied: false,
      summary:
        'Try "slow motion", "vintage filter", "tiktok rgb split", "green screen", or "add title Hello".',
      project,
    };
  }

  return {
    applied: true,
    summary: actions.join(' · '),
    project: next,
    newSelection,
  };
}
