import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Diamond,
  Film,
  FlipHorizontal,
  Frame,
  Layers,
  Mic,
  MicOff,
  Music,
  Palette,
  Pipette,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Rewind,
  RotateCw,
  Scan,
  Search,
  Sliders,
  Snowflake,
  Sparkles,
  Square,
  Sticker,
  Subtitles,
  Trash2,
  Type,
  Upload,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import {
  COMBO_ANIMATION_OPTIONS,
  IN_ANIMATION_OPTIONS,
  OUT_ANIMATION_OPTIONS,
  TEXT_ANIMATION_PRESETS,
} from '../engine/animationsEngine';
import { CANVAS_BG_GRADIENTS } from '../engine/canvasCompositor';
import { EFFECT_CATALOG, EFFECT_CATEGORIES } from '../engine/effectsRegistry';
import {
  SFX_CATALOG,
  SfxCatalogItem,
  TRENDING_BEATS,
  TrendingBeatGenre,
  TrendingBeatItem,
} from '../engine/proceduralAudio';
import {
  AudioClip,
  BlendMode,
  CanvasBackgroundConfig,
  CanvasBackgroundMode,
  CaptionStyle,
  DEFAULT_CANVAS_BACKGROUND,
  DEFAULT_CHROMA_KEY,
  DEFAULT_FILTERS,
  DEFAULT_MASK,
  EditorProject,
  EffectCategory,
  FilterPreset,
  HslChannelAdjustment,
  HslChannelId,
  InspectorTab,
  Keyframe,
  LayerAnimations,
  MaskConfig,
  MaskShape,
  OVERLAY_FONTS,
  OverlayItem,
  PipOverlayClip,
  ProceduralBeatId,
  ProceduralScene,
  Selection,
  SfxId,
  SPEED_CURVE_PRESETS,
  SpeedCurvePreset,
  StickerKind,
  TransitionType,
  VideoClip,
} from '../types/editor';

interface InspectorPanelProps {
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  project: EditorProject;
  selection: Selection | null;
  playheadTime: number;
  mobileSheetOpen: boolean;
  onCloseMobileSheet: () => void;
  onSelect: (sel: Selection) => void;
  onSeek: (time: number) => void;
  onUpdateVideoClip: (id: string, patch: Partial<VideoClip>, reflow?: boolean) => void;
  onUpdatePipClip: (id: string, patch: Partial<PipOverlayClip>, recordHistory?: boolean) => void;
  onUpdateOverlay: (id: string, patch: Partial<OverlayItem>, recordHistory?: boolean) => void;
  onUpdateAudioClip: (id: string, patch: Partial<AudioClip>) => void;
  onToggleKeyframe: (target: 'video' | 'pip' | 'overlay', id: string) => void;
  onUpdateKeyframe: (
    target: 'video' | 'pip' | 'overlay',
    itemId: string,
    kfId: string,
    patch: Partial<Keyframe>
  ) => void;
  onImportPipFiles: (files: FileList) => void;
  onAddProceduralPip: (scene: ProceduralScene, chromaGreen?: boolean) => void;
  onReplaceClipMedia: (target: 'video' | 'pip', id: string, file: File) => void;
  onFreezeFrame: (videoId: string) => Promise<void> | void;
  onExtractAudio: (videoId: string) => void;
  onUpdateBackground: (patch: Partial<CanvasBackgroundConfig>) => void;
  onAddVoiceoverAudio: (blob: Blob, durationSec: number) => void;
  onDetectBeats: (audioId: string) => Promise<void> | void;
  onAddBeatTrack: (beat: TrendingBeatItem) => void;
  onPreviewBeat: (beatId: ProceduralBeatId) => void;
  onAddText: () => void;
  onAddSticker: (kind: StickerKind) => void;
  onAddSfx: (sfx: SfxCatalogItem) => void;
  onPreviewSfx: (sfxId: SfxId) => void;
  onGenerateCaptions: (transcript: string, language: 'en-US' | 'hi-IN' | 'hinglish', style: CaptionStyle) => void;
  onDeleteSelected: () => void;
  onTriggerAnimationPreview: (
    layerStart: number,
    layerDuration: number,
    mode: 'in' | 'out' | 'combo' | 'text',
    animDuration: number
  ) => void;
}

const TABS: { id: InspectorTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'clip', label: 'Clip', icon: Film },
  { id: 'pip', label: 'Overlay', icon: Layers },
  { id: 'mask', label: 'Mask', icon: Scan },
  { id: 'filters', label: 'Filters', icon: Sliders },
  { id: 'background', label: 'Bg', icon: Frame },
  { id: 'effects', label: 'Effects', icon: Sparkles },
  { id: 'animation', label: 'Anim', icon: Clapperboard },
  { id: 'transitions', label: 'Trans', icon: ArrowLeftRight },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'stickers', label: 'Stickers', icon: Sticker },
  { id: 'audio', label: 'Audio', icon: Music },
];

const HSL_CHANNELS: { id: HslChannelId; label: string; color: string }[] = [
  { id: 'red', label: 'Red', color: '#EF4444' },
  { id: 'orange', label: 'Skin', color: '#F97316' },
  { id: 'yellow', label: 'Yellow', color: '#EAB308' },
  { id: 'green', label: 'Green', color: '#22C55E' },
  { id: 'blue', label: 'Blue', color: '#3B82F6' },
  { id: 'purple', label: 'Purple', color: '#A855F7' },
];

const SOLID_BG_SWATCHES = ['#0A0A0A', '#1E1B4B', '#450A0A', '#064E3B', '#D97706', '#F8FAFC'];

const FILTER_PRESETS: { id: FilterPreset; label: string }[] = [
  { id: 'none', label: 'Original' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'bw', label: 'B&W' },
  { id: 'cyberpunk', label: 'Cyberpunk' },
];

const BEAUTY_FILTER_PRESETS: { id: FilterPreset; label: string }[] = [
  { id: 'skinSoften', label: 'Skin Soften' },
  { id: 'neonRimGlow', label: 'Neon Rim Glow' },
  { id: 'dreamyHighlight', label: 'Dreamy Highlight' },
];

const MASK_SHAPES: { id: MaskShape; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'splitH', label: 'Split H' },
  { id: 'splitV', label: 'Split V' },
  { id: 'circle', label: 'Circle' },
  { id: 'rect', label: 'Rectangle' },
  { id: 'heart', label: 'Heart' },
  { id: 'star', label: 'Star' },
];

const BLEND_MODES: { id: BlendMode; label: string }[] = [
  { id: 'source-over', label: 'Normal' },
  { id: 'screen', label: 'Screen' },
  { id: 'multiply', label: 'Multiply' },
  { id: 'overlay', label: 'Overlay' },
];

const TRANSITIONS: { id: TransitionType; label: string }[] = [
  { id: 'none', label: 'None (Cut)' },
  { id: 'fade', label: 'Fade' },
  { id: 'slide', label: 'Slide' },
  { id: 'zoom', label: 'Zoom' },
  { id: 'spin', label: 'Spin' },
];

const EFFECT_COLORS = ['#22D3EE', '#F43F5E', '#A855F7', '#FBBF24', '#10B981', '#FFFFFF'];
const TEXT_COLORS = ['#FFFFFF', '#22D3EE', '#F43F5E', '#FBBF24', '#A855F7', '#10B981', '#09090B'];
const BG_COLORS = ['#0F172A', '#09090B', '#22D3EE', '#E11D48', '#7C3AED', '#F59E0B'];
const CHROMA_SWATCHES = ['#00FF00', '#0047FF', '#00E5FF'];

interface SpeedCurveGraphProps {
  points: number[];
  onChange: (nextPoints: number[]) => void;
}

