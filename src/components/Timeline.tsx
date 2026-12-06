import React, { useRef, useState } from 'react';
import {
  Diamond,
  Film,
  Layers,
  LayoutTemplate,
  Music,
  Plus,
  RotateCcw,
  Scissors,
  Sticker,
  Trash2,
  Type,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { EFFECT_CATALOG } from '../engine/effectsRegistry';
import {
  AudioClip,
  EditorProject,
  OverlayItem,
  PipOverlayClip,
  Selection,
  TransitionType,
} from '../types/editor';

interface TimelineProps {
  project: EditorProject;
  playheadTime: number;
  totalDuration: number;
  zoom: number;
  selection: Selection | null;
  onZoomChange: (zoom: number) => void;
  onSeek: (time: number) => void;
  onSelect: (sel: Selection | null) => void;
  onSplitAtPlayhead: () => void;
  onDeleteSelected: () => void;
  onClearAll: () => void;
  onToggleKeyframeAtPlayhead: () => void;
  onImportFiles: (files: FileList) => void;
  onOpenTemplates: () => void;
  onAddPipPrompt: () => void;
  onAddText: () => void;
  onAddStickerPrompt: () => void;
  onSetTransition: (clipId: string, transition: TransitionType) => void;
  onMovePip: (id: string, startTime: number) => void;
  onMoveOverlay: (id: string, startTime: number) => void;
  onMoveAudio: (id: string, startTime: number) => void;
}

const TRANSITION_OPTIONS: { value: TransitionType; label: string }[] = [
  { value: 'none', label: 'Cut' },
  { value: 'fade', label: 'Fade' },
  { value: 'slide', label: 'Slide' },
  { value: 'zoom', label: 'Zoom' },
  { value: 'spin', label: 'Spin' },
];

export const Timeline: React.FC<TimelineProps> = ({
  project,
  playheadTime,
  totalDuration,
  zoom,
  selection,
  onZoomChange,
  onSeek,
  onSelect,
  onSplitAtPlayhead,
  onDeleteSelected,
  onClearAll,
  onToggleKeyframeAtPlayhead,
  onImportFiles,
  onOpenTemplates,
  onAddPipPrompt,
  onAddText,
  onAddStickerPrompt,
  onSetTransition,
  onMovePip,
  onMoveOverlay,
  onMoveAudio,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const [transitionPopoverClipId, setTransitionPopoverClipId] = useState<string | null>(null);

  const hasAnyClips =
    project.videoClips.length > 0 ||
    (project.pipClips?.length || 0) > 0 ||
    project.overlays.length > 0 ||
    project.audioClips.length > 0;

  const trackWidth = Math.max(640, (Math.max(totalDuration, 12) + 4) * zoom);
  const playheadPx = playheadTime * zoom;

  const scrubFromClientX = (clientX: number) => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left + el.scrollLeft;
    const t = Math.max(0, Math.min(Math.max(totalDuration, 1), x / zoom));
    onSeek(Number(t.toFixed(2)));
  };

  const handleRulerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  };

  const handleRulerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    scrubFromClientX(e.clientX);
  };

  const startDragItem = (
    e: React.PointerEvent,
    kind: 'pip' | 'overlay' | 'audio',
    item: PipOverlayClip | OverlayItem | AudioClip
  ) => {
    e.stopPropagation();
    onSelect({ track: kind, id: item.id });
    const startX = e.clientX;
    const origStart = item.startTime;

    const handleMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const nextStart = Math.max(0, Number((origStart + dx / zoom).toFixed(2)));
      if (kind === 'pip') {
        onMovePip(item.id, nextStart);
      } else if (kind === 'overlay') {
        onMoveOverlay(item.id, nextStart);
      } else {
        onMoveAudio(item.id, nextStart);
      }
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const sortedVideos = [...project.videoClips].sort((a, b) => a.startTime - b.startTime);

  const tickStep = zoom >= 65 ? 1 : zoom >= 35 ? 2 : 5;
  const maxRulerSec = Math.ceil(Math.max(totalDuration, 12) + 4);
  const ticks: number[] = [];
  for (let s = 0; s <= maxRulerSec; s += tickStep) ticks.push(s);

  return (
    <section className="h-[256px] sm:h-[278px] shrink-0 border-t border-white/[0.08] bg-[#121215] flex flex-col select-none">
      {/* Timeline Action & Zoom Toolbar */}
      <div className="h-11 shrink-0 border-b border-white/[0.06] bg-[#16161A] px-2.5 sm:px-4 flex items-center justify-between gap-2 overflow-x-auto studio-scroll">
        <div className="flex items-center gap-1.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="video/*,image/*,audio/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onImportFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-md bg-cyan-400/15 hover:bg-cyan-400/25 border border-cyan-400/30 px-2.5 py-1.5 text-xs font-semibold text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Media</span>
          </button>

          <button
            type="button"
            onClick={onSplitAtPlayhead}
            title="Split clip at playhead"
            className="flex items-center gap-1.5 rounded-md bg-[#1E1E24] hover:bg-[#282832] border border-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Scissors className="w-3.5 h-3.5 text-cyan-400" />
            <span>Split</span>
          </button>

          <button
            type="button"
            onClick={onToggleKeyframeAtPlayhead}
            title="Add or remove Keyframe (◆) at playhead"
            className="flex items-center gap-1 rounded-md bg-[#1E1E24] hover:bg-[#282832] border border-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Diamond className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Keyframe</span>
          </button>

          <button
            type="button"
            onClick={onDeleteSelected}
            disabled={!selection}
            title="Delete selected clip"
            className="flex items-center gap-1.5 rounded-md bg-[#1E1E24] hover:bg-rose-500/20 border border-white/[0.06] disabled:opacity-35 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:text-rose-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </button>

          <button
            type="button"
            onClick={onClearAll}
            disabled={!hasAnyClips}
            title="Clear all clips, overlays, and audio from timeline"
            className="flex items-center gap-1.5 rounded-md bg-[#1E1E24] hover:bg-rose-500/20 border border-white/[0.06] disabled:opacity-35 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:text-rose-200 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            <span>Clear All</span>
          </button>

          <div className="w-px h-5 bg-white/10 mx-1 hidden sm:block" />

          <button
            type="button"
            onClick={onAddPipPrompt}
            className="flex items-center gap-1 rounded-md bg-[#1E1E24] hover:bg-[#282832] border border-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>+ Overlay</span>
          </button>

          <button
            type="button"
            onClick={onAddText}
            className="flex items-center gap-1 rounded-md bg-[#1E1E24] hover:bg-[#282832] border border-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Type className="w-3.5 h-3.5 text-purple-400" />
            <span>+ Text</span>
          </button>

          <button
            type="button"
            onClick={onAddStickerPrompt}
            className="flex items-center gap-1 rounded-md bg-[#1E1E24] hover:bg-[#282832] border border-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Sticker className="w-3.5 h-3.5 text-amber-400" />
            <span>+ Sticker</span>
          </button>
        </div>

        {/* Timeline Zoom Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onZoomChange(Math.max(18, zoom - 12))}
            aria-label="Zoom out timeline"
            className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-white/5"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min={18}
            max={120}
            value={zoom}
            onChange={(e) => onZoomChange(Number(e.target.value))}
            aria-label="Timeline zoom"
            className="studio-range w-20 sm:w-28"
          />
          <button
            type="button"
            onClick={() => onZoomChange(Math.min(120, zoom + 12))}
            aria-label="Zoom in timeline"
            className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-white/5"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono-tabular text-[11px] text-zinc-400 w-10 text-right hidden md:inline">
            {Math.round((zoom / 48) * 100)}%
          </span>
        </div>
      </div>

      {/* Multi-Track Scrollable Grid */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Fixed Track Labels */}
        <div className="w-16 sm:w-24 shrink-0 border-r border-white/[0.06] bg-[#141418] flex flex-col">
          <div className="h-6 border-b border-white/[0.06] flex items-center px-2 text-[10px] font-mono-tabular text-zinc-500">
            TIME
          </div>
          <div className="flex-1 flex items-center gap-1.5 px-2 border-b border-white/[0.05] text-xs font-medium text-blue-300">
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline truncate">Video</span>
          </div>
          <div className="flex-1 flex items-center gap-1.5 px-2 border-b border-white/[0.05] text-xs font-medium text-cyan-300">
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline truncate">Overlay</span>
          </div>
          <div className="flex-1 flex items-center gap-1.5 px-2 border-b border-white/[0.05] text-xs font-medium text-purple-300">
            <Type className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline truncate">Text</span>
          </div>
          <div className="flex-1 flex items-center gap-1.5 px-2 text-xs font-medium text-emerald-300">
            <Music className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline truncate">Audio</span>
          </div>
        </div>

        {/* Right Horizontally Scrollable Tracks */}
        <div
          ref={scrollAreaRef}
          className="flex-1 min-w-0 overflow-x-auto overflow-y-hidden studio-scroll relative"
          onClick={() => setTransitionPopoverClipId(null)}
        >
          {!hasAnyClips && (
            <div className="sticky left-0 right-0 z-20 h-0">
              <div className="flex items-center justify-center pt-16 sm:pt-20 px-4 pointer-events-none">
                <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#16161A]/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 px-3 py-1.5 text-xs font-bold text-zinc-950 transition-colors whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>+ Import Media</span>
                  </button>
                  <span className="text-[11px] text-zinc-400">or</span>
                  <button
                    type="button"
                    onClick={onOpenTemplates}
                    className="flex items-center gap-1.5 rounded-lg bg-[#22222A] hover:bg-[#2B2B35] border border-amber-400/35 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap"
                  >
                    <LayoutTemplate className="w-3.5 h-3.5 text-amber-400" />
                    <span>Choose Template</span>
                  </button>
                </div>
              </div>
            </div>
          )}
          <div style={{ width: `${trackWidth}px` }} className="h-full flex flex-col relative">
            {/* Time Ruler */}
            <div
              onPointerDown={handleRulerPointerDown}
              onPointerMove={handleRulerPointerMove}
              className="h-6 border-b border-white/[0.06] bg-[#16161A] relative cursor-ew-resize touch-none"
            >
              {ticks.map((sec) => (
                <div
                  key={sec}
                  style={{ left: `${sec * zoom}px` }}
                  className="absolute top-0 bottom-0 flex flex-col justify-between pointer-events-none"
                >
                  <span className="font-mono-tabular text-[10px] text-zinc-500 pl-1 pt-0.5">
                    {String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}
                  </span>
                  <span className="w-px h-2 bg-white/15" />
                </div>
              ))}
            </div>

            {/* Track 1: Video / Image Clips + Clickable Transitions + Keyframe Diamonds */}
            <div className="flex-1 relative border-b border-white/[0.05] bg-[#101013]">
              {sortedVideos.map((clip, idx) => {
                const isSelected = selection?.track === 'video' && selection.id === clip.id;
                const left = clip.startTime * zoom;
                const width = Math.max(28, clip.duration * zoom);

                return (
                  <React.Fragment key={clip.id}>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect({ track: 'video', id: clip.id });
                      }}
                      style={{ left: `${left}px`, width: `${width}px` }}
                      className={`absolute top-1.5 bottom-1.5 rounded-md px-2 py-1 flex flex-col justify-between cursor-pointer overflow-hidden transition-colors ${
                        isSelected
                          ? 'bg-blue-500/25 border-2 border-cyan-400'
                          : 'bg-blue-500/15 border border-blue-400/30 hover:border-blue-300/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-medium text-zinc-100 truncate">
                          {clip.name}
                        </span>
                        {(clip.speed !== 1 || (clip.speedCurvePreset && clip.speedCurvePreset !== 'none')) && (
                          <span className="font-mono-tabular text-[10px] text-cyan-300 shrink-0">
                            {clip.speedCurvePreset && clip.speedCurvePreset !== 'none'
                              ? clip.speedCurvePreset
                              : `${clip.speed}x`}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-blue-200/75 truncate">
                        <span className="font-mono-tabular">{clip.duration.toFixed(1)}s</span>
                        {clip.reversed && (
                          <>
                            <span>·</span>
                            <span className="text-amber-300 font-semibold">REV</span>
                          </>
                        )}
                        {clip.chromaKey?.enabled && (
                          <>
                            <span>·</span>
                            <span className="text-emerald-300">Chroma</span>
                          </>
                        )}
                        {clip.effect !== 'none' && (
                          <>
                            <span>·</span>
                            <span className="truncate">
                              {EFFECT_CATALOG.find((e) => e.id === clip.effect)?.label || clip.effect}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Keyframe ◆ markers */}
                      {clip.keyframes?.map((kf) => {
                        const kfLeft = Math.max(4, Math.min(width - 8, kf.time * zoom));
                        return (
                          <span
                            key={kf.id}
                            title={`Keyframe @ ${kf.time.toFixed(2)}s`}
                            style={{ left: `${kfLeft}px` }}
                            className="absolute bottom-0.5 -translate-x-1/2 w-2 h-2 bg-cyan-400 rotate-45 border border-zinc-950 pointer-events-none"
                          />
                        );
                      })}
                    </div>

                    {/* Transition Seam Button between adjacent clips */}
                    {idx > 0 && (
                      <div
                        style={{ left: `${left}px` }}
                        className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
                      >
                        <button
                          type="button"
                          title="Click to edit transition"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTransitionPopoverClipId(
                              transitionPopoverClipId === clip.id ? null : clip.id
                            );
                          }}
                          className={`h-6 px-1.5 rounded-md border text-[10px] font-semibold shadow-md transition-colors whitespace-nowrap ${
                            clip.transitionIn !== 'none'
                              ? 'bg-cyan-400 text-zinc-950 border-cyan-300'
                              : 'bg-[#22222A] text-zinc-300 border-white/20 hover:border-cyan-400/60'
                          }`}
                        >
                          {clip.transitionIn === 'none' ? (
                            <Plus className="w-3 h-3" />
                          ) : (
                            <span className="capitalize">{clip.transitionIn}</span>
                          )}
                        </button>

                        {transitionPopoverClipId === clip.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute left-1/2 -translate-x-1/2 bottom-8 z-30 flex items-center gap-1 rounded-lg border border-white/15 bg-[#1B1B21] p-1 shadow-xl"
                          >
                            {TRANSITION_OPTIONS.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  onSetTransition(clip.id, opt.value);
                                  setTransitionPopoverClipId(null);
                                }}
                                className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap ${
                                  clip.transitionIn === opt.value
                                    ? 'bg-cyan-400 text-zinc-950 font-semibold'
                                    : 'text-zinc-300 hover:bg-white/10'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Track 2: Video Overlay / PIP */}
            <div className="flex-1 relative border-b border-white/[0.05] bg-[#101013]">
              {(project.pipClips || []).map((pip) => {
                const isSelected = selection?.track === 'pip' && selection.id === pip.id;
                const left = pip.startTime * zoom;
                const width = Math.max(28, pip.duration * zoom);

                return (
                  <div
                    key={pip.id}
                    onPointerDown={(e) => startDragItem(e, 'pip', pip)}
                    style={{ left: `${left}px`, width: `${width}px` }}
                    className={`absolute top-1 bottom-1 rounded-md px-2 flex items-center justify-between cursor-grab active:cursor-grabbing overflow-hidden transition-colors ${
                      isSelected
                        ? 'bg-cyan-500/30 border-2 border-cyan-400'
                        : 'bg-cyan-500/15 border border-cyan-400/35 hover:border-cyan-300/60'
                    }`}
                  >
                    <span className="text-[11px] font-medium text-cyan-100 truncate">
                      PIP: {pip.name}
                    </span>
                    <span className="font-mono-tabular text-[10px] text-cyan-200/80 ml-1 shrink-0">
                      {pip.duration.toFixed(1)}s
                    </span>
                    {pip.keyframes?.map((kf) => {
                      const kfLeft = Math.max(4, Math.min(width - 8, kf.time * zoom));
                      return (
                        <span
                          key={kf.id}
                          title={`Keyframe @ ${kf.time.toFixed(2)}s`}
                          style={{ left: `${kfLeft}px` }}
                          className="absolute bottom-0.5 -translate-x-1/2 w-2 h-2 bg-cyan-400 rotate-45 border border-zinc-950 pointer-events-none"
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Track 3: Text & Stickers */}
            <div className="flex-1 relative border-b border-white/[0.05] bg-[#101013]">
              {project.overlays.map((ov) => {
                const isSelected = selection?.track === 'overlay' && selection.id === ov.id;
                const left = ov.startTime * zoom;
                const width = Math.max(26, ov.duration * zoom);
                const stickerMap: Record<string, string> = {
                  fire: '🔥 Fire',
                  star: '⭐ Star',
                  like: '❤ Like',
                  subscribe: '🔔 Subscribe',
                  jaiSevalal: '🙏 जय सेवालाल',
                  jaiGormati: '✨ जय गोरमाटी',
                  banjaraBorder: '❖ Mirror Border',
                  festiveFlame: '🪔 Festive Diya',
                  nagadaDhol: '🥁 Nagada Dhol',
                };
                const label =
                  ov.kind === 'text'
                    ? ov.text || 'Text'
                    : stickerMap[ov.stickerKind || 'fire'] || ov.stickerKind || 'Sticker';

                return (
                  <div
                    key={ov.id}
                    onPointerDown={(e) => startDragItem(e, 'overlay', ov)}
                    style={{ left: `${left}px`, width: `${width}px` }}
                    className={`absolute top-1 bottom-1 rounded-md px-2 flex items-center justify-between cursor-grab active:cursor-grabbing overflow-hidden transition-colors ${
                      isSelected
                        ? 'bg-purple-500/30 border-2 border-cyan-400'
                        : 'bg-purple-500/15 border border-purple-400/30 hover:border-purple-300/60'
                    }`}
                  >
                    <span className="text-[11px] font-medium text-purple-100 truncate">
                      {label}
                    </span>
                    <span className="font-mono-tabular text-[10px] text-purple-200/70 ml-1 shrink-0">
                      {ov.duration.toFixed(1)}s
                    </span>
                    {ov.keyframes?.map((kf) => {
                      const kfLeft = Math.max(4, Math.min(width - 8, kf.time * zoom));
                      return (
                        <span
                          key={kf.id}
                          title={`Keyframe @ ${kf.time.toFixed(2)}s`}
                          style={{ left: `${kfLeft}px` }}
                          className="absolute bottom-0.5 -translate-x-1/2 w-2 h-2 bg-cyan-400 rotate-45 border border-zinc-950 pointer-events-none"
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Track 4: Audio & SFX + Beat Markers */}
            <div className="flex-1 relative bg-[#101013]">
              {project.audioClips.map((aud) => {
                const isSelected = selection?.track === 'audio' && selection.id === aud.id;
                const left = aud.startTime * zoom;
                const width = Math.max(28, aud.duration * zoom);
                const isSfx = aud.sourceType === 'sfx';

                return (
                  <div
                    key={aud.id}
                    onPointerDown={(e) => startDragItem(e, 'audio', aud)}
                    style={{ left: `${left}px`, width: `${width}px` }}
                    className={`absolute top-1 bottom-1 rounded-md px-2 flex items-center justify-between cursor-grab active:cursor-grabbing overflow-hidden transition-colors ${
                      isSelected
                        ? isSfx
                          ? 'bg-amber-500/30 border-2 border-cyan-400'
                          : 'bg-emerald-500/30 border-2 border-cyan-400'
                        : isSfx
                        ? 'bg-amber-500/15 border border-amber-400/35 hover:border-amber-300/60'
                        : 'bg-emerald-500/15 border border-emerald-400/30 hover:border-emerald-300/60'
                    }`}
                  >
                    {aud.beatMarkers?.map((bm, idx) => {
                      const bmLeft = Math.max(2, Math.min(width - 2, bm * zoom));
                      return (
                        <span
                          key={idx}
                          title={`Beat @ ${bm.toFixed(2)}s`}
                          style={{ left: `${bmLeft}px` }}
                          className="absolute top-0 bottom-0 w-0.5 bg-amber-300/80 pointer-events-none"
                        />
                      );
                    })}
                    <span className="relative z-10 text-[11px] font-medium text-emerald-100 truncate">
                      {isSfx ? `SFX: ${aud.name}` : aud.name}
                    </span>
                    <span className="relative z-10 font-mono-tabular text-[10px] text-emerald-200/80 ml-1 shrink-0">
                      {aud.reduceNoise ? 'NR · ' : ''}{Math.round(aud.volume * 100)}%
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Playhead Needle Across All Tracks */}
            <div
              style={{ left: `${playheadPx}px` }}
              className="absolute top-0 bottom-0 w-px bg-cyan-400 pointer-events-none z-30"
            >
              <div className="w-3 h-3 -ml-[5.5px] bg-cyan-400 rotate-45 rounded-[2px] shadow-md" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
