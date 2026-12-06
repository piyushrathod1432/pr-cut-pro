import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderPlus, X } from 'lucide-react';
import { DraftsModal } from './components/DraftsModal';
import { ExportModal } from './components/ExportModal';
import { InspectorPanel } from './components/InspectorPanel';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PreviewStage } from './components/PreviewStage';
import { QuickStartTip } from './components/QuickStartTip';
import { ShareQRModal } from './components/ShareQRModal';
import { TemplatesModal } from './components/TemplatesModal';
import { Timeline } from './components/Timeline';
import { TopBar } from './components/TopBar';
import { WelcomeSplash } from './components/WelcomeSplash';
import { createInitialSampleProject } from './data/sampleProject';
import { evaluateSpeedCurveMediaTime } from './engine/animationsEngine';
import {
  captureClipSnapshot,
  captureCoverFramePng,
  MediaRegistry,
  renderFrameAtTime,
} from './engine/canvasCompositor';
import { deleteDraft, listDrafts, renameDraft, saveDraft } from './engine/draftsDb';
import { parseMagicEditCommand } from './engine/magicEditParser';
import { SfxCatalogItem, StudioAudioEngine, TrendingBeatItem } from './engine/proceduralAudio';
import { ReelsTemplate } from './engine/templatesRegistry';
import {
  AspectRatio,
  AudioClip,
  CanvasBackgroundConfig,
  CaptionStyle,
  DEFAULT_ANIMATIONS,
  DEFAULT_CANVAS_BACKGROUND,
  DEFAULT_CHROMA_KEY,
  DEFAULT_FILTERS,
  DEFAULT_MASK,
  DraftRecord,
  EditorProject,
  ExportFps,
  ExportResolution,
  InspectorTab,
  Keyframe,
  OverlayItem,
  PipOverlayClip,
  ProceduralBeatId,
  ProceduralScene,
  Selection,
  SfxId,
  StickerKind,
  TransitionType,
  VideoClip,
} from './types/editor';

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

function reflowVideoClips(clips: VideoClip[]): VideoClip[] {
  const sorted = [...clips].sort((a, b) => a.startTime - b.startTime);
  let cursor = 0;
  return sorted.map((c) => {
    const next = { ...c, startTime: Number(cursor.toFixed(2)) };
    cursor += c.duration;
    return next;
  });
}

function collectUsedUrls(projects: EditorProject[]): Set<string> {
  const used = new Set<string>();
  for (const p of projects) {
    for (const v of p.videoClips) {
      if (v.mediaUrl?.startsWith('blob:')) used.add(v.mediaUrl);
    }
    for (const pip of p.pipClips || []) {
      if (pip.mediaUrl?.startsWith('blob:')) used.add(pip.mediaUrl);
    }
    for (const a of p.audioClips) {
      if (a.mediaUrl?.startsWith('blob:')) used.add(a.mediaUrl);
    }
  }
  return used;
}