const SpeedCurveGraph: React.FC<SpeedCurveGraphProps> = ({ points, onChange }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);

  const W = 260;
  const H = 112;
  const PAD_X = 16;
  const PAD_Y = 14;
  const innerW = W - PAD_X * 2;
  const innerH = H - PAD_Y * 2;

  const speedToY = (sp: number) => {
    const norm = Math.max(0, Math.min(1, (sp - 0.25) / (4.0 - 0.25)));
    return PAD_Y + (1 - norm) * innerH;
  };

  const yToSpeed = (y: number) => {
    const norm = Math.max(0, Math.min(1, 1 - (y - PAD_Y) / innerH));
    return Number((0.25 + norm * (4.0 - 0.25)).toFixed(2));
  };

  const coords = points.slice(0, 5).map((sp, i) => ({
    x: PAD_X + (i / 4) * innerW,
    y: speedToY(sp),
    sp,
  }));

  const pathD = coords.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
  const baselineY = speedToY(1.0);

  const updatePointFromClientY = (idx: number, clientY: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const localY = ((clientY - rect.top) / Math.max(1, rect.height)) * H;
    const nextSp = yToSpeed(localY);
    const next = [...points];
    next[idx] = nextSp;
    onChange(next);
  };

  return (
    <div className="rounded-lg bg-[#0B0B0E] border border-white/[0.08] p-2">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-28 touch-none select-none"
        onPointerMove={(e) => {
          if (draggingIdx !== null) {
            updatePointFromClientY(draggingIdx, e.clientY);
          }
        }}
        onPointerUp={() => setDraggingIdx(null)}
        onPointerLeave={() => setDraggingIdx(null)}
      >
        <line
          x1={PAD_X}
          y1={baselineY}
          x2={W - PAD_X}
          y2={baselineY}
          stroke="rgba(255,255,255,0.16)"
          strokeDasharray="4 4"
        />
        <text x={4} y={baselineY + 3} fill="#71717A" fontSize="8">
          1x
        </text>
        <text x={4} y={PAD_Y + 3} fill="#71717A" fontSize="8">
          4x
        </text>
        <path d={pathD} fill="none" stroke="#22D3EE" strokeWidth="2.5" strokeLinejoin="round" />
        {coords.map((pt, idx) => (
          <g key={idx}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={draggingIdx === idx ? 7 : 5.5}
              fill="#22D3EE"
              stroke="#09090B"
              strokeWidth="2"
              className="cursor-ns-resize"
              onPointerDown={(e) => {
                e.stopPropagation();
                (e.currentTarget as SVGCircleElement).setPointerCapture(e.pointerId);
                setDraggingIdx(idx);
              }}
            />
          </g>
        ))}
      </svg>
      <div className="flex justify-between text-[10px] font-mono-tabular text-zinc-400 px-1">
        {points.slice(0, 5).map((sp, i) => (
          <span key={i}>{sp.toFixed(1)}x</span>
        ))}
      </div>
    </div>
  );
};

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  activeTab,
  onTabChange,
  project,
  selection,
  playheadTime,
  mobileSheetOpen,
  onCloseMobileSheet,
  onSelect,
  onSeek,
  onUpdateVideoClip,
  onUpdatePipClip,
  onUpdateOverlay,
  onUpdateAudioClip,
  onToggleKeyframe,
  onUpdateKeyframe,
  onImportPipFiles,
  onAddProceduralPip,
  onReplaceClipMedia,
  onFreezeFrame,
  onExtractAudio,
  onUpdateBackground,
  onAddVoiceoverAudio,
  onDetectBeats,
  onAddBeatTrack,
  onPreviewBeat,
  onAddText,
  onAddSticker,
  onAddSfx,
  onPreviewSfx,
  onGenerateCaptions,
  onDeleteSelected,
  onTriggerAnimationPreview,
}) => {
  const [effectCategory, setEffectCategory] = useState<EffectCategory>('all');
  const [effectSearch, setEffectSearch] = useState('');
  const [hslChannel, setHslChannel] = useState<HslChannelId>('orange');
  const [animMode, setAnimMode] = useState<'in' | 'out' | 'combo' | 'text'>('in');
  const [animSearch, setAnimSearch] = useState('');
  const [animTargetPref, setAnimTargetPref] = useState<'auto' | 'video' | 'pip' | 'overlay'>('auto');
  const [maskTargetPref, setMaskTargetPref] = useState<'auto' | 'video' | 'pip'>('auto');
  const [speedMode, setSpeedMode] = useState<'normal' | 'curve'>('normal');
  const [audioLibraryTab, setAudioLibraryTab] = useState<'beats' | 'sfx'>('beats');
  const [beatGenre, setBeatGenre] = useState<'All' | TrendingBeatGenre>('All');
  const [sfxCategory, setSfxCategory] = useState<'All' | SfxCatalogItem['category']>('All');
  const [freezingClipId, setFreezingClipId] = useState<string | null>(null);

  // Text-to-Speech state
  const [ttsVoice, setTtsVoice] = useState<'en-F' | 'en-M' | 'hi-F' | 'hi-M'>('en-F');
  const [ttsSpeed, setTtsSpeed] = useState<number>(1.0);
  const [isSpeakingTts, setIsSpeakingTts] = useState(false);
  const isSpeakingTtsRef = useRef(false);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);

  // Auto-captions state
  const [captionsOpen, setCaptionsOpen] = useState(false);
  const [captionLang, setCaptionLang] = useState<'en-US' | 'hi-IN' | 'hinglish'>('en-US');
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>('popupHighlight');
  const [captionTranscript, setCaptionTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  // Voiceover recorder + Beat Sync state
  const [isRecordingVo, setIsRecordingVo] = useState(false);
  const [voSeconds, setVoSeconds] = useState(0);
  const [voNotice, setVoNotice] = useState<string | null>(null);
  const [detectingBeatsId, setDetectingBeatsId] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const voStreamRef = useRef<MediaStream | null>(null);
  const voTimerRef = useRef<number | null>(null);
  const voStartMsRef = useRef<number>(0);

  const pipFileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceVideoInputRef = useRef<HTMLInputElement | null>(null);
  const replacePipInputRef = useRef<HTMLInputElement | null>(null);

  // rAF batching helper for high-frequency range inputs
  const pendingRafRef = useRef<number | null>(null);
  const runRaf = useCallback((fn: () => void) => {
    if (pendingRafRef.current !== null) {
      cancelAnimationFrame(pendingRafRef.current);
    }
    pendingRafRef.current = requestAnimationFrame(() => {
      pendingRafRef.current = null;
      fn();
    });
  }, []);

  useEffect(() => {
    return () => {
      if (pendingRafRef.current !== null) cancelAnimationFrame(pendingRafRef.current);
      if (voTimerRef.current !== null) window.clearInterval(voTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (voStreamRef.current) {
        voStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (
        isSpeakingTtsRef.current &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window
      ) {
        try {
          if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            window.speechSynthesis.cancel();
          }
        } catch {
          // Ignore synthesis cleanup errors
        }
      }
    };
  }, []);

  const speakTextOverlay = (rawText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setTtsNotice('Text-to-Speech is not supported in this browser.');
      return;
    }
    try {
      if (isSpeakingTts) {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
        isSpeakingTtsRef.current = false;
        setIsSpeakingTts(false);
        return;
      }
      const cleanText = rawText.trim();
      if (!cleanText) {
        setTtsNotice('Enter text content above to speak.');
        return;
      }

      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      const utterance = new SpeechSynthesisUtterance(cleanText);
      const isHindi = ttsVoice.startsWith('hi');
      const isFemale = ttsVoice.endsWith('F');
      utterance.lang = isHindi ? 'hi-IN' : 'en-US';
      utterance.rate = ttsSpeed;
      utterance.pitch = isFemale ? 1.12 : 0.86;

      const voices = window.speechSynthesis.getVoices();
      const langPrefix = isHindi ? 'hi' : 'en';
      const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
      const femaleRe = /(female|woman|heera|kalpana|swara|lekha|veena|samantha|zira|victoria|karen|aria|jenny)/i;
      const maleRe = /(male|man|ravi|prabhat|madhur|david|mark|alex|daniel|guy|hemant)/i;
      const matchedVoice =
        langVoices.find((v) => (isFemale ? femaleRe.test(v.name) : maleRe.test(v.name))) ||
        langVoices[0] ||
        null;
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        isSpeakingTtsRef.current = true;
        setIsSpeakingTts(true);
        setTtsNotice(null);
      };
      utterance.onend = () => {
        isSpeakingTtsRef.current = false;
        setIsSpeakingTts(false);
      };
      utterance.onerror = () => {
        isSpeakingTtsRef.current = false;
        setIsSpeakingTts(false);
        setTtsNotice('Could not synthesize voice output.');
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      isSpeakingTtsRef.current = false;
      setIsSpeakingTts(false);
      setTtsNotice('Could not synthesize voice output.');
    }
  };

  const sortedVideos = [...project.videoClips].sort((a, b) => a.startTime - b.startTime);
  const pipClips = project.pipClips || [];

  const activeVideo: VideoClip | undefined =
    (selection?.track === 'video' ? sortedVideos.find((c) => c.id === selection.id) : undefined) ||
    sortedVideos.find((c) => playheadTime >= c.startTime && playheadTime <= c.startTime + c.duration) ||
    sortedVideos[0];

  const activePip: PipOverlayClip | undefined =
    (selection?.track === 'pip' ? pipClips.find((p) => p.id === selection.id) : undefined) ||
    pipClips.find((p) => playheadTime >= p.startTime && playheadTime <= p.startTime + p.duration) ||
    pipClips[0];

  const activeOverlay: OverlayItem | undefined =
    selection?.track === 'overlay'
      ? project.overlays.find((o) => o.id === selection.id)
      : project.overlays.find((o) => playheadTime >= o.startTime && playheadTime <= o.startTime + o.duration) ||
        project.overlays[0];

  const activeAudio: AudioClip | undefined =
    (selection?.track === 'audio' ? project.audioClips.find((a) => a.id === selection.id) : undefined) ||
    project.audioClips[0];

  const resolvedAnimTarget: 'video' | 'pip' | 'overlay' =
    animTargetPref === 'overlay' && activeOverlay
      ? 'overlay'
      : animTargetPref === 'pip' && activePip
      ? 'pip'
      : animTargetPref === 'video' && activeVideo
      ? 'video'
      : selection?.track === 'overlay' && activeOverlay
      ? 'overlay'
      : selection?.track === 'pip' && activePip
      ? 'pip'
      : activeVideo
      ? 'video'
      : activePip
      ? 'pip'
      : 'overlay';

  const resolvedMaskTarget: 'video' | 'pip' =
    maskTargetPref === 'pip' && activePip
      ? 'pip'
      : maskTargetPref === 'video' && activeVideo
      ? 'video'
      : selection?.track === 'pip' && activePip
      ? 'pip'
      : activeVideo
      ? 'video'
      : 'pip';

  const toggleVoiceoverRecording = async () => {
    if (isRecordingVo && mediaRecorderRef.current) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
      if (voTimerRef.current !== null) {
        window.clearInterval(voTimerRef.current);
        voTimerRef.current = null;
      }
      setIsRecordingVo(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoNotice('Microphone recording is unavailable in this browser.');
      return;
    }

    try {
      setVoNotice(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voStreamRef.current = stream;

      const mimeType =
        ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) =>
          MediaRecorder.isTypeSupported(m)
        ) || '';
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: BlobPart[] = [];

      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        voStreamRef.current = null;
        if (voTimerRef.current !== null) {
          window.clearInterval(voTimerRef.current);
          voTimerRef.current = null;
        }
        setIsRecordingVo(false);
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: mimeType || 'audio/webm' });
          const dur = Math.max(0.5, Number(((performance.now() - voStartMsRef.current) / 1000).toFixed(2)));
          onAddVoiceoverAudio(blob, dur);
          setVoNotice(`Voiceover saved (${dur.toFixed(1)}s) to Audio track.`);
        }
      };

      voStartMsRef.current = performance.now();
      setVoSeconds(0);
      rec.start(150);
      mediaRecorderRef.current = rec;
      setIsRecordingVo(true);

      voTimerRef.current = window.setInterval(() => {
        setVoSeconds(Math.floor((performance.now() - voStartMsRef.current) / 1000));
      }, 250);
    } catch {
      setIsRecordingVo(false);
      setVoNotice('Microphone access denied. Please allow mic permission in browser settings to record voiceovers.');
    }
  };

  const startVoiceCaptions = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };

    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) {
      setSpeechNotice('Live microphone speech recognition is unavailable in this browser. Enter transcript text below to generate timed captions.');
      return;
    }

    try {
      const rec = new Rec();
      rec.lang = captionLang === 'en-US' ? 'en-US' : 'hi-IN';
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        const lastIdx = ev.results.length - 1;
        if (lastIdx >= 0) {
          const phrase = ev.results[lastIdx][0]?.transcript?.trim();
          if (phrase) {
            setCaptionTranscript((prev) => (prev ? `${prev} ${phrase}` : phrase));
            onGenerateCaptions(phrase, captionLang, captionStyle);
          }
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        setSpeechNotice('Microphone permission blocked or unavailable. Use the transcript box below.');
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
      setSpeechNotice(`Listening (${captionLang === 'en-US' ? 'English' : captionLang === 'hi-IN' ? 'Hindi' : 'Hinglish'})...`);
    } catch {
      setSpeechNotice('Could not start Speech Recognition. Use the transcript generator below.');
      setIsListening(false);
    }
  };

  const renderKeyframeControls = (
    target: 'video' | 'pip' | 'overlay',
    itemId: string,
    startTime: number,
    duration: number,
    keyframes: Keyframe[] = []
  ) => {
    const localTime = Number(Math.max(0, Math.min(duration, playheadTime - startTime)).toFixed(2));
    const sorted = [...keyframes].sort((a, b) => a.time - b.time);
    const activeKf = sorted.find((k) => Math.abs(k.time - localTime) <= 0.15);
    const editingKf = activeKf || sorted[0];
    const prevKf = [...sorted].reverse().find((k) => k.time < localTime - 0.15);
    const nextKf = sorted.find((k) => k.time > localTime + 0.15);

    return (
      <div className="space-y-2 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Diamond className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-xs font-semibold text-white">Keyframes</span>
            <span className="text-[10px] font-mono-tabular text-zinc-400">({sorted.length})</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!prevKf}
              onClick={() => prevKf && onSeek(startTime + prevKf.time)}
              title="Previous Keyframe"
              className="p-1 rounded bg-[#1E1E24] text-zinc-300 disabled:opacity-30 hover:text-white"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleKeyframe(target, itemId)}
              className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                activeKf
                  ? 'bg-cyan-400 text-zinc-950'
                  : 'bg-[#1E1E24] hover:bg-[#272730] text-cyan-300 border border-cyan-400/30'
              }`}
            >
              <Diamond className="w-3 h-3" />
              <span>{activeKf ? 'Remove' : 'Add'}</span>
            </button>
            <button
              type="button"
              disabled={!nextKf}
              onClick={() => nextKf && onSeek(startTime + nextKf.time)}
              title="Next Keyframe"
              className="p-1 rounded bg-[#1E1E24] text-zinc-300 disabled:opacity-30 hover:text-white"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {editingKf ? (
          <div className="space-y-2 pt-1 border-t border-white/[0.05]">
            <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono-tabular">
              <span>Editing ◆ @ {editingKf.time.toFixed(2)}s</span>
              <span>Playhead {localTime.toFixed(2)}s</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-0.5">
                <div className="flex justify-between text-[10px] text-zinc-300">
                  <span>Pos X</span>
                  <span className="font-mono-tabular text-cyan-300">{Math.round(editingKf.x * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={editingKf.x}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateKeyframe(target, itemId, editingKf.id, { x: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between text-[10px] text-zinc-300">
                  <span>Pos Y</span>
                  <span className="font-mono-tabular text-cyan-300">{Math.round(editingKf.y * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={editingKf.y}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateKeyframe(target, itemId, editingKf.id, { y: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between text-[10px] text-zinc-300">
                  <span>Scale</span>
                  <span className="font-mono-tabular text-cyan-300">{editingKf.scale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={3}
                  step={0.05}
                  value={editingKf.scale}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateKeyframe(target, itemId, editingKf.id, { scale: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between text-[10px] text-zinc-300">
                  <span>Opacity</span>
                  <span className="font-mono-tabular text-cyan-300">{Math.round(editingKf.opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={editingKf.opacity}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateKeyframe(target, itemId, editingKf.id, { opacity: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>
            </div>
            <div className="space-y-0.5">
              <div className="flex justify-between text-[10px] text-zinc-300">
                <span>Rotation</span>
                <span className="font-mono-tabular text-cyan-300">{Math.round(editingKf.rotation)}°</span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={2}
                value={editingKf.rotation}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  runRaf(() => onUpdateKeyframe(target, itemId, editingKf.id, { rotation: v }));
                }}
                className="studio-range w-full"
              />
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-zinc-400">
            Scrub the timeline and click Add ◆ to animate Position, Scale, Rotation, and Opacity.
          </p>
        )}
      </div>
    );
  };

  const renderPanelContent = () => {
    if (activeTab === 'clip') {
      if (!activeVideo) {
        return <p className="text-xs text-zinc-400">Import a video or image clip to edit its properties.</p>;
      }
      const chroma = activeVideo.chromaKey || DEFAULT_CHROMA_KEY;

      return (
        <div className="space-y-3.5">
          <input
            ref={replaceVideoInputRef}
            type="file"
            accept="video/*,image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onReplaceClipMedia('video', activeVideo.id, file);
                e.target.value = '';
              }
            }}
          />
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-white truncate max-w-[170px]">{activeVideo.name}</h3>
              <p className="text-[11px] text-zinc-400 font-mono-tabular">
                {activeVideo.duration.toFixed(2)}s · {activeVideo.sourceType}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => replaceVideoInputRef.current?.click()}
                title="Replace clip or template slot with local video/image"
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#1E1E24] hover:bg-cyan-400/20 border border-white/[0.08] text-[11px] font-medium text-cyan-300 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Replace Media</span>
              </button>
              <button
                type="button"
                onClick={onDeleteSelected}
                className="p-2 rounded-lg text-zinc-400 hover:text-rose-300 hover:bg-rose-500/15 transition-colors"
                title="Delete clip"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Clip Actions: Freeze Frame (3s), Reverse & Extract Audio */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              disabled={freezingClipId === activeVideo.id}
              onClick={() => {
                setFreezingClipId(activeVideo.id);
                Promise.resolve(onFreezeFrame(activeVideo.id)).finally(() => setFreezingClipId(null));
              }}
              title="Extract current frame at playhead as a 3-second still clip"
              className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg bg-[#1E1E24] hover:bg-cyan-400/20 border border-white/[0.08] text-[11px] font-semibold text-cyan-300 transition-colors disabled:opacity-50"
            >
              <Snowflake className="w-3.5 h-3.5 shrink-0" />
              <span>{freezingClipId === activeVideo.id ? 'Freezing' : 'Freeze'}</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateVideoClip(activeVideo.id, { reversed: !activeVideo.reversed })}
              title="Play this clip backward on preview & export"
              className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                activeVideo.reversed
                  ? 'bg-amber-400 text-zinc-950 border-amber-300'
                  : 'bg-[#1E1E24] hover:bg-[#272730] border-white/[0.08] text-zinc-200'
              }`}
            >
              <Rewind className="w-3.5 h-3.5 shrink-0" />
              <span>{activeVideo.reversed ? 'Rev: On' : 'Reverse'}</span>
            </button>
            <button
              type="button"
              disabled={activeVideo.sourceType === 'image'}
              onClick={() => onExtractAudio(activeVideo.id)}
              title={
                activeVideo.sourceType === 'image'
                  ? 'Still images have no audio track'
                  : 'Separate audio from video clip onto Audio track'
              }
              className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg bg-[#1E1E24] hover:bg-emerald-500/20 border border-white/[0.08] text-[11px] font-semibold text-emerald-300 transition-colors disabled:opacity-40"
            >
              <Music className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Extract</span>
            </button>
          </div>

          {/* Keyframe (◆) System */}
          {renderKeyframeControls(
            'video',
            activeVideo.id,
            activeVideo.startTime,
            activeVideo.duration,
            activeVideo.keyframes
          )}

          {/* Speed: Normal vs Velocity Curve */}
          <div className="space-y-2 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-xs font-semibold text-white">Speed</span>
              </div>
              <div className="flex items-center gap-1 rounded bg-[#1A1A20] p-0.5 border border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setSpeedMode('normal')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                    speedMode === 'normal' ? 'bg-cyan-400 text-zinc-950 font-semibold' : 'text-zinc-300'
                  }`}
                >
                  Normal
                </button>
                <button
                  type="button"
                  onClick={() => setSpeedMode('curve')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                    speedMode === 'curve' ? 'bg-cyan-400 text-zinc-950 font-semibold' : 'text-zinc-300'
                  }`}
                >
                  Curve
                </button>
              </div>
            </div>

            {speedMode === 'normal' ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Rate</span>
                  <span className="font-mono-tabular text-cyan-300">{activeVideo.speed.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={4}
                  step={0.05}
                  value={activeVideo.speed}
                  onChange={(e) => {
                    const nextSpeed = Number(e.target.value);
                    const ratio = activeVideo.speed / nextSpeed;
                    const nextDur = Math.max(0.5, Number((activeVideo.duration * ratio).toFixed(2)));
                    runRaf(() =>
                      onUpdateVideoClip(
                        activeVideo.id,
                        {
                          speed: nextSpeed,
                          speedCurvePreset: 'none',
                          speedCurvePoints: [nextSpeed, nextSpeed, nextSpeed, nextSpeed, nextSpeed],
                          duration: nextDur,
                        },
                        true
                      )
                    );
                  }}
                  className="studio-range w-full"
                />
                <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                  {[0.5, 1, 2, 4].map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => {
                        const ratio = activeVideo.speed / sp;
                        const nextDur = Math.max(0.5, Number((activeVideo.duration * ratio).toFixed(2)));
                        onUpdateVideoClip(
                          activeVideo.id,
                          {
                            speed: sp,
                            speedCurvePreset: 'none',
                            speedCurvePoints: [sp, sp, sp, sp, sp],
                            duration: nextDur,
                          },
                          true
                        );
                      }}
                      className={`py-1 rounded text-[11px] font-mono-tabular transition-colors ${
                        Math.abs(activeVideo.speed - sp) < 0.01 && activeVideo.speedCurvePreset === 'none'
                          ? 'bg-cyan-400 text-zinc-950 font-semibold'
                          : 'bg-[#1E1E24] text-zinc-300 hover:bg-[#272730]'
                      }`}
                    >
                      {sp}x
                    </button>
                  ))}
                </div>

                {/* Smooth Slow-Motion Frame Blending */}
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.05]">
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-zinc-200 block">Smooth Slow-Mo</span>
                    <span className="text-[10px] text-zinc-400 block truncate">
                      Frame cross-dissolve blending (&lt; 1.0x)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextEnabled = !activeVideo.smoothSlowMo;
                      if (nextEnabled && activeVideo.speed >= 1.0) {
                        const sp = 0.5;
                        const ratio = activeVideo.speed / sp;
                        const nextDur = Math.max(0.5, Number((activeVideo.duration * ratio).toFixed(2)));
                        onUpdateVideoClip(
                          activeVideo.id,
                          {
                            smoothSlowMo: true,
                            speed: sp,
                            speedCurvePreset: 'none',
                            speedCurvePoints: [sp, sp, sp, sp, sp],
                            duration: nextDur,
                          },
                          true
                        );
                      } else {
                        onUpdateVideoClip(activeVideo.id, { smoothSlowMo: nextEnabled });
                      }
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold shrink-0 transition-colors ${
                      activeVideo.smoothSlowMo
                        ? 'bg-cyan-400 text-zinc-950'
                        : 'bg-[#1E1E24] text-zinc-300 hover:bg-[#272730]'
                    }`}
                  >
                    {activeVideo.smoothSlowMo ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-1">
                  {(Object.keys(SPEED_CURVE_PRESETS) as SpeedCurvePreset[]).map((presetKey) => {
                    const preset = SPEED_CURVE_PRESETS[presetKey];
                    const active = activeVideo.speedCurvePreset === presetKey;
                    return (
                      <button
                        key={presetKey}
                        type="button"
                        onClick={() =>
                          onUpdateVideoClip(activeVideo.id, {
                            speedCurvePreset: presetKey,
                            speedCurvePoints: [...preset.points],
                          })
                        }
                        className={`py-1 px-1.5 rounded text-[10px] font-medium truncate transition-colors ${
                          active
                            ? 'bg-cyan-400 text-zinc-950 font-semibold'
                            : 'bg-[#1E1E24] text-zinc-300 hover:bg-[#272730]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <SpeedCurveGraph
                  points={activeVideo.speedCurvePoints || [1, 1, 1, 1, 1]}
                  onChange={(pts) =>
                    runRaf(() =>
                      onUpdateVideoClip(activeVideo.id, {
                        speedCurvePreset: activeVideo.speedCurvePreset === 'none' ? 'montage' : activeVideo.speedCurvePreset,
                        speedCurvePoints: pts,
                      })
                    )
                  }
                />
              </div>
            )}
          </div>

          {/* Chroma Key (Green Screen Removal) */}
          <div className="space-y-2 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Pipette className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs font-semibold text-white">Chroma Key</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateVideoClip(activeVideo.id, {
                    chromaKey: { ...chroma, enabled: !chroma.enabled },
                  })
                }
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                  chroma.enabled ? 'bg-emerald-400 text-zinc-950' : 'bg-[#1E1E24] text-zinc-300'
                }`}
              >
                {chroma.enabled ? 'Enabled' : 'Off'}
              </button>
            </div>

            {chroma.enabled && (
              <div className="space-y-2 pt-1 border-t border-white/[0.05]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-zinc-300">Key Color</span>
                  <div className="flex items-center gap-1.5">
                    {CHROMA_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          onUpdateVideoClip(activeVideo.id, { chromaKey: { ...chroma, color: hex } })
                        }
                        style={{ backgroundColor: hex }}
                        className={`w-4 h-4 rounded-full border ${
                          chroma.color.toUpperCase() === hex ? 'border-white scale-125' : 'border-white/30'
                        }`}
                        aria-label={`Select chroma color ${hex}`}
                      />
                    ))}
                    <input
                      type="color"
                      value={chroma.color}
                      onChange={(e) =>
                        onUpdateVideoClip(activeVideo.id, {
                          chromaKey: { ...chroma, color: e.target.value },
                        })
                      }
                      aria-label="Custom chroma key color"
                      className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer p-0"
                    />
                  </div>
                </div>

                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-300">Tolerance</span>
                    <span className="font-mono-tabular text-cyan-300">{chroma.tolerance}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={chroma.tolerance}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      runRaf(() =>
                        onUpdateVideoClip(activeVideo.id, {
                          chromaKey: { ...chroma, tolerance: val },
                        })
                      );
                    }}
                    className="studio-range w-full"
                  />
                </div>

                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-300">Edge Feather</span>
                    <span className="font-mono-tabular text-cyan-300">{chroma.feather}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    value={chroma.feather}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      runRaf(() =>
                        onUpdateVideoClip(activeVideo.id, {
                          chromaKey: { ...chroma, feather: val },
                        })
                      );
                    }}
                    className="studio-range w-full"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-medium">Clip Volume</span>
              <span className="font-mono-tabular text-cyan-300">{Math.round(activeVideo.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={activeVideo.volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                runRaf(() => onUpdateVideoClip(activeVideo.id, { volume: v }));
              }}
              className="studio-range w-full"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs text-zinc-300 font-medium block">Transform</span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateVideoClip(activeVideo.id, {
                    rotation: (((activeVideo.rotation + 90) % 360) as 0 | 90 | 180 | 270),
                  })
                }
                className="flex flex-col items-center gap-1 rounded-lg bg-[#1E1E24] hover:bg-[#272730] border border-white/[0.06] py-2 text-[11px] text-zinc-200"
              >
                <RotateCw className="w-4 h-4 text-cyan-400" />
                <span>Rotate {activeVideo.rotation}°</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateVideoClip(activeVideo.id, { flipH: !activeVideo.flipH })}
                className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-[11px] transition-colors ${
                  activeVideo.flipH
                    ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200'
                    : 'bg-[#1E1E24] border-white/[0.06] text-zinc-200 hover:bg-[#272730]'
                }`}
              >
                <FlipHorizontal className="w-4 h-4" />
                <span>Flip H</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateVideoClip(activeVideo.id, { flipV: !activeVideo.flipV })}
                className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-[11px] transition-colors ${
                  activeVideo.flipV
                    ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200'
                    : 'bg-[#1E1E24] border-white/[0.06] text-zinc-200 hover:bg-[#272730]'
                }`}
              >
                <ArrowUpDown className="w-4 h-4" />
                <span>Flip V</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'pip') {
      const pipChroma = activePip?.chromaKey || DEFAULT_CHROMA_KEY;
      return (
        <div className="space-y-3.5">
          <input
            ref={pipFileInputRef}
            type="file"
            multiple
            accept="video/*,image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onImportPipFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <input
            ref={replacePipInputRef}
            type="file"
            accept="video/*,image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && activePip) {
                onReplaceClipMedia('pip', activePip.id, file);
                e.target.value = '';
              }
            }}
          />

          <button
            type="button"
            onClick={() => pipFileInputRef.current?.click()}
            className="w-full py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>+ Import Video / Image Overlay (PIP)</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onAddProceduralPip('kinetic', false)}
              className="py-1.5 px-2 rounded-lg bg-[#1E1E24] hover:bg-[#272730] border border-white/[0.06] text-[11px] font-medium text-zinc-200 transition-colors"
            >
              + Neon PIP Demo
            </button>
            <button
              type="button"
              onClick={() => onAddProceduralPip('skyline', true)}
              className="py-1.5 px-2 rounded-lg bg-[#1E1E24] hover:bg-[#272730] border border-white/[0.06] text-[11px] font-medium text-emerald-300 transition-colors"
            >
              + Chroma PIP Demo
            </button>
          </div>

          {pipClips.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-zinc-300 block">
                Overlay Layers ({pipClips.length})
              </span>
              <div className="space-y-1">
                {pipClips.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelect({ track: 'pip', id: p.id })}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                      activePip?.id === p.id
                        ? 'bg-cyan-400/15 border-cyan-400 text-white'
                        : 'bg-[#1E1E24] border-white/[0.06] text-zinc-300'
                    }`}
                  >
                    <span className="truncate">{p.name}</span>
                    <span className="font-mono-tabular text-[10px] text-cyan-300 ml-2 shrink-0">
                      {Math.round(p.scale * 100)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activePip ? (
            <div className="space-y-3 pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white truncate">{activePip.name}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => replacePipInputRef.current?.click()}
                    className="flex items-center gap-1 px-2 py-1 rounded bg-[#1E1E24] hover:bg-cyan-400/20 text-[10px] font-medium text-cyan-300"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect({ track: 'pip', id: activePip.id });
                      onDeleteSelected();
                    }}
                    className="p-1.5 rounded text-zinc-400 hover:text-rose-300 hover:bg-rose-500/15"
                    title="Delete PIP overlay"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {renderKeyframeControls(
                'pip',
                activePip.id,
                activePip.startTime,
                activePip.duration,
                activePip.keyframes
              )}

              <div className="space-y-2 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-300">Scale (or Pinch on Stage)</span>
                    <span className="font-mono-tabular text-cyan-300">{activePip.scale.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.15}
                    max={1.5}
                    step={0.02}
                    value={activePip.scale}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      runRaf(() => onUpdatePipClip(activePip.id, { scale: v }, false));
                    }}
                    className="studio-range w-full"
                  />
                </div>

                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-300">Rotation</span>
                    <span className="font-mono-tabular text-cyan-300">{Math.round(activePip.rotation)}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={activePip.rotation}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      runRaf(() => onUpdatePipClip(activePip.id, { rotation: v }, false));
                    }}
                    className="studio-range w-full"
                  />
                </div>

                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-300">Opacity</span>
                    <span className="font-mono-tabular text-cyan-300">{Math.round(activePip.opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={activePip.opacity}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      runRaf(() => onUpdatePipClip(activePip.id, { opacity: v }, false));
                    }}
                    className="studio-range w-full"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-white block">Blend Mode</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {BLEND_MODES.map((bm) => (
                    <button
                      key={bm.id}
                      type="button"
                      onClick={() => onUpdatePipClip(activePip.id, { blendMode: bm.id })}
                      className={`py-1.5 rounded-md text-[11px] font-medium border transition-colors ${
                        activePip.blendMode === bm.id
                          ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                          : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                      }`}
                    >
                      {bm.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* PIP Chroma Key */}
              <div className="space-y-2 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Pipette className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs font-semibold text-white">PIP Chroma Key</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePipClip(activePip.id, {
                        chromaKey: { ...pipChroma, enabled: !pipChroma.enabled },
                      })
                    }
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                      pipChroma.enabled ? 'bg-emerald-400 text-zinc-950' : 'bg-[#1E1E24] text-zinc-300'
                    }`}
                  >
                    {pipChroma.enabled ? 'Enabled' : 'Off'}
                  </button>
                </div>

                {pipChroma.enabled && (
                  <div className="space-y-2 pt-1 border-t border-white/[0.05]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-zinc-300">Key Color</span>
                      <div className="flex items-center gap-1.5">
                        {CHROMA_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() =>
                              onUpdatePipClip(activePip.id, { chromaKey: { ...pipChroma, color: hex } })
                            }
                            style={{ backgroundColor: hex }}
                            className={`w-4 h-4 rounded-full border ${
                              pipChroma.color.toUpperCase() === hex ? 'border-white scale-125' : 'border-white/30'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-zinc-300">Tolerance</span>
                        <span className="font-mono-tabular text-cyan-300">{pipChroma.tolerance}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={pipChroma.tolerance}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          runRaf(() =>
                            onUpdatePipClip(activePip.id, { chromaKey: { ...pipChroma, tolerance: val } }, false)
                          );
                        }}
                        className="studio-range w-full"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelect({ track: 'pip', id: activePip.id });
                  onTabChange('mask');
                }}
                className="w-full py-2 rounded-lg bg-[#1E1E24] hover:bg-[#272730] border border-white/[0.08] text-xs font-medium text-cyan-300 flex items-center justify-center gap-1.5"
              >
                <Scan className="w-3.5 h-3.5" />
                <span>Mask Overlay Shape</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-zinc-400">
              Import a second video/image above or load the Split Comparison template to edit Picture-in-Picture overlays.
            </p>
          )}
        </div>
      );
    }

    if (activeTab === 'mask') {
      const targetClip = resolvedMaskTarget === 'pip' ? activePip : activeVideo;
      if (!targetClip) {
        return <p className="text-xs text-zinc-400">Select a main video clip or PIP overlay to apply a Mask.</p>;
      }
      const maskCfg: MaskConfig = targetClip.mask || { ...DEFAULT_MASK };
      const updateMask = (patch: Partial<MaskConfig>) => {
        const nextMask = { ...maskCfg, ...patch };
        if (resolvedMaskTarget === 'pip' && activePip) {
          onUpdatePipClip(activePip.id, { mask: nextMask }, false);
        } else if (activeVideo) {
          onUpdateVideoClip(activeVideo.id, { mask: nextMask });
        }
      };

      return (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">Shape & Split Masks</span>
            <div className="flex items-center gap-1 rounded-md bg-[#101014] p-0.5 border border-white/[0.06]">
              <button
                type="button"
                disabled={!activeVideo}
                onClick={() => {
                  setMaskTargetPref('video');
                  if (activeVideo) onSelect({ track: 'video', id: activeVideo.id });
                }}
                className={`px-2 py-1 rounded text-[11px] font-medium disabled:opacity-35 ${
                  resolvedMaskTarget === 'video' ? 'bg-cyan-400 text-zinc-950 font-semibold' : 'text-zinc-300'
                }`}
              >
                Main Video
              </button>
              <button
                type="button"
                disabled={!activePip}
                onClick={() => {
                  setMaskTargetPref('pip');
                  if (activePip) onSelect({ track: 'pip', id: activePip.id });
                }}
                className={`px-2 py-1 rounded text-[11px] font-medium disabled:opacity-35 ${
                  resolvedMaskTarget === 'pip' ? 'bg-cyan-400 text-zinc-950 font-semibold' : 'text-zinc-300'
                }`}
              >
                Overlay
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {MASK_SHAPES.map((m) => {
              const active = maskCfg.shape === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    updateMask({
                      shape: m.id,
                      scale: m.id === 'splitH' || m.id === 'splitV' ? 1 : maskCfg.scale || 0.72,
                    })
                  }
                  className={`py-2 px-2 rounded-lg text-[11px] font-medium border transition-colors ${
                    active
                      ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                      : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          {maskCfg.shape !== 'none' && (
            <div className="space-y-2.5 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-200">Invert Mask</span>
                <button
                  type="button"
                  onClick={() => updateMask({ invert: !maskCfg.invert })}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                    maskCfg.invert ? 'bg-cyan-400 text-zinc-950' : 'bg-[#1E1E24] text-zinc-300'
                  }`}
                >
                  {maskCfg.invert ? 'Inverted' : 'Normal'}
                </button>
              </div>

              <div className="space-y-0.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-300">Feather (Soft Edge)</span>
                  <span className="font-mono-tabular text-cyan-300">{Math.round(maskCfg.feather)}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={maskCfg.feather}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => updateMask({ feather: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-300">Pos X</span>
                    <span className="font-mono-tabular text-cyan-300">{Math.round(maskCfg.x * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={maskCfg.x}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      runRaf(() => updateMask({ x: v }));
                    }}
                    className="studio-range w-full"
                  />
                </div>
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-300">Pos Y</span>
                    <span className="font-mono-tabular text-cyan-300">{Math.round(maskCfg.y * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={maskCfg.y}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      runRaf(() => updateMask({ y: v }));
                    }}
                    className="studio-range w-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-300">Size</span>
                    <span className="font-mono-tabular text-cyan-300">{Math.round(maskCfg.scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={1.5}
                    step={0.02}
                    value={maskCfg.scale}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      runRaf(() => updateMask({ scale: v }));
                    }}
                    className="studio-range w-full"
                  />
                </div>
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-300">Rotate</span>
                    <span className="font-mono-tabular text-cyan-300">{Math.round(maskCfg.rotation)}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={maskCfg.rotation}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      runRaf(() => updateMask({ rotation: v }));
                    }}
                    className="studio-range w-full"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'filters') {
      if (!activeVideo) {
        return <p className="text-xs text-zinc-400">Select a video clip to apply Canvas filters.</p>;
      }
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Filter Presets</span>
            <button
              type="button"
              onClick={() => onUpdateVideoClip(activeVideo.id, { filters: { ...DEFAULT_FILTERS } })}
              className="text-[11px] text-cyan-400 hover:text-cyan-300"
            >
              Reset
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {FILTER_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  onUpdateVideoClip(activeVideo.id, {
                    filters: { ...activeVideo.filters, preset: p.id },
                  })
                }
                className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                  activeVideo.filters.preset === p.id
                    ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                    : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-1 border-t border-white/[0.06]">
            <span className="text-xs font-semibold text-pink-300 block">Beauty & Glow</span>
            <div className="grid grid-cols-2 gap-2">
              {BEAUTY_FILTER_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    onUpdateVideoClip(activeVideo.id, {
                      filters: { ...activeVideo.filters, preset: p.id },
                    })
                  }
                  className={`py-2 px-2.5 rounded-lg text-xs font-medium border transition-colors truncate ${
                    activeVideo.filters.preset === p.id
                      ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                      : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300">Brightness</span>
                <span className="font-mono-tabular text-cyan-300">{activeVideo.filters.brightness}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={150}
                value={activeVideo.filters.brightness}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  runRaf(() =>
                    onUpdateVideoClip(activeVideo.id, {
                      filters: { ...activeVideo.filters, brightness: val },
                    })
                  );
                }}
                className="studio-range w-full"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300">Contrast</span>
                <span className="font-mono-tabular text-cyan-300">{activeVideo.filters.contrast}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={150}
                value={activeVideo.filters.contrast}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  runRaf(() =>
                    onUpdateVideoClip(activeVideo.id, {
                      filters: { ...activeVideo.filters, contrast: val },
                    })
                  );
                }}
                className="studio-range w-full"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300">Saturation</span>
                <span className="font-mono-tabular text-cyan-300">{activeVideo.filters.saturation}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                value={activeVideo.filters.saturation}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  runRaf(() =>
                    onUpdateVideoClip(activeVideo.id, {
                      filters: { ...activeVideo.filters, saturation: val },
                    })
                  );
                }}
                className="studio-range w-full"
              />
            </div>
          </div>

          {/* HSL Selective Color Grading */}
          {(() => {
            const currentHsl = activeVideo.filters.hsl || {};
            const chVal: HslChannelAdjustment = currentHsl[hslChannel] || {
              hue: 0,
              saturation: 0,
              luminance: 0,
            };
            const updateChannel = (patch: Partial<HslChannelAdjustment>) => {
              const nextCh: HslChannelAdjustment = { ...chVal, ...patch };
              onUpdateVideoClip(activeVideo.id, {
                filters: {
                  ...activeVideo.filters,
                  hsl: {
                    ...currentHsl,
                    [hslChannel]: nextCh,
                  },
                },
              });
            };
            return (
              <div className="space-y-2.5 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs font-semibold text-white">HSL Color Grading</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateVideoClip(activeVideo.id, {
                        filters: { ...activeVideo.filters, hsl: {} },
                      })
                    }
                    className="text-[11px] text-cyan-400 hover:text-cyan-300"
                  >
                    Reset HSL
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-1">
                  {HSL_CHANNELS.map((ch) => {
                    const active = hslChannel === ch.id;
                    const cfg = currentHsl[ch.id];
                    const modified = Boolean(cfg && (cfg.hue !== 0 || cfg.saturation !== 0 || cfg.luminance !== 0));
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setHslChannel(ch.id)}
                        className={`relative flex flex-col items-center gap-1 py-1.5 px-1 rounded-md border text-[10px] font-medium transition-colors ${
                          active
                            ? 'bg-cyan-400/15 border-cyan-400 text-white'
                            : 'bg-[#1E1E24] border-white/[0.06] text-zinc-300 hover:text-white'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: ch.color }}
                          className="w-3.5 h-3.5 rounded-full border border-white/25"
                        />
                        <span className="truncate w-full text-center">{ch.label}</span>
                        {modified && (
                          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-1">
                  <div className="space-y-0.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-zinc-300">Hue Shift</span>
                      <span className="font-mono-tabular text-cyan-300">
                        {chVal.hue > 0 ? `+${chVal.hue}` : chVal.hue}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-45}
                      max={45}
                      step={1}
                      value={chVal.hue}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        runRaf(() => updateChannel({ hue: v }));
                      }}
                      className="studio-range w-full"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-zinc-300">Saturation</span>
                      <span className="font-mono-tabular text-cyan-300">
                        {chVal.saturation > 0 ? `+${chVal.saturation}` : chVal.saturation}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      step={1}
                      value={chVal.saturation}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        runRaf(() => updateChannel({ saturation: v }));
                      }}
                      className="studio-range w-full"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-zinc-300">Luminance</span>
                      <span className="font-mono-tabular text-cyan-300">
                        {chVal.luminance > 0 ? `+${chVal.luminance}` : chVal.luminance}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      step={1}
                      value={chVal.luminance}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        runRaf(() => updateChannel({ luminance: v }));
                      }}
                      className="studio-range w-full"
                    />
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      );
    }

    if (activeTab === 'background') {
      const bgCfg = project.canvasBackground || DEFAULT_CANVAS_BACKGROUND;
      const modes: { id: CanvasBackgroundMode; label: string }[] = [
        { id: 'none', label: 'Full Frame' },
        { id: 'blur', label: 'Blur Fill' },
        { id: 'solid', label: 'Solid Color' },
        { id: 'gradient', label: 'Gradient' },
      ];

      return (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Frame className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-xs font-semibold text-white">Canvas Background (Reels)</span>
            </div>
            {bgCfg.mode !== 'none' && (
              <button
                type="button"
                onClick={() => onUpdateBackground({ ...DEFAULT_CANVAS_BACKGROUND })}
                className="text-[11px] text-cyan-400 hover:text-cyan-300"
              >
                Reset
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onUpdateBackground({ mode: m.id })}
                className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                  bgCfg.mode === m.id
                    ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                    : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {bgCfg.mode === 'blur' && (
            <div className="space-y-1.5 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300">Blur Strength</span>
                <span className="font-mono-tabular text-cyan-300">{bgCfg.blurAmount}px</span>
              </div>
              <input
                type="range"
                min={8}
                max={40}
                step={1}
                value={bgCfg.blurAmount}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  runRaf(() => onUpdateBackground({ blurAmount: v }));
                }}
                className="studio-range w-full"
              />
            </div>
          )}

          {bgCfg.mode === 'solid' && (
            <div className="space-y-2 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
              <span className="text-xs font-medium text-zinc-300 block">Solid Fill Color</span>
              <div className="flex items-center gap-2 flex-wrap">
                {SOLID_BG_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onUpdateBackground({ solidColor: hex })}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select solid color ${hex}`}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      bgCfg.solidColor.toUpperCase() === hex ? 'border-cyan-400 scale-110' : 'border-white/25'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  value={bgCfg.solidColor}
                  onChange={(e) => onUpdateBackground({ solidColor: e.target.value })}
                  aria-label="Custom solid background color"
                  className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer p-0"
                />
              </div>
            </div>
          )}

          {bgCfg.mode === 'gradient' && (
            <div className="space-y-2 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
              <span className="text-xs font-medium text-zinc-300 block">Gradient Borders</span>
              <div className="grid grid-cols-2 gap-2">
                {CANVAS_BG_GRADIENTS.map((g) => {
                  const selected = bgCfg.gradientId === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onUpdateBackground({ gradientId: g.id })}
                      className={`rounded-lg p-2 border text-left transition-colors ${
                        selected
                          ? 'border-cyan-400 bg-cyan-400/15'
                          : 'border-white/[0.06] bg-[#1E1E24] hover:border-white/20'
                      }`}
                    >
                      <div
                        style={{
                          background: `linear-gradient(${g.angleDeg}deg, ${g.colors.join(', ')})`,
                        }}
                        className="h-6 rounded border border-white/15 mb-1"
                      />
                      <span className="text-[11px] font-medium text-zinc-200 block truncate">
                        {g.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {bgCfg.mode !== 'none' && (
            <div className="space-y-2.5 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300">Video Frame Scale</span>
                  <span className="font-mono-tabular text-cyan-300">{Math.round(bgCfg.fgScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.0}
                  step={0.02}
                  value={bgCfg.fgScale}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateBackground({ fgScale: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300">Corner Radius</span>
                  <span className="font-mono-tabular text-cyan-300">{bgCfg.fgRadius}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={36}
                  step={2}
                  value={bgCfg.fgRadius}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateBackground({ fgRadius: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'effects') {
      if (!activeVideo) {
        return <p className="text-xs text-zinc-400">Select a video clip to apply live visual effects.</p>;
      }
      const query = effectSearch.trim().toLowerCase();
      const filteredEffects = EFFECT_CATALOG.filter((e) => {
        const matchesCat = effectCategory === 'all' || e.category === effectCategory;
        const matchesQuery = !query || e.label.toLowerCase().includes(query) || e.category.includes(query);
        return matchesCat && matchesQuery;
      });
      const activeEffectMeta = EFFECT_CATALOG.find((e) => e.id === activeVideo.effect);

      return (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-white block">
                Effects Library ({EFFECT_CATALOG.length})
              </span>
              <span className="text-[11px] text-zinc-400 truncate block">
                {activeVideo.name} · {activeEffectMeta ? activeEffectMeta.label : 'None'}
              </span>
            </div>
            {activeVideo.effect !== 'none' && (
              <button
                type="button"
                onClick={() => onUpdateVideoClip(activeVideo.id, { effect: 'none' })}
                className="px-2 py-1 rounded bg-[#1E1E24] hover:bg-[#2A2A34] text-[11px] font-medium text-cyan-300 shrink-0"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0F0F0F] px-2.5 py-1.5 focus-within:border-cyan-400/60">
            <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <input
              type="text"
              value={effectSearch}
              onChange={(e) => setEffectSearch(e.target.value)}
              placeholder="Search 65+ effects (snow, vhs, strobe, thermal)..."
              className="flex-1 min-w-0 bg-transparent text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
            {effectSearch && (
              <button
                type="button"
                onClick={() => setEffectSearch('')}
                className="text-zinc-400 hover:text-white"
                aria-label="Clear effect search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-2 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-300">Intensity</span>
                  <span className="font-mono-tabular text-cyan-300">{activeVideo.effectIntensity ?? 75}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={activeVideo.effectIntensity ?? 75}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateVideoClip(activeVideo.id, { effectIntensity: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-300">Speed</span>
                  <span className="font-mono-tabular text-cyan-300">{(activeVideo.effectSpeed ?? 1).toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={3}
                  step={0.1}
                  value={activeVideo.effectSpeed ?? 1}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateVideoClip(activeVideo.id, { effectSpeed: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.05]">
              <span className="text-[11px] text-zinc-300">Tint Color</span>
              <div className="flex items-center gap-1.5">
                {EFFECT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onUpdateVideoClip(activeVideo.id, { effectColor: hex })}
                    style={{ backgroundColor: hex }}
                    aria-label={`Set effect tint ${hex}`}
                    className={`w-4 h-4 rounded-full border transition-transform ${
                      (activeVideo.effectColor || '#22D3EE').toUpperCase() === hex
                        ? 'border-white scale-125'
                        : 'border-white/25'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  value={activeVideo.effectColor || '#22D3EE'}
                  onChange={(e) => onUpdateVideoClip(activeVideo.id, { effectColor: e.target.value })}
                  aria-label="Custom effect color"
                  className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer p-0"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto studio-scroll pb-1">
            {EFFECT_CATEGORIES.map((cat) => {
              const active = effectCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setEffectCategory(cat.id)}
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-cyan-400 text-zinc-950 font-semibold'
                      : 'bg-[#1E1E24] text-zinc-300 hover:text-white hover:bg-[#272730]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
            {!query && (
              <button
                type="button"
                onClick={() => onUpdateVideoClip(activeVideo.id, { effect: 'none' })}
                className={`rounded-lg p-2 border text-left transition-colors ${
                  activeVideo.effect === 'none'
                    ? 'border-cyan-400 bg-cyan-400/15'
                    : 'border-white/[0.06] bg-[#1E1E24] hover:border-white/20'
                }`}
              >
                <div className="h-6 rounded bg-zinc-900 border border-white/10 mb-1 flex items-center justify-center text-[10px] text-zinc-400">
                  Clean
                </div>
                <div className="text-[11px] font-medium text-zinc-200 truncate">None</div>
              </button>
            )}

            {filteredEffects.map((eff) => {
              const selected = activeVideo.effect === eff.id;
              return (
                <button
                  key={eff.id}
                  type="button"
                  onClick={() => onUpdateVideoClip(activeVideo.id, { effect: eff.id })}
                  className={`rounded-lg p-2 border text-left transition-colors ${
                    selected
                      ? 'border-cyan-400 bg-cyan-400/15'
                      : 'border-white/[0.06] bg-[#1E1E24] hover:border-white/20'
                  }`}
                >
                  <div
                    className={`h-6 rounded bg-gradient-to-br ${eff.swatch} border border-white/10 mb-1 flex items-center justify-center`}
                  >
                    <Wand2 className={`w-3 h-3 ${selected ? 'text-cyan-300' : 'text-white/75'}`} />
                  </div>
                  <div className={`text-[11px] font-medium truncate ${selected ? 'text-cyan-200' : 'text-zinc-200'}`}>
                    {eff.label}
                  </div>
                </button>
              );
            })}
          </div>

          {filteredEffects.length === 0 && (
            <p className="text-xs text-zinc-400 text-center py-4">No effects matched &ldquo;{effectSearch}&rdquo;.</p>
          )}
        </div>
      );
    }

    if (activeTab === 'animation') {
      const targetLayer =
        resolvedAnimTarget === 'overlay'
          ? activeOverlay
          : resolvedAnimTarget === 'pip'
          ? activePip
          : activeVideo;
      if (!targetLayer) {
        return (
          <p className="text-xs text-zinc-400">
            Select a video clip, PIP overlay, text overlay, or sticker to configure In, Out, Combo, and Text FX animations.
          </p>
        );
      }

      const anims: LayerAnimations = targetLayer.animations;
      const updateLayerAnim = (patch: Partial<LayerAnimations>) => {
        const nextAnims = { ...anims, ...patch };
        if (resolvedAnimTarget === 'overlay' && activeOverlay) {
          onUpdateOverlay(activeOverlay.id, { animations: nextAnims });
        } else if (resolvedAnimTarget === 'pip' && activePip) {
          onUpdatePipClip(activePip.id, { animations: nextAnims });
        } else if (activeVideo) {
          onUpdateVideoClip(activeVideo.id, { animations: nextAnims });
        }
      };

      const targetTextOverlay =
        activeOverlay?.kind === 'text'
          ? activeOverlay
          : project.overlays.find((o) => o.kind === 'text');

      const currentDuration =
        animMode === 'in'
          ? anims.inDuration
          : animMode === 'out'
          ? anims.outDuration
          : animMode === 'combo'
          ? anims.comboDuration
          : targetTextOverlay?.animations.inDuration ?? anims.inDuration;

      const animQuery = animSearch.trim().toLowerCase();
      const targetDisplayName =
        animMode === 'text' && targetTextOverlay
          ? `Text: ${targetTextOverlay.text || 'Text'}`
          : resolvedAnimTarget === 'overlay' && activeOverlay
          ? activeOverlay.kind === 'text'
            ? `Text: ${activeOverlay.text || 'Text'}`
            : `Sticker: ${activeOverlay.stickerKind || 'Sticker'}`
          : resolvedAnimTarget === 'pip' && activePip
          ? `PIP: ${activePip.name}`
          : activeVideo
          ? `Video: ${activeVideo.name}`
          : '';

      const inFiltered = IN_ANIMATION_OPTIONS.filter(
        (opt) => !animQuery || opt.label.toLowerCase().includes(animQuery)
      );
      const outFiltered = OUT_ANIMATION_OPTIONS.filter(
        (opt) => !animQuery || opt.label.toLowerCase().includes(animQuery)
      );
      const comboFiltered = COMBO_ANIMATION_OPTIONS.filter(
        (opt) => !animQuery || opt.label.toLowerCase().includes(animQuery)
      );
      const textFiltered = TEXT_ANIMATION_PRESETS.filter(
        (opt) => !animQuery || opt.label.toLowerCase().includes(animQuery)
      );

      return (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-white block">Animations (125+)</span>
              <span className="text-[10px] text-zinc-400 truncate block">{targetDisplayName}</span>
            </div>
            <div className="flex items-center gap-1 rounded-md bg-[#101014] p-0.5 border border-white/[0.06] shrink-0">
              <button
                type="button"
                disabled={!activeVideo}
                onClick={() => {
                  setAnimTargetPref('video');
                  if (activeVideo) onSelect({ track: 'video', id: activeVideo.id });
                }}
                className={`px-2 py-1 rounded text-[10px] font-medium transition-colors disabled:opacity-35 ${
                  resolvedAnimTarget === 'video' && animMode !== 'text'
                    ? 'bg-cyan-400 text-zinc-950 font-semibold'
                    : 'text-zinc-300'
                }`}
              >
                Video
              </button>
              {activePip && (
                <button
                  type="button"
                  onClick={() => {
                    setAnimTargetPref('pip');
                    onSelect({ track: 'pip', id: activePip.id });
                  }}
                  className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
                    resolvedAnimTarget === 'pip' && animMode !== 'text'
                      ? 'bg-cyan-400 text-zinc-950 font-semibold'
                      : 'text-zinc-300'
                  }`}
                >
                  PIP
                </button>
              )}
              <button
                type="button"
                disabled={!activeOverlay}
                onClick={() => {
                  setAnimTargetPref('overlay');
                  if (activeOverlay) onSelect({ track: 'overlay', id: activeOverlay.id });
                }}
                className={`px-2 py-1 rounded text-[10px] font-medium transition-colors disabled:opacity-35 ${
                  resolvedAnimTarget === 'overlay' || animMode === 'text'
                    ? 'bg-cyan-400 text-zinc-950 font-semibold'
                    : 'text-zinc-300'
                }`}
              >
                Text
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0F0F0F] px-2.5 py-1.5 focus-within:border-cyan-400/60">
            <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <input
              type="text"
              value={animSearch}
              onChange={(e) => setAnimSearch(e.target.value)}
              placeholder="Search 125+ CapCut animations..."
              className="flex-1 min-w-0 bg-transparent text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
            {animSearch && (
              <button
                type="button"
                onClick={() => setAnimSearch('')}
                className="text-zinc-400 hover:text-white"
                aria-label="Clear animation search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 4 Scrollable Category Tabs: In (40) / Out (40) / Combo (30) / Text FX (15) */}
          <div className="flex items-center gap-1 overflow-x-auto studio-scroll rounded-lg bg-[#101014] p-1 border border-white/[0.06]">
            {([
              { id: 'in', label: 'In (40)' },
              { id: 'out', label: 'Out (40)' },
              { id: 'combo', label: 'Combo (30)' },
              { id: 'text', label: 'Text FX (15)' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setAnimMode(m.id)}
                className={`flex-1 min-w-[72px] px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  animMode === m.id
                    ? 'bg-cyan-400 text-zinc-950 font-semibold'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {(animMode !== 'text' || targetTextOverlay) && (
            <div className="space-y-1.5 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-300">{animMode === 'combo' ? 'Loop Cycle' : 'Duration'}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-cyan-300">{currentDuration.toFixed(1)}s</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (animMode === 'text' && targetTextOverlay) {
                        onTriggerAnimationPreview(
                          targetTextOverlay.startTime,
                          targetTextOverlay.duration,
                          'text',
                          currentDuration
                        );
                      } else {
                        onTriggerAnimationPreview(
                          targetLayer.startTime,
                          targetLayer.duration,
                          animMode,
                          currentDuration
                        );
                      }
                    }}
                    className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#1E1E24] hover:bg-cyan-400 hover:text-zinc-950 text-[10px] font-semibold text-cyan-300 transition-colors"
                    title="Replay animation preview"
                  >
                    <Play className="w-2.5 h-2.5 fill-current" />
                    <span>Preview</span>
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0.1}
                max={5.0}
                step={0.1}
                value={currentDuration}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  runRaf(() => {
                    if (animMode === 'in') updateLayerAnim({ inDuration: val });
                    else if (animMode === 'out') updateLayerAnim({ outDuration: val });
                    else if (animMode === 'combo') updateLayerAnim({ comboDuration: val });
                    else if (targetTextOverlay) {
                      onUpdateOverlay(targetTextOverlay.id, {
                        animations: { ...targetTextOverlay.animations, inDuration: val },
                      });
                    }
                  });
                }}
                className="studio-range w-full"
              />
            </div>
          )}

          {animMode === 'in' && (
            <div className="grid grid-cols-4 gap-1.5 pb-1">
              {inFiltered.map((opt) => {
                const active = anims.inType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.label}
                    onClick={() => {
                      updateLayerAnim({ inType: opt.id });
                      if (opt.id !== 'none') {
                        onTriggerAnimationPreview(
                          targetLayer.startTime,
                          targetLayer.duration,
                          'in',
                          anims.inDuration
                        );
                      }
                    }}
                    className={`min-h-[48px] px-1.5 py-1.5 rounded-lg border text-center flex flex-col items-center justify-center gap-0.5 transition-colors ${
                      active
                        ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                        : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                    }`}
                  >
                    <span className="w-full truncate text-[10px] leading-tight">{opt.label}</span>
                    {active && (
                      <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-950/80 leading-none">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {animMode === 'out' && (
            <div className="grid grid-cols-4 gap-1.5 pb-1">
              {outFiltered.map((opt) => {
                const active = anims.outType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.label}
                    onClick={() => {
                      updateLayerAnim({ outType: opt.id });
                      if (opt.id !== 'none') {
                        onTriggerAnimationPreview(
                          targetLayer.startTime,
                          targetLayer.duration,
                          'out',
                          anims.outDuration
                        );
                      }
                    }}
                    className={`min-h-[48px] px-1.5 py-1.5 rounded-lg border text-center flex flex-col items-center justify-center gap-0.5 transition-colors ${
                      active
                        ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                        : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                    }`}
                  >
                    <span className="w-full truncate text-[10px] leading-tight">{opt.label}</span>
                    {active && (
                      <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-950/80 leading-none">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {animMode === 'combo' && (
            <div className="grid grid-cols-4 gap-1.5 pb-1">
              {comboFiltered.map((opt) => {
                const active = anims.comboType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.label}
                    onClick={() => {
                      updateLayerAnim({ comboType: opt.id });
                      if (opt.id !== 'none') {
                        onTriggerAnimationPreview(
                          targetLayer.startTime,
                          targetLayer.duration,
                          'combo',
                          anims.comboDuration
                        );
                      }
                    }}
                    className={`min-h-[48px] px-1.5 py-1.5 rounded-lg border text-center flex flex-col items-center justify-center gap-0.5 transition-colors ${
                      active
                        ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                        : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                    }`}
                  >
                    <span className="w-full truncate text-[10px] leading-tight">{opt.label}</span>
                    {active && (
                      <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-950/80 leading-none">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {animMode === 'text' && (
            <div className="space-y-2.5">
              {targetTextOverlay ? (
                <div className="grid grid-cols-4 gap-1.5 pb-1">
                  {textFiltered.map((opt) => {
                    const active = (targetTextOverlay.animations.textStylePreset || 'none') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        title={opt.label}
                        onClick={() => {
                          onSelect({ track: 'overlay', id: targetTextOverlay.id });
                          setAnimTargetPref('overlay');
                          onUpdateOverlay(targetTextOverlay.id, {
                            animations: { ...targetTextOverlay.animations, textStylePreset: opt.id },
                          });
                          if (opt.id !== 'none') {
                            onTriggerAnimationPreview(
                              targetTextOverlay.startTime,
                              targetTextOverlay.duration,
                              'text',
                              targetTextOverlay.animations.inDuration || 0.9
                            );
                          }
                        }}
                        className={`min-h-[48px] px-1.5 py-1.5 rounded-lg border text-center flex flex-col items-center justify-center gap-0.5 transition-colors ${
                          active
                            ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                            : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                        }`}
                      >
                        <span className="w-full truncate text-[10px] leading-tight">{opt.label}</span>
                        {active && (
                          <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-950/80 leading-none">
                            Active
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-lg bg-[#101014] border border-white/[0.06] p-3 space-y-2">
                  <p className="text-xs text-zinc-400">
                    Add a text overlay to apply Typewriter, Wave Letters, Rainbow Cycle, Karaoke, and 11 more Text FX presets.
                  </p>
                  <button
                    type="button"
                    onClick={onAddText}
                    className="w-full py-1.5 rounded-md bg-cyan-400 text-zinc-950 text-xs font-semibold"
                  >
                    + Add Text Overlay
                  </button>
                </div>
              )}
            </div>
          )}

          {((animMode === 'in' && inFiltered.length === 0) ||
            (animMode === 'out' && outFiltered.length === 0) ||
            (animMode === 'combo' && comboFiltered.length === 0) ||
            (animMode === 'text' && targetTextOverlay && textFiltered.length === 0)) && (
            <p className="text-xs text-zinc-400 text-center py-4">
              No animations matched &ldquo;{animSearch}&rdquo;.
            </p>
          )}
        </div>
      );
    }

    if (activeTab === 'transitions') {
      const targetClips = sortedVideos.slice(1);
      if (targetClips.length === 0) {
        return (
          <p className="text-xs text-zinc-400 leading-relaxed">
            Add or split at least two video clips on the timeline to place transitions between them.
          </p>
        );
      }
      const selectedTarget =
        (activeVideo && activeVideo.id !== sortedVideos[0]?.id ? activeVideo : targetClips[0]) || targetClips[0];

      return (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-white block">Clip Seam</span>
            <div className="flex flex-wrap gap-1.5">
              {targetClips.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelect({ track: 'video', id: c.id })}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                    selectedTarget.id === c.id
                      ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200'
                      : 'bg-[#1E1E24] border-white/[0.06] text-zinc-300'
                  }`}
                >
                  Into Clip {i + 2}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {TRANSITIONS.map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => onUpdateVideoClip(selectedTarget.id, { transitionIn: tr.id })}
                className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                  selectedTarget.transitionIn === tr.id
                    ? 'bg-cyan-400 text-zinc-950 border-cyan-300 font-semibold'
                    : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                }`}
              >
                {tr.label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (activeTab === 'text') {
      const textOverlay =
        activeOverlay?.kind === 'text' ? activeOverlay : project.overlays.find((o) => o.kind === 'text');

      return (
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onAddText}
              className="py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-zinc-950 text-xs font-semibold transition-colors"
            >
              + Add Text
            </button>
            <button
              type="button"
              onClick={() => setCaptionsOpen((v) => !v)}
              className={`py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                captionsOpen
                  ? 'bg-purple-500/25 border-purple-400 text-purple-200'
                  : 'bg-[#1E1E24] hover:bg-[#272730] border-white/[0.08] text-zinc-200'
              }`}
            >
              <Subtitles className="w-3.5 h-3.5 text-purple-300" />
              <span>Auto Captions</span>
            </button>
          </div>

          {/* Free Auto-Captions Generator (Hindi, Hinglish, English) */}
          {captionsOpen && (
            <div className="space-y-2.5 rounded-lg bg-[#101014] border border-purple-400/25 p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Auto Captions (Free Offline/Web)</span>
                <span className="text-[10px] text-purple-300">HI / Hinglish / EN</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={captionLang}
                  onChange={(e) => setCaptionLang(e.target.value as 'en-US' | 'hi-IN' | 'hinglish')}
                  className="rounded-md border border-white/10 bg-[#0F0F0F] px-2 py-1.5 text-[11px] text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="en-US">English (en-US)</option>
                  <option value="hi-IN">Hindi (hi-IN)</option>
                  <option value="hinglish">Hinglish (hi-IN)</option>
                </select>
                <select
                  value={captionStyle}
                  onChange={(e) => setCaptionStyle(e.target.value as CaptionStyle)}
                  className="rounded-md border border-white/10 bg-[#0F0F0F] px-2 py-1.5 text-[11px] text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="popupHighlight">Pop-up Highlight</option>
                  <option value="neonBox">Neon Box</option>
                  <option value="boldShadow">Bold Shadow</option>
                </select>
              </div>

              <button
                type="button"
                onClick={startVoiceCaptions}
                className={`w-full py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  isListening
                    ? 'bg-rose-500 text-white'
                    : 'bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-200'
                }`}
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{isListening ? 'Stop Voice Listening' : 'Start Voice Captions (Mic)'}</span>
              </button>

              {speechNotice && <p className="text-[11px] text-amber-300 leading-snug">{speechNotice}</p>}

              <textarea
                rows={2}
                value={captionTranscript}
                onChange={(e) => setCaptionTranscript(e.target.value)}
                placeholder="Or paste Hindi / Hinglish / English lines here to auto-split into Reels captions..."
                className="w-full rounded-md border border-white/10 bg-[#0F0F0F] px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-cyan-400 focus:outline-none resize-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!captionTranscript.trim()) return;
                  onGenerateCaptions(captionTranscript, captionLang, captionStyle);
                }}
                disabled={!captionTranscript.trim()}
                className="w-full py-1.5 rounded-md bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 text-zinc-950 text-xs font-semibold transition-colors"
              >
                Generate Timed Captions on Timeline
              </button>
            </div>
          )}

          {textOverlay ? (
            <div className="space-y-3 pt-1">
              {renderKeyframeControls(
                'overlay',
                textOverlay.id,
                textOverlay.startTime,
                textOverlay.duration,
                textOverlay.keyframes
              )}

              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-medium block">Text Content</label>
                <input
                  type="text"
                  value={textOverlay.text || ''}
                  onChange={(e) => onUpdateOverlay(textOverlay.id, { text: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-[#0F0F0F] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-medium block">Font</label>
                <select
                  value={textOverlay.fontFamily || OVERLAY_FONTS[0].value}
                  onChange={(e) => onUpdateOverlay(textOverlay.id, { fontFamily: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-[#0F0F0F] px-2.5 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                >
                  {OVERLAY_FONTS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-300">Size</span>
                    <span className="font-mono-tabular text-cyan-300">{textOverlay.fontSize || 42}px</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={84}
                    value={textOverlay.fontSize || 42}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      runRaf(() => onUpdateOverlay(textOverlay.id, { fontSize: v }));
                    }}
                    className="studio-range w-full"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-300">Opacity</span>
                    <span className="font-mono-tabular text-cyan-300">
                      {Math.round((textOverlay.opacity ?? 1) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={textOverlay.opacity ?? 1}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      runRaf(() => onUpdateOverlay(textOverlay.id, { opacity: v }));
                    }}
                    className="studio-range w-full"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-zinc-300 font-medium block">Text Color</span>
                <div className="flex items-center gap-2 flex-wrap">
                  {TEXT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onUpdateOverlay(textOverlay.id, { color: hex })}
                      style={{ backgroundColor: hex }}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        textOverlay.color === hex ? 'border-cyan-400 scale-110' : 'border-white/20'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-300 font-medium">Background Box</span>
                  <button
                    type="button"
                    onClick={() => onUpdateOverlay(textOverlay.id, { hasBackground: !textOverlay.hasBackground })}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                      textOverlay.hasBackground ? 'bg-cyan-400 text-zinc-950 font-semibold' : 'bg-[#1E1E24] text-zinc-300'
                    }`}
                  >
                    {textOverlay.hasBackground ? 'On' : 'Off'}
                  </button>
                </div>
                {textOverlay.hasBackground && (
                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    {BG_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onUpdateOverlay(textOverlay.id, { backgroundColor: hex })}
                        style={{ backgroundColor: hex }}
                        className={`w-6 h-6 rounded-full border-2 ${
                          textOverlay.backgroundColor === hex ? 'border-cyan-400 scale-110' : 'border-white/20'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 rounded-lg bg-[#101014] border border-cyan-400/20 p-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-xs font-semibold text-white">AI Voice (Text-to-Speech)</span>
                  </div>
                  <span className="text-[10px] text-cyan-300">HI / EN</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <select
                    value={ttsVoice}
                    onChange={(e) => setTtsVoice(e.target.value as 'en-F' | 'en-M' | 'hi-F' | 'hi-M')}
                    className="col-span-2 rounded-md border border-white/10 bg-[#0F0F0F] px-2 py-1.5 text-[11px] text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="en-F">English · Female</option>
                    <option value="en-M">English · Male</option>
                    <option value="hi-F">Hindi · Female</option>
                    <option value="hi-M">Hindi · Male</option>
                  </select>
                  <select
                    value={ttsSpeed}
                    onChange={(e) => setTtsSpeed(Number(e.target.value))}
                    className="rounded-md border border-white/10 bg-[#0F0F0F] px-2 py-1.5 text-[11px] text-white focus:border-cyan-400 focus:outline-none font-mono-tabular"
                  >
                    <option value={0.9}>0.9x</option>
                    <option value={1}>1.0x</option>
                    <option value={1.2}>1.2x</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => speakTextOverlay(textOverlay.text || '')}
                  className={`w-full py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    isSpeakingTts
                      ? 'bg-rose-500 text-white'
                      : 'bg-cyan-400/15 hover:bg-cyan-400/25 border border-cyan-400/40 text-cyan-200'
                  }`}
                >
                  {isSpeakingTts ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeakingTts ? 'Stop Speech' : 'Text-to-Speech'}</span>
                </button>
                {ttsNotice && <p className="text-[11px] text-amber-300 leading-snug">{ttsNotice}</p>}
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelect({ track: 'overlay', id: textOverlay.id });
                  setAnimTargetPref('overlay');
                  onTabChange('animation');
                }}
                className="w-full py-2 rounded-lg bg-[#1E1E24] hover:bg-[#272730] border border-white/[0.08] text-xs font-medium text-cyan-300 flex items-center justify-center gap-1.5"
              >
                <Clapperboard className="w-3.5 h-3.5" />
                <span>Animate Text (In / Out / Combo / Text)</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-zinc-400">Add a text overlay or generate Auto Captions above.</p>
          )}
        </div>
      );
    }

    if (activeTab === 'stickers') {
      const stickerOverlay =
        activeOverlay?.kind === 'sticker' ? activeOverlay : project.overlays.find((o) => o.kind === 'sticker');
      const culturalStickers: { kind: StickerKind; label: string; glyph: string }[] = [
        { kind: 'jaiSevalal', label: 'जय सेवालाल', glyph: '🙏' },
        { kind: 'jaiGormati', label: 'जय गोरमाटी', glyph: '👑' },
        { kind: 'banjaraBorder', label: 'Mirror Border', glyph: '💠' },
        { kind: 'festiveFlame', label: 'Diya / Flame', glyph: '🪔' },
        { kind: 'nagadaDhol', label: 'Nagada Dhol', glyph: '🥁' },
      ];
      const stickers: { kind: StickerKind; label: string; glyph: string }[] = [
        { kind: 'like', label: 'Like', glyph: '❤' },
        { kind: 'subscribe', label: 'Subscribe', glyph: '🔔' },
        { kind: 'fire', label: 'Fire', glyph: '🔥' },
        { kind: 'star', label: 'Star', glyph: '⭐' },
      ];

      return (
        <div className="space-y-4">
          <div className="space-y-2 rounded-lg bg-gradient-to-br from-amber-500/10 via-[#16120B] to-orange-500/10 border border-amber-400/25 p-2.5">
            <span className="text-xs font-semibold text-amber-300 block">
              Gormati & Banjara Culture
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {culturalStickers.map((st) => (
                <button
                  key={st.kind}
                  type="button"
                  onClick={() => onAddSticker(st.kind)}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-[#1A1610] hover:bg-amber-400/20 border border-amber-400/25 py-2 px-2 text-xs font-semibold text-amber-100 transition-colors"
                >
                  <span>{st.glyph}</span>
                  <span className="truncate">{st.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-white block">Add Social & Emoji Sticker</span>
            <div className="grid grid-cols-2 gap-2">
              {stickers.map((st) => (
                <button
                  key={st.kind}
                  type="button"
                  onClick={() => onAddSticker(st.kind)}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#1E1E24] hover:bg-[#272730] border border-white/[0.06] py-2.5 text-xs font-medium text-zinc-100 transition-colors"
                >
                  <span>{st.glyph}</span>
                  <span>{st.label}</span>
                </button>
              ))}
            </div>
          </div>

          {stickerOverlay && (
            <div className="space-y-3 pt-2 border-t border-white/[0.06]">
              {renderKeyframeControls(
                'overlay',
                stickerOverlay.id,
                stickerOverlay.startTime,
                stickerOverlay.duration,
                stickerOverlay.keyframes
              )}

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300">Sticker Scale</span>
                  <span className="font-mono-tabular text-cyan-300">{stickerOverlay.scale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={3}
                  step={0.05}
                  value={stickerOverlay.scale}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateOverlay(stickerOverlay.id, { scale: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300">Duration</span>
                  <span className="font-mono-tabular text-cyan-300">{stickerOverlay.duration.toFixed(1)}s</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={15}
                  step={0.5}
                  value={stickerOverlay.duration}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    runRaf(() => onUpdateOverlay(stickerOverlay.id, { duration: v }));
                  }}
                  className="studio-range w-full"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelect({ track: 'overlay', id: stickerOverlay.id });
                  setAnimTargetPref('overlay');
                  onTabChange('animation');
                }}
                className="w-full py-2 rounded-lg bg-[#1E1E24] hover:bg-[#272730] border border-white/[0.08] text-xs font-medium text-cyan-300 flex items-center justify-center gap-1.5"
              >
                <Clapperboard className="w-3.5 h-3.5" />
                <span>Animate Sticker (In / Out / Combo)</span>
              </button>
            </div>
          )}
        </div>
      );
    }

    // Audio, Voiceover Recorder, Trending Beats & Built-in SFX Library Tab
    const filteredBeats =
      beatGenre === 'All' ? TRENDING_BEATS : TRENDING_BEATS.filter((b) => b.genre === beatGenre);
    const filteredSfx =
      sfxCategory === 'All' ? SFX_CATALOG : SFX_CATALOG.filter((s) => s.category === sfxCategory);

    return (
      <div className="space-y-4">
        {/* Built-in Live Voiceover Recorder */}
        <div className="space-y-2 rounded-lg bg-[#101014] border border-white/[0.06] p-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-rose-400" />
              <span className="text-xs font-semibold text-white">Voiceover Recorder</span>
            </div>
            {isRecordingVo && (
              <span className="font-mono-tabular text-[11px] font-semibold text-rose-400">
                REC {String(Math.floor(voSeconds / 60)).padStart(2, '0')}:{String(voSeconds % 60).padStart(2, '0')}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => void toggleVoiceoverRecording()}
            className={`w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              isRecordingVo
                ? 'bg-rose-500 hover:bg-rose-400 text-white'
                : 'bg-cyan-400/15 hover:bg-cyan-400/25 border border-cyan-400/35 text-cyan-300'
            }`}
          >
            {isRecordingVo ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isRecordingVo ? 'Stop & Save Voiceover' : 'Voiceover (Record)'}</span>
          </button>
          {voNotice && <p className="text-[11px] text-amber-300 leading-snug">{voNotice}</p>}
        </div>

        {/* Timeline Audio Tracks */}
        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-white block">Timeline Audio ({project.audioClips.length})</span>
          {project.audioClips.length === 0 ? (
            <p className="text-xs text-zinc-400">Add a Trending Beat below, record a Voiceover, or import audio.</p>
          ) : (
            <div className="space-y-1.5">
              {project.audioClips.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onSelect({ track: 'audio', id: a.id })}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs border transition-colors ${
                    activeAudio?.id === a.id
                      ? 'bg-emerald-500/20 border-cyan-400 text-white'
                      : 'bg-[#1E1E24] border-white/[0.06] text-zinc-300'
                  }`}
                >
                  <span className="truncate">{a.sourceType === 'sfx' ? `SFX: ${a.name}` : a.name}</span>
                  <span className="font-mono-tabular text-[11px] text-emerald-300 shrink-0 ml-2">
                    {a.reduceNoise ? 'NR · ' : ''}{Math.round(a.volume * 100)}%
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {activeAudio && (
          <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300">Track Volume</span>
                <span className="font-mono-tabular text-cyan-300">{Math.round(activeAudio.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={0.05}
                value={activeAudio.volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  runRaf(() => onUpdateAudioClip(activeAudio.id, { volume: v }));
                }}
                className="studio-range w-full"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-300">Audio Speed</span>
                <span className="font-mono-tabular text-cyan-300">{activeAudio.speed.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={4}
                step={0.05}
                value={activeAudio.speed}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  runRaf(() => onUpdateAudioClip(activeAudio.id, { speed: v }));
                }}
                className="studio-range w-full"
              />
            </div>

            {/* Reduce Noise & Beat Sync Controls */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onUpdateAudioClip(activeAudio.id, { reduceNoise: !activeAudio.reduceNoise })}
                className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition-colors flex items-center justify-center gap-1 ${
                  activeAudio.reduceNoise
                    ? 'bg-emerald-400 text-zinc-950 border-emerald-300'
                    : 'bg-[#1E1E24] text-zinc-200 border-white/[0.06] hover:bg-[#272730]'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{activeAudio.reduceNoise ? 'Noise Red. On' : 'Reduce Noise'}</span>
              </button>
              <button
                type="button"
                disabled={detectingBeatsId === activeAudio.id}
                onClick={() => {
                  setDetectingBeatsId(activeAudio.id);
                  Promise.resolve(onDetectBeats(activeAudio.id)).finally(() =>
                    setDetectingBeatsId(null)
                  );
                }}
                className="py-2 px-2 rounded-lg text-[11px] font-semibold border border-amber-400/35 bg-amber-400/15 hover:bg-amber-400/25 text-amber-200 transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {detectingBeatsId === activeAudio.id
                    ? 'Scanning...'
                    : activeAudio.beatMarkers?.length
                    ? `Beat Sync (${activeAudio.beatMarkers.length})`
                    : 'Beat Sync'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Trending Beats (15) & Sound Effects (15) Sub-Tabs */}
        <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#101014] p-1 border border-white/[0.06]">
            <button
              type="button"
              onClick={() => setAudioLibraryTab('beats')}
              className={`py-1.5 rounded-md text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                audioLibraryTab === 'beats'
                  ? 'bg-cyan-400 text-zinc-950'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Music className="w-3 h-3" />
              <span>Trending Beats (15)</span>
            </button>
            <button
              type="button"
              onClick={() => setAudioLibraryTab('sfx')}
              className={`py-1.5 rounded-md text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                audioLibraryTab === 'sfx'
                  ? 'bg-cyan-400 text-zinc-950'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Volume2 className="w-3 h-3" />
              <span>Sound FX (15)</span>
            </button>
          </div>

          {audioLibraryTab === 'beats' ? (
            <div className="space-y-2">
              <div className="flex items-center gap-1 overflow-x-auto studio-scroll pb-1">
                {(['All', 'Phonk', 'Lo-Fi', 'Vlog', 'Cinematic', 'Bass Drop', 'Acoustic'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setBeatGenre(g)}
                    className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      beatGenre === g
                        ? 'bg-cyan-400 text-zinc-950 font-semibold'
                        : 'bg-[#1E1E24] text-zinc-300 hover:text-white'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                {filteredBeats.map((beat) => (
                  <div
                    key={beat.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#1E1E24] border border-white/[0.06] px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-zinc-100 truncate">{beat.title}</div>
                      <div className="text-[10px] text-zinc-400 font-mono-tabular">
                        {beat.genre} · {beat.bpm} BPM · {beat.duration}s
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onPreviewBeat(beat.id)}
                        title={`Preview ${beat.title}`}
                        aria-label={`Preview ${beat.title}`}
                        className="p-1.5 rounded-md bg-[#121215] hover:bg-white/10 text-zinc-200 transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddBeatTrack(beat)}
                        title={`Add ${beat.title} to timeline with Beat Sync markers`}
                        aria-label={`Add ${beat.title} to timeline`}
                        className="p-1.5 rounded-md bg-cyan-400 hover:bg-cyan-300 text-zinc-950 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-1 overflow-x-auto studio-scroll pb-1">
                {(['All', 'Transition', 'Impact', 'UI / Pop', 'Crowd & FX'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSfxCategory(cat)}
                    className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      sfxCategory === cat
                        ? 'bg-cyan-400 text-zinc-950 font-semibold'
                        : 'bg-[#1E1E24] text-zinc-300 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                {filteredSfx.map((sfx) => (
                  <div
                    key={sfx.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#1E1E24] border border-white/[0.06] px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-zinc-100 truncate">{sfx.label}</div>
                      <div className="text-[10px] text-zinc-400 font-mono-tabular">
                        {sfx.category} · {sfx.duration.toFixed(2)}s
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onPreviewSfx(sfx.id)}
                        title={`Preview ${sfx.label}`}
                        aria-label={`Preview ${sfx.label}`}
                        className="p-1.5 rounded-md bg-[#121215] hover:bg-white/10 text-zinc-200 transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddSfx(sfx)}
                        title={`Add ${sfx.label} at playhead`}
                        aria-label={`Add ${sfx.label} to timeline`}
                        className="p-1.5 rounded-md bg-cyan-400 hover:bg-cyan-300 text-zinc-950 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Right Inspector Dock */}
      <aside className="hidden lg:flex w-[388px] shrink-0 border-l border-white/[0.08] bg-[#141418] flex-col">
        <div className="grid grid-cols-6 gap-1 p-2 border-b border-white/[0.06] bg-[#16161A]">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-cyan-400/15 text-cyan-300 border border-cyan-400/30'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto studio-scroll p-3.5">{renderPanelContent()}</div>
      </aside>

      {/* Mobile Docked Drawer BELOW Preview Stage */}
      {mobileSheetOpen && (
        <div
          className={`lg:hidden shrink-0 border-t border-white/10 bg-[#16161A] flex flex-col ${
            activeTab === 'animation' ? 'h-[285px]' : 'h-[250px]'
          }`}
        >
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/[0.06] shrink-0">
            <span className="text-xs font-semibold text-white">
              {TABS.find((t) => t.id === activeTab)?.label}
            </span>
            <button
              type="button"
              onClick={onCloseMobileSheet}
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#1E1E24] text-[11px] font-medium text-zinc-200 hover:text-white"
            >
              <span>Timeline</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto studio-scroll p-3">{renderPanelContent()}</div>
        </div>
      )}

      {/* Mobile Thumb-Zone Bottom Tool Bar */}
      <nav className="lg:hidden shrink-0 border-t border-white/[0.08] bg-[#141418] px-1 py-1 flex items-center gap-0.5 overflow-x-auto studio-scroll pb-safe">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id && mobileSheetOpen;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (active) {
                  onCloseMobileSheet();
                } else {
                  onTabChange(tab.id);
                }
              }}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] px-2 py-1 rounded-lg text-[10px] font-medium shrink-0 transition-colors ${
                active ? 'bg-cyan-400/15 text-cyan-300' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
