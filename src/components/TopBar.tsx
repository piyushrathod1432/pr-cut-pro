import React from 'react';
import { Camera, Download, FolderOpen, LayoutTemplate, Redo2, Scissors, Share2, Undo2, Zap } from 'lucide-react';
import { AspectRatio, ASPECT_DIMENSIONS } from '../types/editor';
import { PRBrandIcon } from './PRBrandIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  aspectRatio: AspectRatio;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  smooth60fps: boolean;
  onToggleSmooth60fps: () => void;
  onOpenDrafts: () => void;
  onOpenTemplates: () => void;
  onOpenShare: () => void;
  onSaveCoverFrame: () => void;
  draftCount: number;
  onExport: () => void;
  isExporting: boolean;
}

const ASPECT_OPTIONS: AspectRatio[] = ['9:16', '16:9', '1:1'];

export const TopBar: React.FC<TopBarProps> = ({
  aspectRatio,
  onAspectRatioChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  smooth60fps,
  onToggleSmooth60fps,
  onOpenDrafts,
  onOpenTemplates,
  onOpenShare,
  onSaveCoverFrame,
  draftCount,
  onExport,
  isExporting,
}) => {
  return (
    <header className="h-14 shrink-0 border-b border-white/[0.08] bg-[#0F0F0F] px-2.5 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 overflow-x-auto studio-scroll">
      {/* Zone 1: Brand Wordmark + Drafts + Templates */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div className="w-7 h-7 rounded-lg bg-[#16161A] border border-cyan-400/30 flex items-center justify-center shrink-0">
          <Scissors className="w-4 h-4 text-cyan-400" />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            PR Cut Pro
          </span>
          <PRBrandIcon className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg shadow-[0_0_12px_rgba(34,211,238,0.45)] shrink-0" />
        </div>
        <button
          type="button"
          onClick={onOpenTemplates}
          title="Browse Trending Reels Templates"
          className="flex items-center gap-1.5 rounded-lg bg-cyan-400/10 hover:bg-cyan-400/20 border border-cyan-400/30 px-2 sm:px-2.5 py-1.5 text-[11px] font-semibold text-cyan-300 transition-colors whitespace-nowrap shrink-0 min-h-[32px]"
        >
          <LayoutTemplate className="w-3.5 h-3.5 shrink-0" />
          <span>Templates</span>
        </button>
        <button
          type="button"
          onClick={onOpenDrafts}
          title="Open saved drafts"
          className="flex items-center gap-1.5 rounded-lg bg-[#16161A] hover:bg-[#1E1E24] border border-white/[0.08] px-2 sm:px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0 min-h-[32px]"
        >
          <FolderOpen className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="hidden sm:inline">My Drafts</span>
          <span className="sm:hidden">Drafts</span>
          {draftCount > 0 && (
            <span className="font-mono-tabular text-[10px] text-cyan-300">({draftCount})</span>
          )}
        </button>
      </div>

      {/* Zone 2: Aspect Ratio Switcher */}
      <div
        role="group"
        aria-label="Canvas aspect ratio"
        className="flex items-center gap-1 rounded-lg bg-[#16161A] p-1 border border-white/[0.06] shrink-0"
      >
        {ASPECT_OPTIONS.map((ratio) => {
          const active = aspectRatio === ratio;
          const shortLabel = ratio;
          const fullLabel = ASPECT_DIMENSIONS[ratio].label;
          return (
            <button
              key={ratio}
              type="button"
              onClick={() => onAspectRatioChange(ratio)}
              className={`px-2 sm:px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                active
                  ? 'bg-cyan-400 text-zinc-950 font-semibold'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
              }`}
            >
              <span className="hidden md:inline">{fullLabel}</span>
              <span className="md:hidden">{shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Zone 3: 60fps Proxy Toggle, Undo/Redo, PWA Install & Primary Export CTA */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleSmooth60fps}
          title={smooth60fps ? 'Smooth 60fps Proxy Preview (540p) Enabled' : 'HD Preview Mode (720p)'}
          aria-pressed={smooth60fps}
          className={`flex items-center gap-1 rounded-lg px-2 sm:px-2.5 py-1.5 text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
            smooth60fps
              ? 'bg-cyan-400/15 border-cyan-400/40 text-cyan-300'
              : 'bg-[#16161A] border-white/[0.08] text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Zap className="w-3.5 h-3.5 shrink-0" />
          <span className="font-mono-tabular">60fps</span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo (Ctrl+Z)"
            className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#16161A] border border-white/[0.08] text-zinc-200 hover:text-white hover:bg-[#1E1E24] hover:border-cyan-400/40 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            aria-label="Redo (Ctrl+Y)"
            className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#16161A] border border-white/[0.08] text-zinc-200 hover:text-white hover:bg-[#1E1E24] hover:border-cyan-400/40 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onSaveCoverFrame}
          title="Save Cover Frame (PNG)"
          aria-label="Save Cover Frame PNG"
          className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#16161A] border border-white/[0.08] text-amber-300 hover:text-amber-200 hover:bg-[#1E1E24] hover:border-amber-400/40 transition-colors shrink-0"
        >
          <Camera className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onOpenShare}
          title="Share App & QR Code"
          aria-label="Share App and QR Code"
          className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#16161A] border border-white/[0.08] text-cyan-300 hover:text-white hover:bg-[#1E1E24] hover:border-cyan-400/40 transition-colors shrink-0"
        >
          <Share2 className="w-4 h-4" />
        </button>

        <PWAInstallButton />

        <button
          type="button"
          onClick={onExport}
          disabled={isExporting}
          className="flex items-center gap-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 active:scale-[0.98] disabled:opacity-60 px-3 sm:px-4 py-2 text-xs font-semibold text-zinc-950 transition-all whitespace-nowrap shrink-0 min-h-[36px]"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden lg:inline">Export Video (No Watermark)</span>
          <span className="lg:hidden">Export</span>
        </button>
      </div>
    </header>
  );
};