export default function App() {
  const [project, setProject] = useState<EditorProject>(() => createInitialSampleProject());
  const [past, setPast] = useState<EditorProject[]>([]);
  const [future, setFuture] = useState<EditorProject[]>([]);

  const [playheadTime, setPlayheadTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [smooth60fps, setSmooth60fps] = useState(true);
  const [zoom, setZoom] = useState(48);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [activeTab, setActiveTab] = useState<InspectorTab>('clip');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  // Splash, Quick Start, Share QR & Before/After Compare state
  const [showSplash, setShowSplash] = useState(true);
  const [showQuickStart, setShowQuickStart] = useState(() => {
    try {
      return localStorage.getItem('pr_cut_pro_quickstart_dismissed') !== '1';
    } catch {
      return true;
    }
  });
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [compareActive, setCompareActive] = useState(false);
  const [compareSplit, setCompareSplit] = useState(0.5);

  // Drafts (IndexedDB auto-save) & Templates modal
  const [draftsModalOpen, setDraftsModalOpen] = useState(false);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [drafts, setDrafts] = useState<DraftRecord[]>([]);
  const [activeDraftId, setActiveDraftId] = useState(() => uid('draft'));
  const [activeDraftName, setActiveDraftName] = useState('PR Cut Pro Reel');

  // Export modal state
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [exportFileName, setExportFileName] = useState('pr-cut-pro-export.webm');
  const [exportMotionBlur, setExportMotionBlur] = useState(false);
  const [exportResolution, setExportResolution] = useState<ExportResolution>('1080p');
  const [exportFps, setExportFps] = useState<ExportFps>(30);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const templateFileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingTemplateFill, setPendingTemplateFill] = useState<{
    title: string;
    slotCount: number;
  } | null>(null);
  const audioEngineRef = useRef<StudioAudioEngine | null>(null);
  const registryRef = useRef<MediaRegistry>({
    videos: new Map(),
    images: new Map(),
  });
  const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const exportAbortRef = useRef<{ cancel: () => void } | null>(null);

  const playheadRef = useRef(playheadTime);
  playheadRef.current = playheadTime;
  const projectRef = useRef(project);
  projectRef.current = project;
  const smooth60fpsRef = useRef(smooth60fps);
  smooth60fpsRef.current = smooth60fps;
  const compareActiveRef = useRef(compareActive);
  compareActiveRef.current = compareActive;
  const compareSplitRef = useRef(compareSplit);
  compareSplitRef.current = compareSplit;
  const exportMotionBlurRef = useRef(exportMotionBlur);
  exportMotionBlurRef.current = exportMotionBlur;
  const exportResolutionRef = useRef(exportResolution);
  exportResolutionRef.current = exportResolution;
  const exportFpsRef = useRef(exportFps);
  exportFpsRef.current = exportFps;
  const autoPreviewStopAtRef = useRef<number | null>(null);

  const getAudioEngine = () => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = new StudioAudioEngine();
    }
    return audioEngineRef.current;
  };

  // Load drafts list from IndexedDB on mount
  useEffect(() => {
    void listDrafts().then(setDrafts);
  }, []);

  // Debounced 2-second auto-save to IndexedDB (skip empty initial project)
  useEffect(() => {
    const hasContent =
      project.videoClips.length > 0 ||
      (project.pipClips?.length || 0) > 0 ||
      project.overlays.length > 0 ||
      project.audioClips.length > 0;
    if (!hasContent) return;

    const timer = window.setTimeout(() => {
      const record: DraftRecord = {
        id: activeDraftId,
        name: activeDraftName,
        updatedAt: Date.now(),
        project,
      };
      void saveDraft(record).then(() => listDrafts().then(setDrafts));
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [project, activeDraftId, activeDraftName]);

  // Strict memory cleanup: revoke unused blob: URLs whenever history/project changes
  useEffect(() => {
    const used = collectUsedUrls([project, ...past, ...future]);
    for (const url of Array.from(objectUrlsRef.current)) {
      if (!used.has(url)) {
        URL.revokeObjectURL(url);
        objectUrlsRef.current.delete(url);
        const vid = registryRef.current.videos.get(url);
        if (vid) {
          vid.pause();
          vid.removeAttribute('src');
          vid.load();
          registryRef.current.videos.delete(url);
        }
        registryRef.current.images.delete(url);
        const aud = audioElementsRef.current.get(url);
        if (aud) {
          aud.pause();
          aud.removeAttribute('src');
          aud.load();
          audioElementsRef.current.delete(url);
        }
      }
    }
  }, [project, past, future]);

  // Full cleanup on unmount
  useEffect(() => {
    return () => {
      for (const url of objectUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
      objectUrlsRef.current.clear();
    };
  }, []);

  const totalDuration = useMemo(() => {
    const maxVid = project.videoClips.reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
    const maxPip = (project.pipClips || []).reduce((m, p) => Math.max(m, p.startTime + p.duration), 0);
    const maxOv = project.overlays.reduce((m, o) => Math.max(m, o.startTime + o.duration), 0);
    const maxAud = project.audioClips.reduce((m, a) => Math.max(m, a.startTime + a.duration), 0);
    return Math.max(1, Number(Math.max(maxVid, maxPip, maxOv, maxAud).toFixed(2)));
  }, [project]);

  const commitProject = useCallback(
    (updater: (prev: EditorProject) => EditorProject, recordHistory = true) => {
      setProject((prev) => {
        const next = updater(prev);
        projectRef.current = next;
        if (recordHistory) {
          setPast((p) => [...p.slice(-39), prev]);
          setFuture([]);
        }
        return next;
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [projectRef.current, ...f]);
    projectRef.current = previous;
    setProject(previous);
  }, [past]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, projectRef.current]);
    projectRef.current = next;
    setProject(next);
  }, [future]);

  // Global Ctrl+Z / Ctrl+Y Undo & Redo keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const tag = (document.activeElement?.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  // Synchronize HTMLVideoElement and HTMLAudioElement instances at a specific time
  const syncMediaElementsAtTime = useCallback((t: number, playing: boolean) => {
    const proj = projectRef.current;
    const engine = audioEngineRef.current;
    const ua =
      typeof navigator !== 'undefined'
        ? (navigator as Navigator & {
            userActivation?: { isActive?: boolean; hasBeenActive?: boolean };
          }).userActivation
        : undefined;
    const hasMediaActivation = !ua || Boolean(ua.isActive || ua.hasBeenActive);

    for (const [url, vid] of registryRef.current.videos.entries()) {
      const activeClip = proj.videoClips.find(
        (c) =>
          c.sourceType === 'video' &&
          c.mediaUrl === url &&
          t >= c.startTime &&
          t <= c.startTime + c.duration
      );

      const activePip = !activeClip
        ? (proj.pipClips || []).find(
            (p) =>
              p.sourceType === 'video' &&
              p.mediaUrl === url &&
              t >= p.startTime &&
              t <= p.startTime + p.duration
          )
        : undefined;

      if (activeClip) {
        const elapsed = Math.max(0, t - activeClip.startTime);
        const mappedOffset = evaluateSpeedCurveMediaTime(
          elapsed,
          activeClip.duration,
          activeClip.speed,
          activeClip.speedCurvePreset || 'none',
          activeClip.speedCurvePoints
        );
        const totalSpan = activeClip.reversed
          ? evaluateSpeedCurveMediaTime(
              activeClip.duration,
              activeClip.duration,
              activeClip.speed,
              activeClip.speedCurvePreset || 'none',
              activeClip.speedCurvePoints
            )
          : 0;
        const resolvedOffset = activeClip.reversed
          ? Math.max(0, totalSpan - mappedOffset)
          : mappedOffset;
        const targetMediaTime = Math.min(
          Math.max(0, activeClip.sourceOffset + resolvedOffset),
          Math.max(0.05, (vid.duration || activeClip.mediaDuration) - 0.05)
        );
        if (activeClip.reversed) {
          if (!vid.paused) vid.pause();
          if (playing && engine?.hasContext()) {
            engine.attachMediaElement(vid, 0);
          } else {
            vid.volume = 0;
          }
          if (!vid.seeking && Math.abs(vid.currentTime - targetMediaTime) > 0.025) {
            vid.currentTime = targetMediaTime;
          }
        } else {
          vid.playbackRate = Math.max(0.25, Math.min(4, activeClip.speed));
          if (engine?.hasContext()) {
            engine.attachMediaElement(vid, activeClip.volume);
          } else {
            vid.volume = Math.min(1, Math.max(0, activeClip.volume));
          }
          if (Math.abs(vid.currentTime - targetMediaTime) > (playing ? 0.25 : 0.04)) {
            vid.currentTime = targetMediaTime;
          }
          if (playing && vid.paused && vid.readyState >= 2 && hasMediaActivation) {
            void vid.play().catch(() => {});
          } else if (!playing && !vid.paused) {
            vid.pause();
          }
        }
      } else if (activePip) {
        const elapsed = Math.max(0, t - activePip.startTime);
        const targetMediaTime = Math.min(
          Math.max(0, activePip.sourceOffset + elapsed),
          Math.max(0.05, (vid.duration || activePip.mediaDuration) - 0.05)
        );
        vid.playbackRate = 1;
        if (engine?.hasContext()) {
          engine.attachMediaElement(vid, 0);
        } else {
          vid.volume = 0;
        }
        if (Math.abs(vid.currentTime - targetMediaTime) > (playing ? 0.25 : 0.04)) {
          vid.currentTime = targetMediaTime;
        }
        if (playing && vid.paused && vid.readyState >= 2 && hasMediaActivation) {
          void vid.play().catch(() => {});
        } else if (!playing && !vid.paused) {
          vid.pause();
        }
      } else if (!vid.paused) {
        vid.pause();
      }
    }

    for (const [url, aud] of audioElementsRef.current.entries()) {
      const activeAudio = proj.audioClips.find(
        (a) =>
          a.sourceType === 'audio' &&
          a.mediaUrl === url &&
          t >= a.startTime &&
          t <= a.startTime + a.duration
      );
      if (activeAudio) {
        const targetTime = Math.min(
          Math.max(0, activeAudio.sourceOffset + (t - activeAudio.startTime) * activeAudio.speed),
          Math.max(0.05, (aud.duration || activeAudio.mediaDuration) - 0.05)
        );
        aud.playbackRate = activeAudio.speed;
        if (engine?.hasContext()) {
          engine.attachMediaElement(aud, activeAudio.volume, Boolean(activeAudio.reduceNoise));
        } else {
          aud.volume = Math.min(1, Math.max(0, activeAudio.volume));
        }
        if (Math.abs(aud.currentTime - targetTime) > (playing ? 0.25 : 0.04)) {
          aud.currentTime = targetTime;
        }
        if (playing && aud.paused && aud.readyState >= 2 && hasMediaActivation) {
          void aud.play().catch(() => {});
        } else if (!playing && !aud.paused) {
          aud.pause();
        }
      } else if (!aud.paused) {
        aud.pause();
      }
    }
  }, []);

  // Redraw canvas whenever project, smooth60fps, compare, or playheadTime updates while paused
  useEffect(() => {
    if (isPlaying || isExporting) return;
    syncMediaElementsAtTime(playheadTime, false);
    if (canvasRef.current) {
      renderFrameAtTime(canvasRef.current, project, playheadTime, registryRef.current, {
        isExport: false,
        smooth60fps,
        compareSplit: compareActive ? compareSplit : null,
      });
    }
  }, [project, playheadTime, isPlaying, isExporting, smooth60fps, compareActive, compareSplit, syncMediaElementsAtTime]);

  // Single guarded 60fps playback animation loop
  useEffect(() => {
    if (!isPlaying || isExporting) {
      audioEngineRef.current?.stopAllProcedural();
      syncMediaElementsAtTime(playheadRef.current, false);
      return;
    }

    const engine = getAudioEngine();
    engine.schedulePlayback(
      playheadRef.current,
      projectRef.current.audioClips,
      projectRef.current.videoClips,
      false
    );

    let active = true;
    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSyncMs = lastTs;

    const tick = (now: number) => {
      if (!active) return;
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      let nextT = playheadRef.current + dt;

      if (autoPreviewStopAtRef.current !== null && nextT >= autoPreviewStopAtRef.current) {
        const stopT = Math.min(totalDuration, autoPreviewStopAtRef.current);
        autoPreviewStopAtRef.current = null;
        playheadRef.current = stopT;
        setPlayheadTime(stopT);
        syncMediaElementsAtTime(stopT, false);
        if (canvasRef.current) {
          renderFrameAtTime(canvasRef.current, projectRef.current, stopT, registryRef.current, {
            isExport: false,
            smooth60fps: smooth60fpsRef.current,
            compareSplit: compareActiveRef.current ? compareSplitRef.current : null,
          });
        }
        setIsPlaying(false);
        return;
      }

      if (nextT >= totalDuration) {
        nextT = 0;
        engine.schedulePlayback(0, projectRef.current.audioClips, projectRef.current.videoClips, false);
      }

      playheadRef.current = nextT;
      if (now - lastUiSyncMs >= 33) {
        lastUiSyncMs = now;
        setPlayheadTime(nextT);
      }
      syncMediaElementsAtTime(nextT, true);

      if (canvasRef.current) {
        renderFrameAtTime(canvasRef.current, projectRef.current, nextT, registryRef.current, {
          isExport: false,
          smooth60fps: smooth60fpsRef.current,
          compareSplit: compareActiveRef.current ? compareSplitRef.current : null,
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      engine.stopAllProcedural();
    };
  }, [isPlaying, isExporting, totalDuration, syncMediaElementsAtTime]);

  const handleTogglePlay = () => {
    autoPreviewStopAtRef.current = null;
    getAudioEngine().ensureContext(true);
    setIsPlaying((p) => !p);
  };

  const handleSeek = (t: number) => {
    autoPreviewStopAtRef.current = null;
    const clamped = Math.max(0, Math.min(totalDuration, t));
    playheadRef.current = clamped;
    setPlayheadTime(clamped);
    syncMediaElementsAtTime(clamped, isPlaying);
    if (isPlaying) {
      getAudioEngine().schedulePlayback(clamped, projectRef.current.audioClips, projectRef.current.videoClips);
    }
  };

  const handleTriggerAnimationPreview = useCallback(
    (
      layerStart: number,
      layerDuration: number,
      mode: 'in' | 'out' | 'combo' | 'text',
      animDuration: number
    ) => {
      const dur = Math.max(0.25, animDuration || 0.7);
      let previewStart = layerStart;
      let previewEnd = layerStart + Math.min(layerDuration, Math.max(1.2, dur + 0.45));

      if (mode === 'out') {
        previewStart = Math.max(layerStart, layerStart + layerDuration - Math.max(0.85, dur + 0.25));
        previewEnd = layerStart + layerDuration;
      } else if (mode === 'combo') {
        previewStart = layerStart;
        previewEnd = Math.min(layerStart + layerDuration, layerStart + Math.max(1.8, dur * 1.5));
      } else if (mode === 'text') {
        previewStart = layerStart;
        previewEnd = Math.min(layerStart + layerDuration, layerStart + Math.max(1.6, dur + 0.5));
      }

      getAudioEngine().ensureContext(true);
      autoPreviewStopAtRef.current = previewEnd;
      playheadRef.current = previewStart;
      setPlayheadTime(previewStart);
      if (isPlaying) {
        getAudioEngine().schedulePlayback(
          previewStart,
          projectRef.current.audioClips,
          projectRef.current.videoClips
        );
      } else {
        setIsPlaying(true);
      }
    },
    [isPlaying]
  );

  const handleSelect = (sel: Selection | null) => {
    setSelection(sel);
    if (!sel) return;
    if (sel.track === 'video') {
      setActiveTab((prev) =>
        prev === 'pip' || prev === 'text' || prev === 'stickers' || prev === 'audio' ? 'clip' : prev
      );
    } else if (sel.track === 'pip') {
      setActiveTab((prev) => (prev === 'mask' || prev === 'animation' ? prev : 'pip'));
    } else if (sel.track === 'overlay') {
      const ov = projectRef.current.overlays.find((o) => o.id === sel.id);
      if (ov) setActiveTab(ov.kind === 'text' ? 'text' : 'stickers');
    } else if (sel.track === 'audio') {
      setActiveTab('audio');
    }
  };

  const handleTabChange = (tab: InspectorTab) => {
    if (tab === 'animation' && (!selection || selection.track === 'audio')) {
      const proj = projectRef.current;
      const t = playheadRef.current;
      const vidAtPlayhead =
        proj.videoClips.find((c) => t >= c.startTime && t <= c.startTime + c.duration) ||
        proj.videoClips[0];
      if (vidAtPlayhead) {
        setSelection({ track: 'video', id: vidAtPlayhead.id });
      } else {
        const ovAtPlayhead =
          proj.overlays.find((o) => t >= o.startTime && t <= o.startTime + o.duration) ||
          proj.overlays[0];
        if (ovAtPlayhead) {
          setSelection({ track: 'overlay', id: ovAtPlayhead.id });
        }
      }
    }
    setActiveTab(tab);
    setMobileSheetOpen(true);
  };

  const handleImportFiles = async (files: FileList) => {
    const fileArray = Array.from(files);
    for (const file of fileArray) {
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.add(url);
      const cleanName = file.name.replace(/\.[^/.]+$/, '');

      if (file.type.startsWith('video/')) {
        const vid = document.createElement('video');
        vid.src = url;
        vid.crossOrigin = 'anonymous';
        vid.playsInline = true;
        vid.preload = 'auto';
        await new Promise<void>((resolve) => {
          vid.onloadedmetadata = () => resolve();
          vid.onerror = () => resolve();
        });
        const dur = Number((vid.duration && isFinite(vid.duration) ? vid.duration : 5).toFixed(2));
        registryRef.current.videos.set(url, vid);

        const newClip: VideoClip = {
          id: uid('vid'),
          name: cleanName,
          sourceType: 'video',
          mediaUrl: url,
          startTime: 0,
          duration: dur,
          sourceOffset: 0,
          mediaDuration: dur,
          speed: 1,
          speedCurvePreset: 'none',
          speedCurvePoints: [1, 1, 1, 1, 1],
          volume: 1,
          rotation: 0,
          flipH: false,
          flipV: false,
          filters: { ...DEFAULT_FILTERS },
          chromaKey: { ...DEFAULT_CHROMA_KEY },
          effect: 'none',
          effectIntensity: 75,
          effectSpeed: 1,
          effectColor: '#22D3EE',
          animations: { ...DEFAULT_ANIMATIONS },
          keyframes: [],
          transitionIn: 'none',
        };
        commitProject((prev) => {
          const end = prev.videoClips.reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
          return {
            ...prev,
            videoClips: reflowVideoClips([...prev.videoClips, { ...newClip, startTime: end }]),
          };
        });
        setSelection({ track: 'video', id: newClip.id });
      } else if (file.type.startsWith('image/')) {
        const img = new Image();
        img.src = url;
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
        registryRef.current.images.set(url, img);

        const newClip: VideoClip = {
          id: uid('img'),
          name: cleanName,
          sourceType: 'image',
          mediaUrl: url,
          startTime: 0,
          duration: 4.0,
          sourceOffset: 0,
          mediaDuration: 10,
          speed: 1,
          speedCurvePreset: 'none',
          speedCurvePoints: [1, 1, 1, 1, 1],
          volume: 0,
          rotation: 0,
          flipH: false,
          flipV: false,
          filters: { ...DEFAULT_FILTERS },
          chromaKey: { ...DEFAULT_CHROMA_KEY },
          effect: 'none',
          effectIntensity: 75,
          effectSpeed: 1,
          effectColor: '#22D3EE',
          animations: { ...DEFAULT_ANIMATIONS, inType: 'fadeIn' },
          keyframes: [],
          transitionIn: 'fade',
        };
        commitProject((prev) => {
          const end = prev.videoClips.reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
          return {
            ...prev,
            videoClips: reflowVideoClips([...prev.videoClips, { ...newClip, startTime: end }]),
          };
        });
        setSelection({ track: 'video', id: newClip.id });
      } else if (file.type.startsWith('audio/')) {
        const aud = document.createElement('audio');
        aud.src = url;
        aud.preload = 'auto';
        await new Promise<void>((resolve) => {
          aud.onloadedmetadata = () => resolve();
          aud.onerror = () => resolve();
        });
        const dur = Number((aud.duration && isFinite(aud.duration) ? aud.duration : 8).toFixed(2));
        audioElementsRef.current.set(url, aud);

        const newAudio: AudioClip = {
          id: uid('aud'),
          name: cleanName,
          sourceType: 'audio',
          mediaUrl: url,
          startTime: Math.max(0, playheadRef.current),
          duration: dur,
          sourceOffset: 0,
          mediaDuration: dur,
          volume: 1,
          speed: 1,
        };
        commitProject((prev) => ({
          ...prev,
          audioClips: [...prev.audioClips, newAudio],
        }));
        setSelection({ track: 'audio', id: newAudio.id });
      }
    }
  };

  const handleImportPipFiles = async (files: FileList) => {
    const fileArray = Array.from(files);
    for (const file of fileArray) {
      if (!file.type.startsWith('video/') && !file.type.startsWith('image/')) continue;
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.add(url);
      const cleanName = file.name.replace(/\.[^/.]+$/, '');

      let dur = 4.5;
      let sourceType: 'video' | 'image' = 'image';
      if (file.type.startsWith('video/')) {
        sourceType = 'video';
        const vid = document.createElement('video');
        vid.src = url;
        vid.crossOrigin = 'anonymous';
        vid.playsInline = true;
        vid.preload = 'auto';
        await new Promise<void>((resolve) => {
          vid.onloadedmetadata = () => resolve();
          vid.onerror = () => resolve();
        });
        dur = Number((vid.duration && isFinite(vid.duration) ? vid.duration : 5).toFixed(2));
        registryRef.current.videos.set(url, vid);
      } else {
        const img = new Image();
        img.src = url;
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
        registryRef.current.images.set(url, img);
      }

      const newPip: PipOverlayClip = {
        id: uid('pip'),
        name: cleanName,
        sourceType,
        mediaUrl: url,
        startTime: Number(playheadRef.current.toFixed(2)),
        duration: dur,
        sourceOffset: 0,
        mediaDuration: dur,
        x: 0.7,
        y: 0.28,
        scale: 0.42,
        rotation: 0,
        opacity: 1,
        blendMode: 'source-over',
        chromaKey: { ...DEFAULT_CHROMA_KEY },
        mask: { ...DEFAULT_MASK },
        animations: { ...DEFAULT_ANIMATIONS, inType: 'popUp', inDuration: 0.45 },
        keyframes: [],
      };
      commitProject((prev) => ({
        ...prev,
        pipClips: [...(prev.pipClips || []), newPip],
      }));
      setSelection({ track: 'pip', id: newPip.id });
      setActiveTab('pip');
      setMobileSheetOpen(true);
    }
  };

  const handleAddProceduralPip = (scene: ProceduralScene, chromaGreen = false) => {
    const newPip: PipOverlayClip = {
      id: uid('pip'),
      name: chromaGreen ? 'Green Screen PIP' : 'Neon Scene PIP',
      sourceType: 'procedural',
      proceduralScene: scene,
      startTime: Number(playheadRef.current.toFixed(2)),
      duration: 4.5,
      sourceOffset: 0,
      mediaDuration: 12,
      x: 0.7,
      y: 0.3,
      scale: 0.42,
      rotation: 0,
      opacity: 1,
      blendMode: chromaGreen ? 'source-over' : 'screen',
      chromaKey: chromaGreen
        ? { enabled: true, color: '#090D1F', tolerance: 42, feather: 14 }
        : { ...DEFAULT_CHROMA_KEY },
      mask: { ...DEFAULT_MASK, shape: chromaGreen ? 'none' : 'rect', feather: 6 },
      animations: { ...DEFAULT_ANIMATIONS, inType: 'popUp', inDuration: 0.45 },
      keyframes: [],
    };
    commitProject((prev) => ({
      ...prev,
      pipClips: [...(prev.pipClips || []), newPip],
    }));
    setSelection({ track: 'pip', id: newPip.id });
    setActiveTab('pip');
  };

  const handleReplaceClipMedia = async (target: 'video' | 'pip', id: string, file: File) => {
    if (!file.type.startsWith('video/') && !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.add(url);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');

    let sourceType: 'video' | 'image' = 'image';
    let mediaDuration = 10;
    if (file.type.startsWith('video/')) {
      sourceType = 'video';
      const vid = document.createElement('video');
      vid.src = url;
      vid.crossOrigin = 'anonymous';
      vid.playsInline = true;
      vid.preload = 'auto';
      await new Promise<void>((resolve) => {
        vid.onloadedmetadata = () => resolve();
        vid.onerror = () => resolve();
      });
      mediaDuration = Number((vid.duration && isFinite(vid.duration) ? vid.duration : 5).toFixed(2));
      registryRef.current.videos.set(url, vid);
    } else {
      const img = new Image();
      img.src = url;
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
      registryRef.current.images.set(url, img);
    }

    if (target === 'video') {
      commitProject((prev) => ({
        ...prev,
        videoClips: prev.videoClips.map((c) =>
          c.id === id
            ? {
                ...c,
                name: cleanName,
                sourceType,
                mediaUrl: url,
                sourceOffset: 0,
                mediaDuration,
              }
            : c
        ),
      }));
    } else {
      commitProject((prev) => ({
        ...prev,
        pipClips: (prev.pipClips || []).map((p) =>
          p.id === id
            ? {
                ...p,
                name: cleanName,
                sourceType,
                mediaUrl: url,
                sourceOffset: 0,
                mediaDuration,
              }
            : p
        ),
      }));
    }
  };

  const handleFreezeFrame = async (videoId: string) => {
    const clip = projectRef.current.videoClips.find((c) => c.id === videoId);
    if (!clip) return;
    setIsPlaying(false);

    const t = playheadRef.current;
    const snapTime =
      t >= clip.startTime && t <= clip.startTime + clip.duration
        ? t
        : Number((clip.startTime + clip.duration * 0.5).toFixed(2));

    const snapshot = await captureClipSnapshot(projectRef.current, clip, snapTime, registryRef.current);
    if (!snapshot) return;

    objectUrlsRef.current.add(snapshot.url);
    registryRef.current.images.set(snapshot.url, snapshot.img);

    const freezeClip: VideoClip = {
      id: uid('freeze'),
      name: `${clip.name} Freeze`,
      sourceType: 'image',
      mediaUrl: snapshot.url,
      startTime: Number(snapTime.toFixed(2)),
      duration: 3.0,
      sourceOffset: 0,
      mediaDuration: 10,
      speed: 1,
      speedCurvePreset: 'none',
      speedCurvePoints: [1, 1, 1, 1, 1],
      volume: 0,
      rotation: 0,
      flipH: false,
      flipV: false,
      filters: { ...DEFAULT_FILTERS },
      chromaKey: { ...DEFAULT_CHROMA_KEY },
      effect: 'none',
      effectIntensity: 75,
      effectSpeed: 1,
      effectColor: '#22D3EE',
      animations: { ...DEFAULT_ANIMATIONS },
      keyframes: [],
      transitionIn: 'none',
    };

    const canSplitAroundFreeze =
      snapTime > clip.startTime + 0.15 && snapTime < clip.startTime + clip.duration - 0.15;

    commitProject((prev) => ({
      ...prev,
      videoClips: reflowVideoClips(
        prev.videoClips.flatMap((c) => {
          if (c.id !== clip.id) return [c];
          if (canSplitAroundFreeze) {
            const firstDur = Number((snapTime - c.startTime).toFixed(2));
            const secondDur = Number((c.duration - firstDur).toFixed(2));
            const secondPart: VideoClip = {
              ...c,
              id: uid('vid'),
              name: `${c.name} (2)`,
              startTime: Number((snapTime + 3.0).toFixed(2)),
              duration: secondDur,
              sourceOffset: c.sourceOffset + firstDur * c.speed,
              keyframes: [],
              transitionIn: 'none',
            };
            return [{ ...c, duration: firstDur }, freezeClip, secondPart];
          }
          return [c, { ...freezeClip, startTime: Number((c.startTime + c.duration).toFixed(2)) }];
        })
      ),
    }));
    setSelection({ track: 'video', id: freezeClip.id });
  };

  const handleAddVoiceoverAudio = async (blob: Blob, durationSec: number) => {
    const url = URL.createObjectURL(blob);
    objectUrlsRef.current.add(url);
    const aud = document.createElement('audio');
    aud.src = url;
    aud.preload = 'auto';
    await new Promise<void>((resolve) => {
      aud.onloadedmetadata = () => resolve();
      aud.onerror = () => resolve();
    });
    const actualDur =
      aud.duration && isFinite(aud.duration) && aud.duration > 0.2
        ? Number(aud.duration.toFixed(2))
        : durationSec;
    audioElementsRef.current.set(url, aud);

    const voClip: AudioClip = {
      id: uid('vo'),
      name: `Voiceover ${projectRef.current.audioClips.length + 1}`,
      sourceType: 'audio',
      mediaUrl: url,
      startTime: Number(playheadRef.current.toFixed(2)),
      duration: actualDur,
      sourceOffset: 0,
      mediaDuration: actualDur,
      volume: 1.15,
      speed: 1,
      reduceNoise: true,
    };
    commitProject((prev) => ({
      ...prev,
      audioClips: [...prev.audioClips, voClip],
    }));
    setSelection({ track: 'audio', id: voClip.id });
  };

  const handleDetectBeats = async (audioId: string) => {
    const clip = projectRef.current.audioClips.find((a) => a.id === audioId);
    if (!clip) return;
    const markers = await getAudioEngine().detectBeatMarkers(clip);
    handleUpdateAudioClip(audioId, { beatMarkers: markers });
  };

  const handlePreviewBeat = (beatId: ProceduralBeatId) => {
    getAudioEngine().previewBeat(beatId);
  };

  const handleAddBeatTrack = (beat: TrendingBeatItem) => {
    getAudioEngine().previewBeat(beat.id);
    const clipId = uid('beat');
    const dur = Math.max(beat.duration, totalDuration);
    const beatClip: AudioClip = {
      id: clipId,
      name: `${beat.title} (${beat.genre})`,
      sourceType: 'procedural',
      proceduralTrackId: beat.id,
      startTime: 0,
      duration: dur,
      sourceOffset: 0,
      mediaDuration: beat.duration,
      volume: 0.85,
      speed: 1,
    };
    commitProject((prev) => ({
      ...prev,
      audioClips: [...prev.audioClips, beatClip],
    }));
    setSelection({ track: 'audio', id: clipId });
    void getAudioEngine()
      .detectBeatMarkers(beatClip)
      .then((markers) => {
        commitProject(
          (prev) => ({
            ...prev,
            audioClips: prev.audioClips.map((a) => (a.id === clipId ? { ...a, beatMarkers: markers } : a)),
          }),
          false
        );
      });
  };

  const handleSplitAtPlayhead = () => {
    const t = playheadRef.current;

    if (selection?.track === 'pip') {
      const pip = (project.pipClips || []).find((p) => p.id === selection.id);
      if (pip && t > pip.startTime + 0.25 && t < pip.startTime + pip.duration - 0.25) {
        const firstDur = Number((t - pip.startTime).toFixed(2));
        const secondDur = Number((pip.duration - firstDur).toFixed(2));
        const copy: PipOverlayClip = {
          ...pip,
          id: uid('pip'),
          startTime: t,
          duration: secondDur,
          sourceOffset: pip.sourceOffset + firstDur,
          keyframes: [],
        };
        commitProject((prev) => ({
          ...prev,
          pipClips: (prev.pipClips || []).flatMap((p) =>
            p.id === pip.id ? [{ ...p, duration: firstDur }, copy] : [p]
          ),
        }));
        setSelection({ track: 'pip', id: copy.id });
        return;
      }
    }

    if (selection?.track === 'overlay') {
      const ov = project.overlays.find((o) => o.id === selection.id);
      if (ov && t > ov.startTime + 0.25 && t < ov.startTime + ov.duration - 0.25) {
        const firstDur = Number((t - ov.startTime).toFixed(2));
        const secondDur = Number((ov.duration - firstDur).toFixed(2));
        const copy: OverlayItem = { ...ov, id: uid('ov'), startTime: t, duration: secondDur, keyframes: [] };
        commitProject((prev) => ({
          ...prev,
          overlays: prev.overlays.flatMap((o) => (o.id === ov.id ? [{ ...o, duration: firstDur }, copy] : [o])),
        }));
        setSelection({ track: 'overlay', id: copy.id });
        return;
      }
    }

    if (selection?.track === 'audio') {
      const aud = project.audioClips.find((a) => a.id === selection.id);
      if (aud && t > aud.startTime + 0.25 && t < aud.startTime + aud.duration - 0.25) {
        const firstDur = Number((t - aud.startTime).toFixed(2));
        const secondDur = Number((aud.duration - firstDur).toFixed(2));
        const copy: AudioClip = {
          ...aud,
          id: uid('aud'),
          startTime: t,
          duration: secondDur,
          sourceOffset: aud.sourceOffset + firstDur * aud.speed,
        };
        commitProject((prev) => ({
          ...prev,
          audioClips: prev.audioClips.flatMap((a) => (a.id === aud.id ? [{ ...a, duration: firstDur }, copy] : [a])),
        }));
        setSelection({ track: 'audio', id: copy.id });
        return;
      }
    }

    const vid = project.videoClips.find(
      (c) => t > c.startTime + 0.25 && t < c.startTime + c.duration - 0.25
    );
    if (!vid) return;
    const firstDur = Number((t - vid.startTime).toFixed(2));
    const secondDur = Number((vid.duration - firstDur).toFixed(2));
    const secondClip: VideoClip = {
      ...vid,
      id: uid('vid'),
      name: `${vid.name} (2)`,
      startTime: t,
      duration: secondDur,
      sourceOffset: vid.sourceOffset + firstDur * vid.speed,
      keyframes: [],
      transitionIn: 'none',
    };
    commitProject((prev) => ({
      ...prev,
      videoClips: reflowVideoClips(
        prev.videoClips.flatMap((c) => (c.id === vid.id ? [{ ...c, duration: firstDur }, secondClip] : [c]))
      ),
    }));
    setSelection({ track: 'video', id: secondClip.id });
  };

  const handleDeleteSelected = () => {
    if (!selection) return;
    commitProject((prev) => {
      if (selection.track === 'video') {
        return {
          ...prev,
          videoClips: reflowVideoClips(prev.videoClips.filter((c) => c.id !== selection.id)),
        };
      }
      if (selection.track === 'pip') {
        return {
          ...prev,
          pipClips: (prev.pipClips || []).filter((p) => p.id !== selection.id),
        };
      }
      if (selection.track === 'overlay') {
        return {
          ...prev,
          overlays: prev.overlays.filter((o) => o.id !== selection.id),
        };
      }
      return {
        ...prev,
        audioClips: prev.audioClips.filter((a) => a.id !== selection.id),
      };
    });
    setSelection(null);
  };

  const handleToggleKeyframe = (target: 'video' | 'pip' | 'overlay', id: string) => {
    const t = playheadRef.current;
    commitProject((prev) => {
      if (target === 'video') {
        return {
          ...prev,
          videoClips: prev.videoClips.map((c) => {
            if (c.id !== id) return c;
            const localTime = Number(Math.max(0, Math.min(c.duration, t - c.startTime)).toFixed(2));
            const existing = (c.keyframes || []).find((k) => Math.abs(k.time - localTime) <= 0.15);
            if (existing) {
              return { ...c, keyframes: c.keyframes.filter((k) => k.id !== existing.id) };
            }
            const nextKf: Keyframe = {
              id: uid('kf'),
              time: localTime,
              x: 0.5,
              y: 0.5,
              scale: 1,
              rotation: 0,
              opacity: 1,
            };
            return { ...c, keyframes: [...(c.keyframes || []), nextKf].sort((a, b) => a.time - b.time) };
          }),
        };
      }
      if (target === 'pip') {
        return {
          ...prev,
          pipClips: (prev.pipClips || []).map((p) => {
            if (p.id !== id) return p;
            const localTime = Number(Math.max(0, Math.min(p.duration, t - p.startTime)).toFixed(2));
            const existing = (p.keyframes || []).find((k) => Math.abs(k.time - localTime) <= 0.15);
            if (existing) {
              return { ...p, keyframes: p.keyframes.filter((k) => k.id !== existing.id) };
            }
            const nextKf: Keyframe = {
              id: uid('kf'),
              time: localTime,
              x: p.x,
              y: p.y,
              scale: p.scale,
              rotation: p.rotation,
              opacity: p.opacity,
            };
            return { ...p, keyframes: [...(p.keyframes || []), nextKf].sort((a, b) => a.time - b.time) };
          }),
        };
      }
      return {
        ...prev,
        overlays: prev.overlays.map((o) => {
          if (o.id !== id) return o;
          const localTime = Number(Math.max(0, Math.min(o.duration, t - o.startTime)).toFixed(2));
          const existing = (o.keyframes || []).find((k) => Math.abs(k.time - localTime) <= 0.15);
          if (existing) {
            return { ...o, keyframes: o.keyframes.filter((k) => k.id !== existing.id) };
          }
          const nextKf: Keyframe = {
            id: uid('kf'),
            time: localTime,
            x: o.x,
            y: o.y,
            scale: o.scale,
            rotation: o.rotation,
            opacity: o.opacity ?? 1,
          };
          return { ...o, keyframes: [...(o.keyframes || []), nextKf].sort((a, b) => a.time - b.time) };
        }),
      };
    });
  };

  const handleToggleKeyframeAtPlayhead = () => {
    if (selection?.track === 'overlay') {
      handleToggleKeyframe('overlay', selection.id);
      return;
    }
    if (selection?.track === 'pip') {
      handleToggleKeyframe('pip', selection.id);
      return;
    }
    const targetVideo =
      (selection?.track === 'video' ? project.videoClips.find((c) => c.id === selection.id) : undefined) ||
      project.videoClips.find(
        (c) => playheadRef.current >= c.startTime && playheadRef.current <= c.startTime + c.duration
      ) ||
      project.videoClips[0];
    if (targetVideo) {
      handleToggleKeyframe('video', targetVideo.id);
    }
  };

  const handleUpdateKeyframe = (
    target: 'video' | 'pip' | 'overlay',
    itemId: string,
    kfId: string,
    patch: Partial<Keyframe>
  ) => {
    commitProject((prev) => {
      if (target === 'video') {
        return {
          ...prev,
          videoClips: prev.videoClips.map((c) =>
            c.id === itemId
              ? { ...c, keyframes: c.keyframes.map((k) => (k.id === kfId ? { ...k, ...patch } : k)) }
              : c
          ),
        };
      }
      if (target === 'pip') {
        return {
          ...prev,
          pipClips: (prev.pipClips || []).map((p) =>
            p.id === itemId
              ? { ...p, keyframes: p.keyframes.map((k) => (k.id === kfId ? { ...k, ...patch } : k)) }
              : p
          ),
        };
      }
      return {
        ...prev,
        overlays: prev.overlays.map((o) =>
          o.id === itemId
            ? { ...o, keyframes: o.keyframes.map((k) => (k.id === kfId ? { ...k, ...patch } : k)) }
            : o
        ),
      };
    });
  };

  const handleAddText = () => {
    const newOv: OverlayItem = {
      id: uid('ov'),
      kind: 'text',
      startTime: Number(playheadRef.current.toFixed(2)),
      duration: 3.5,
      x: 0.5,
      y: 0.5,
      scale: 1,
      rotation: 0,
      opacity: 1,
      animations: { ...DEFAULT_ANIMATIONS, inType: 'popUp' },
      keyframes: [],
      text: 'New Title',
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontSize: 44,
      color: '#FFFFFF',
      backgroundColor: '#0F172A',
      hasBackground: true,
    };
    commitProject((prev) => ({ ...prev, overlays: [...prev.overlays, newOv] }));
    setSelection({ track: 'overlay', id: newOv.id });
    setActiveTab('text');
    setMobileSheetOpen(true);
  };

  const handleAddSticker = (kind: StickerKind) => {
    const isBorder = kind === 'banjaraBorder';
    const newOv: OverlayItem = {
      id: uid('stk'),
      kind: 'sticker',
      startTime: Number(playheadRef.current.toFixed(2)),
      duration: 3.0,
      x: 0.5,
      y: isBorder ? 0.5 : 0.35,
      scale: isBorder ? 1.0 : 1.15,
      rotation: 0,
      opacity: 1,
      animations: { ...DEFAULT_ANIMATIONS, inType: 'popUp' },
      keyframes: [],
      stickerKind: kind,
    };
    commitProject((prev) => ({ ...prev, overlays: [...prev.overlays, newOv] }));
    setSelection({ track: 'overlay', id: newOv.id });
    setActiveTab('stickers');
  };

  const handleAddSfx = (sfx: SfxCatalogItem) => {
    getAudioEngine().previewSfx(sfx.id);
    const clip: AudioClip = {
      id: uid('sfx'),
      name: sfx.label,
      sourceType: 'sfx',
      sfxId: sfx.id,
      startTime: Number(playheadRef.current.toFixed(2)),
      duration: sfx.duration,
      sourceOffset: 0,
      mediaDuration: sfx.duration,
      volume: 1,
      speed: 1,
    };
    commitProject((prev) => ({
      ...prev,
      audioClips: [...prev.audioClips, clip],
    }));
    setSelection({ track: 'audio', id: clip.id });
  };

  const handlePreviewSfx = (sfxId: SfxId) => {
    getAudioEngine().previewSfx(sfxId);
  };

  const handleGenerateCaptions = (
    transcript: string,
    _language: 'en-US' | 'hi-IN' | 'hinglish',
    style: CaptionStyle
  ) => {
    const words = transcript.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return;

    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += 3) {
      chunks.push(words.slice(i, i + 3).join(' '));
    }

    let cursor = Number(playheadRef.current.toFixed(2));
    const created: OverlayItem[] = chunks.map((phrase) => {
      const dur = Number(Math.max(1.1, Math.min(2.4, phrase.split(' ').length * 0.55)).toFixed(2));
      const baseStyle =
        style === 'popupHighlight'
          ? {
              color: '#09090B',
              backgroundColor: '#22D3EE',
              hasBackground: true,
              animations: { ...DEFAULT_ANIMATIONS, inType: 'popUp' as const, inDuration: 0.25, textStylePreset: 'karaokeHighlight' as const },
            }
          : style === 'neonBox'
          ? {
              color: '#22D3EE',
              backgroundColor: '#09090B',
              hasBackground: true,
              animations: { ...DEFAULT_ANIMATIONS, inType: 'zoomIn' as const, inDuration: 0.25, textStylePreset: 'neonPulse' as const },
            }
          : {
              color: '#FFFFFF',
              backgroundColor: '#09090B',
              hasBackground: false,
              animations: { ...DEFAULT_ANIMATIONS, inType: 'slideUp' as const, inDuration: 0.25, textStylePreset: 'wordPop' as const },
            };

      const item: OverlayItem = {
        id: uid('cap'),
        kind: 'text',
        startTime: cursor,
        duration: dur,
        x: 0.5,
        y: 0.78,
        scale: 1,
        rotation: 0,
        opacity: 1,
        keyframes: [],
        text: phrase,
        fontFamily: '"Oswald", sans-serif',
        fontSize: 38,
        hasShadow: true,
        ...baseStyle,
      };
      cursor = Number((cursor + dur).toFixed(2));
      return item;
    });

    commitProject((prev) => ({
      ...prev,
      overlays: [...prev.overlays, ...created],
    }));
    if (created[0]) {
      setSelection({ track: 'overlay', id: created[0].id });
    }
  };

  const handleUpdateVideoClip = (id: string, patch: Partial<VideoClip>, reflow = false) => {
    commitProject((prev) => {
      const mapped = prev.videoClips.map((c) => (c.id === id ? { ...c, ...patch } : c));
      return {
        ...prev,
        videoClips: reflow ? reflowVideoClips(mapped) : mapped,
      };
    });
  };

  const handleUpdatePipClip = (id: string, patch: Partial<PipOverlayClip>, recordHistory = true) => {
    commitProject(
      (prev) => ({
        ...prev,
        pipClips: (prev.pipClips || []).map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }),
      recordHistory
    );
  };

  const handleUpdateOverlay = (id: string, patch: Partial<OverlayItem>, recordHistory = true) => {
    commitProject(
      (prev) => ({
        ...prev,
        overlays: prev.overlays.map((o) => (o.id === id ? { ...o, ...patch } : o)),
      }),
      recordHistory
    );
  };

  const handleUpdateAudioClip = (id: string, patch: Partial<AudioClip>) => {
    commitProject((prev) => ({
      ...prev,
      audioClips: prev.audioClips.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const handleUpdateBackground = (patch: Partial<CanvasBackgroundConfig>) => {
    commitProject((prev) => ({
      ...prev,
      canvasBackground: {
        ...(prev.canvasBackground || DEFAULT_CANVAS_BACKGROUND),
        ...patch,
      },
    }));
  };

  const handleExtractAudio = (videoId: string) => {
    const clip = projectRef.current.videoClips.find((c) => c.id === videoId);
    if (!clip || clip.sourceType === 'image') return;

    if (clip.sourceType === 'video' && clip.mediaUrl && !audioElementsRef.current.has(clip.mediaUrl)) {
      const aud = document.createElement('audio');
      aud.src = clip.mediaUrl;
      aud.preload = 'auto';
      audioElementsRef.current.set(clip.mediaUrl, aud);
    }

    const extractedAudio: AudioClip =
      clip.sourceType === 'video' && clip.mediaUrl
        ? {
            id: uid('aud'),
            name: `${clip.name} Audio`,
            sourceType: 'audio',
            mediaUrl: clip.mediaUrl,
            startTime: clip.startTime,
            duration: clip.duration,
            sourceOffset: clip.sourceOffset,
            mediaDuration: clip.mediaDuration,
            volume: clip.volume > 0 ? clip.volume : 1,
            speed: clip.speed,
          }
        : {
            id: uid('aud'),
            name: `${clip.name} Audio`,
            sourceType: 'procedural',
            proceduralTrackId: 'vlog-sunny',
            startTime: clip.startTime,
            duration: clip.duration,
            sourceOffset: 0,
            mediaDuration: clip.duration,
            volume: clip.volume > 0 ? clip.volume : 0.85,
            speed: 1,
          };

    commitProject((prev) => ({
      ...prev,
      videoClips: prev.videoClips.map((c) => (c.id === clip.id ? { ...c, volume: 0 } : c)),
      audioClips: [...prev.audioClips, extractedAudio],
    }));
    setSelection({ track: 'audio', id: extractedAudio.id });
    setActiveTab('audio');
  };

  const handleDismissQuickStart = () => {
    setShowQuickStart(false);
    try {
      localStorage.setItem('pr_cut_pro_quickstart_dismissed', '1');
    } catch {
      // Ignore storage failures
    }
  };

  const handleSaveCoverFrame = async () => {
    const blob = await captureCoverFramePng(
      projectRef.current,
      playheadRef.current,
      registryRef.current,
      exportResolutionRef.current
    );
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PR_Cut_Pro_Cover_${projectRef.current.aspectRatio.replace(':', 'x')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleRunMagicEdit = (command: string) => {
    const res = parseMagicEditCommand(command, projectRef.current, selection, playheadRef.current);
    if (res.applied) {
      commitProject(() => res.project, true);
      if (res.newSelection !== undefined) {
        setSelection(res.newSelection);
      }
    }
    return { applied: res.applied, summary: res.summary };
  };

  const handleFillTemplateMedia = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    getAudioEngine().ensureContext(true);
    const validFiles = Array.from(fileList).filter(
      (f) => f.type.startsWith('video/') || f.type.startsWith('image/')
    );
    if (validFiles.length === 0) return;

    const loaded = await Promise.all(
      validFiles.map(async (file) => {
        const url = URL.createObjectURL(file);
        objectUrlsRef.current.add(url);
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        if (file.type.startsWith('video/')) {
          const vid = document.createElement('video');
          vid.src = url;
          vid.crossOrigin = 'anonymous';
          vid.playsInline = true;
          vid.preload = 'auto';
          await new Promise<void>((resolve) => {
            vid.onloadedmetadata = () => resolve();
            vid.onerror = () => resolve();
          });
          const mediaDuration = Number(
            (vid.duration && isFinite(vid.duration) ? vid.duration : 6).toFixed(2)
          );
          registryRef.current.videos.set(url, vid);
          return { cleanName, sourceType: 'video' as const, url, mediaDuration };
        }
        const img = new Image();
        img.src = url;
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
        registryRef.current.images.set(url, img);
        return { cleanName, sourceType: 'image' as const, url, mediaDuration: 10 };
      })
    );

    commitProject((prev) => {
      let mediaIdx = 0;
      const nextVideoClips = prev.videoClips.map((clip) => {
        const chosen = loaded[mediaIdx % loaded.length];
        const cycle = Math.floor(mediaIdx / loaded.length);
        mediaIdx += 1;
        const maxOffset = Math.max(0, chosen.mediaDuration - clip.duration);
        const sourceOffset =
          chosen.sourceType === 'video' && maxOffset > 0.2
            ? Number(((cycle * clip.duration) % maxOffset).toFixed(2))
            : 0;
        return {
          ...clip,
          name: chosen.cleanName,
          sourceType: chosen.sourceType,
          mediaUrl: chosen.url,
          sourceOffset,
          mediaDuration: chosen.mediaDuration,
        };
      });

      const nextPipClips = (prev.pipClips || []).map((pip) => {
        const chosen = loaded[mediaIdx % loaded.length];
        mediaIdx += 1;
        return {
          ...pip,
          name: chosen.cleanName,
          sourceType: chosen.sourceType,
          mediaUrl: chosen.url,
          sourceOffset: 0,
          mediaDuration: chosen.mediaDuration,
        };
      });

      return {
        ...prev,
        videoClips: nextVideoClips,
        pipClips: nextPipClips,
      };
    }, true);

    setPendingTemplateFill(null);
    playheadRef.current = 0;
    setPlayheadTime(0);
    setIsPlaying(true);
  };

  const handleApplyTemplate = (tpl: ReelsTemplate) => {
    getAudioEngine().ensureContext(true);
    setIsPlaying(false);
    const built = tpl.buildProject();
    commitProject(() => built, true);
    setPlayheadTime(0);
    setActiveDraftName(`${tpl.title} Edit`);
    if (built.videoClips[0]) {
      setSelection({ track: 'video', id: built.videoClips[0].id });
    }
    setActiveTab('clip');
    const slotCount = built.videoClips.length + (built.pipClips?.length || 0);
    setPendingTemplateFill({ title: tpl.title, slotCount });
    if (templateFileInputRef.current) {
      templateFileInputRef.current.value = '';
      templateFileInputRef.current.click();
    }
  };

  // Draft management handlers
  const handleLoadDraft = (draft: DraftRecord) => {
    setIsPlaying(false);
    setActiveDraftId(draft.id);
    setActiveDraftName(draft.name);
    setProject(structuredClone(draft.project));
    setPast([]);
    setFuture([]);
    setPlayheadTime(0);
    setSelection(draft.project.videoClips[0] ? { track: 'video', id: draft.project.videoClips[0].id } : null);
  };

  const handleNewProject = () => {
    setIsPlaying(false);
    const nextId = uid('draft');
    const fresh = createInitialSampleProject();
    setActiveDraftId(nextId);
    setActiveDraftName(`PR Cut Pro ${drafts.length + 1}`);
    setProject(fresh);
    setPast([]);
    setFuture([]);
    setPlayheadTime(0);
    setSelection(null);
  };

  const handleClearAll = () => {
    setIsPlaying(false);
    autoPreviewStopAtRef.current = null;
    playheadRef.current = 0;
    setPlayheadTime(0);
    setPendingTemplateFill(null);
    setSelection(null);
    commitProject((prev) => ({
      aspectRatio: prev.aspectRatio,
      canvasBackground: { ...DEFAULT_CANVAS_BACKGROUND },
      videoClips: [],
      pipClips: [],
      overlays: [],
      audioClips: [],
    }));
  };

  const handleRenameDraft = (id: string, name: string) => {
    if (id === activeDraftId) setActiveDraftName(name);
    void renameDraft(id, name).then(() => listDrafts().then(setDrafts));
  };

  const handleDeleteDraft = (id: string) => {
    void deleteDraft(id).then(() => listDrafts().then(setDrafts));
  };

  const handleOpenExportModal = () => {
    setIsPlaying(false);
    if (exportUrl) {
      URL.revokeObjectURL(exportUrl);
      setExportUrl(null);
    }
    setExportProgress(0);
    setExportModalOpen(true);
  };

  // Client-side watermark-free Canvas (720p/1080p, 30/60fps) + Web Audio MediaRecorder Export
  const handleStartExport = () => {
    const canvas = canvasRef.current;
    if (!canvas || isExporting) return;

    const targetRes = exportResolutionRef.current;
    const targetFps = exportFpsRef.current;

    setIsPlaying(false);
    setExportModalOpen(true);
    setIsExporting(true);
    setExportProgress(0);
    if (exportUrl) {
      URL.revokeObjectURL(exportUrl);
      setExportUrl(null);
    }

    // Render initial export frame before starting captureStream
    renderFrameAtTime(canvas, projectRef.current, 0, registryRef.current, {
      isExport: true,
      smooth60fps: false,
      exportResolution: targetRes,
      motionBlur: exportMotionBlurRef.current,
      compareSplit: null,
    });

    const engine = getAudioEngine();
    engine.ensureContext(true);
    const audioStream = engine.startExportRouting();
    const canvasStream = canvas.captureStream(targetFps);

    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...audioStream.getAudioTracks(),
    ]);

    const mimeCandidates = [
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
    const outName = `PR_Cut_Pro_${project.aspectRatio.replace(':', 'x')}_${targetRes}_${targetFps}fps.${ext}`;
    setExportFileName(outName);

    const bitrate =
      targetRes === '1080p'
        ? targetFps === 60
          ? 9_500_000
          : 6_500_000
        : targetFps === 60
        ? 5_500_000
        : 3_800_000;

    const recorder = new MediaRecorder(
      combinedStream,
      mimeType ? { mimeType, videoBitsPerSecond: bitrate } : undefined
    );
    const chunks: BlobPart[] = [];
    let cancelled = false;

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      engine.stopAllProcedural();
      engine.stopExportRouting();
      syncMediaElementsAtTime(playheadRef.current, false);
      setIsExporting(false);

      if (cancelled || chunks.length === 0) return;
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      setExportUrl(url);
      setExportProgress(100);

      const link = document.createElement('a');
      link.href = url;
      link.download = outName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    recorder.start(120);
    engine.schedulePlayback(0, projectRef.current.audioClips, projectRef.current.videoClips, true);

    const exportStartMs = performance.now();
    const durationSec = Math.max(0.5, totalDuration);

    let rafId = 0;
    const stepExport = (now: number) => {
      if (cancelled) return;
      const elapsedSec = (now - exportStartMs) / 1000;
      const pct = Math.min(99, (elapsedSec / durationSec) * 100);
      setExportProgress(pct);

      const renderT = Math.min(durationSec, elapsedSec);
      syncMediaElementsAtTime(renderT, true);
      renderFrameAtTime(canvas, projectRef.current, renderT, registryRef.current, {
        isExport: true,
        smooth60fps: false,
        exportResolution: targetRes,
        motionBlur: exportMotionBlurRef.current,
        compareSplit: null,
      });

      if (elapsedSec >= durationSec) {
        recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(stepExport);
    };

    exportAbortRef.current = {
      cancel: () => {
        cancelled = true;
        cancelAnimationFrame(rafId);
        if (recorder.state !== 'inactive') recorder.stop();
        setExportModalOpen(false);
        setIsExporting(false);
      },
    };

    rafId = requestAnimationFrame(stepExport);
  };

  return (
    <div className="h-[100dvh] w-full bg-[#0F0F0F] text-zinc-100 flex flex-col overflow-hidden">
      <TopBar
        aspectRatio={project.aspectRatio}
        onAspectRatioChange={(ratio: AspectRatio) =>
          commitProject((prev) => ({ ...prev, aspectRatio: ratio }))
        }
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        smooth60fps={smooth60fps}
        onToggleSmooth60fps={() => setSmooth60fps((v) => !v)}
        onOpenDrafts={() => setDraftsModalOpen(true)}
        onOpenTemplates={() => setTemplatesModalOpen(true)}
        onOpenShare={() => setShareModalOpen(true)}
        onSaveCoverFrame={() => void handleSaveCoverFrame()}
        draftCount={drafts.length}
        onExport={handleOpenExportModal}
        isExporting={isExporting}
      />

      {/* Main Studio Area: Preview Stage + Desktop Inspector */}
      <main className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        <PreviewStage
          canvasRef={canvasRef}
          project={project}
          playheadTime={playheadTime}
          totalDuration={totalDuration}
          isPlaying={isPlaying}
          smooth60fps={smooth60fps}
          selection={selection}
          compareActive={compareActive}
          compareSplit={compareSplit}
          onToggleCompare={() => setCompareActive((v) => !v)}
          onChangeCompareSplit={setCompareSplit}
          onTogglePlay={handleTogglePlay}
          onSeek={handleSeek}
          onSelectOverlay={(id) => handleSelect({ track: 'overlay', id })}
          onUpdateOverlay={handleUpdateOverlay}
          onSelectPip={(id) => handleSelect({ track: 'pip', id })}
          onUpdatePip={handleUpdatePipClip}
          onRunMagicEdit={handleRunMagicEdit}
          onImportFiles={(files) => void handleImportFiles(files)}
          onOpenTemplates={() => setTemplatesModalOpen(true)}
          compactMobile={mobileSheetOpen}
        />

        {/* Desktop Sidebar Inspector */}
        <div className="hidden lg:flex">
          <InspectorPanel
            activeTab={activeTab}
            onTabChange={handleTabChange}
            project={project}
            selection={selection}
            playheadTime={playheadTime}
            mobileSheetOpen={mobileSheetOpen}
            onCloseMobileSheet={() => setMobileSheetOpen(false)}
            onSelect={handleSelect}
            onSeek={handleSeek}
            onUpdateVideoClip={handleUpdateVideoClip}
            onUpdatePipClip={handleUpdatePipClip}
            onUpdateOverlay={handleUpdateOverlay}
            onUpdateAudioClip={handleUpdateAudioClip}
            onToggleKeyframe={handleToggleKeyframe}
            onUpdateKeyframe={handleUpdateKeyframe}
            onImportPipFiles={(files) => void handleImportPipFiles(files)}
            onAddProceduralPip={handleAddProceduralPip}
            onReplaceClipMedia={(target, id, file) => void handleReplaceClipMedia(target, id, file)}
            onFreezeFrame={handleFreezeFrame}
            onExtractAudio={handleExtractAudio}
            onUpdateBackground={handleUpdateBackground}
            onAddVoiceoverAudio={(blob, dur) => void handleAddVoiceoverAudio(blob, dur)}
            onDetectBeats={handleDetectBeats}
            onAddBeatTrack={handleAddBeatTrack}
            onPreviewBeat={handlePreviewBeat}
            onAddText={handleAddText}
            onAddSticker={handleAddSticker}
            onAddSfx={handleAddSfx}
            onPreviewSfx={handlePreviewSfx}
            onGenerateCaptions={handleGenerateCaptions}
            onDeleteSelected={handleDeleteSelected}
            onTriggerAnimationPreview={handleTriggerAnimationPreview}
          />
        </div>
      </main>

      {/* Multi-Track Timeline */}
      <div className={mobileSheetOpen ? 'hidden lg:block' : 'block'}>
        <Timeline
          project={project}
          playheadTime={playheadTime}
          totalDuration={totalDuration}
          zoom={zoom}
          selection={selection}
          onZoomChange={setZoom}
          onSeek={handleSeek}
          onSelect={handleSelect}
          onSplitAtPlayhead={handleSplitAtPlayhead}
          onDeleteSelected={handleDeleteSelected}
          onClearAll={handleClearAll}
          onToggleKeyframeAtPlayhead={handleToggleKeyframeAtPlayhead}
          onImportFiles={(files) => void handleImportFiles(files)}
          onOpenTemplates={() => setTemplatesModalOpen(true)}
          onAddPipPrompt={() => {
            setActiveTab('pip');
            setMobileSheetOpen(true);
          }}
          onAddText={handleAddText}
          onAddStickerPrompt={() => {
            setActiveTab('stickers');
            setMobileSheetOpen(true);
          }}
          onSetTransition={(clipId: string, transition: TransitionType) =>
            handleUpdateVideoClip(clipId, { transitionIn: transition })
          }
          onMovePip={(id, startTime) => handleUpdatePipClip(id, { startTime }, false)}
          onMoveOverlay={(id, startTime) => handleUpdateOverlay(id, { startTime }, false)}
          onMoveAudio={(id, startTime) => handleUpdateAudioClip(id, { startTime })}
        />
      </div>

      {/* Mobile Bottom Thumb-Zone Tool Bar & Sheet */}
      <div className="lg:hidden">
        <InspectorPanel
          activeTab={activeTab}
          onTabChange={handleTabChange}
          project={project}
          selection={selection}
          playheadTime={playheadTime}
          mobileSheetOpen={mobileSheetOpen}
          onCloseMobileSheet={() => setMobileSheetOpen(false)}
          onSelect={handleSelect}
          onSeek={handleSeek}
          onUpdateVideoClip={handleUpdateVideoClip}
          onUpdatePipClip={handleUpdatePipClip}
          onUpdateOverlay={handleUpdateOverlay}
          onUpdateAudioClip={handleUpdateAudioClip}
          onToggleKeyframe={handleToggleKeyframe}
          onUpdateKeyframe={handleUpdateKeyframe}
          onImportPipFiles={(files) => void handleImportPipFiles(files)}
          onAddProceduralPip={handleAddProceduralPip}
          onReplaceClipMedia={(target, id, file) => void handleReplaceClipMedia(target, id, file)}
          onFreezeFrame={handleFreezeFrame}
          onExtractAudio={handleExtractAudio}
          onUpdateBackground={handleUpdateBackground}
          onAddVoiceoverAudio={(blob, dur) => void handleAddVoiceoverAudio(blob, dur)}
          onDetectBeats={handleDetectBeats}
          onAddBeatTrack={handleAddBeatTrack}
          onPreviewBeat={handlePreviewBeat}
          onAddText={handleAddText}
          onAddSticker={handleAddSticker}
          onAddSfx={handleAddSfx}
          onPreviewSfx={handlePreviewSfx}
          onGenerateCaptions={handleGenerateCaptions}
          onDeleteSelected={handleDeleteSelected}
          onTriggerAnimationPreview={handleTriggerAnimationPreview}
        />
      </div>

      <TemplatesModal
        isOpen={templatesModalOpen}
        onClose={() => setTemplatesModalOpen(false)}
        onApplyTemplate={handleApplyTemplate}
      />

      <input
        ref={templateFileInputRef}
        type="file"
        multiple
        accept="video/*,image/*"
        aria-label="Select Photos/Videos to Fill Template"
        className="hidden"
        onChange={(e) => {
          void handleFillTemplateMedia(e.target.files);
          e.target.value = '';
        }}
      />

      {pendingTemplateFill && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5 rounded-xl border border-cyan-400/40 bg-[#16161A]/95 backdrop-blur-md px-3.5 py-2 shadow-2xl max-w-[94vw]">
          <span className="text-xs text-zinc-200 truncate">
            <strong className="text-white">{pendingTemplateFill.title}</strong> loaded ({pendingTemplateFill.slotCount} slots)
          </span>
          <button
            type="button"
            onClick={() => {
              if (templateFileInputRef.current) {
                templateFileInputRef.current.value = '';
                templateFileInputRef.current.click();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 px-2.5 py-1 text-[11px] font-semibold text-zinc-950 whitespace-nowrap shrink-0 transition-colors"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Select Photos/Videos to Fill Template</span>
          </button>
          <button
            type="button"
            onClick={() => setPendingTemplateFill(null)}
            aria-label="Dismiss template fill prompt"
            className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <DraftsModal
        isOpen={draftsModalOpen}
        drafts={drafts}
        activeDraftId={activeDraftId}
        onClose={() => setDraftsModalOpen(false)}
        onLoadDraft={handleLoadDraft}
        onNewProject={handleNewProject}
        onRenameDraft={handleRenameDraft}
        onDeleteDraft={handleDeleteDraft}
      />

      <ExportModal
        isOpen={exportModalOpen}
        isExporting={isExporting}
        progress={exportProgress}
        downloadUrl={exportUrl}
        fileName={exportFileName}
        aspectRatio={project.aspectRatio}
        exportResolution={exportResolution}
        onChangeResolution={setExportResolution}
        exportFps={exportFps}
        onChangeFps={setExportFps}
        totalDuration={totalDuration}
        motionBlur={exportMotionBlur}
        onToggleMotionBlur={setExportMotionBlur}
        onSaveCoverFrame={handleSaveCoverFrame}
        onStartExport={handleStartExport}
        onCancel={() => exportAbortRef.current?.cancel()}
        onClose={() => setExportModalOpen(false)}
      />

      <ShareQRModal isOpen={shareModalOpen} onClose={() => setShareModalOpen(false)} />

      <QuickStartTip
        isOpen={!showSplash && showQuickStart}
        onDismiss={handleDismissQuickStart}
        onOpenTemplates={() => setTemplatesModalOpen(true)}
      />

      <OfflineIndicator />

      {showSplash && <WelcomeSplash onComplete={() => setShowSplash(false)} />}
    </div>
  );
}
