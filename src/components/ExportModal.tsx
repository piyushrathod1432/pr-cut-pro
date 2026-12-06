import React, { useState } from 'react';
import { Camera, CheckCircle2, Download, Film, Loader2, Sparkles, X } from 'lucide-react';
import {
  AspectRatio,
  EXPORT_DIMENSIONS,
  ExportFps,
  ExportResolution,
  PROXY_DIMENSIONS_HD,
} from '../types/editor';

interface ExportModalProps {
  isOpen: boolean;
  isExporting: boolean;
  progress: number;
  downloadUrl: string | null;
  fileName: string;
  aspectRatio: AspectRatio;
  exportResolution: ExportResolution;
  onChangeResolution: (res: ExportResolution) => void;
  exportFps: ExportFps;
  onChangeFps: (fps: ExportFps) => void;
  totalDuration: number;
  motionBlur: boolean;
  onToggleMotionBlur: (enabled: boolean) => void;
  onSaveCoverFrame: () => Promise<void> | void;
  onStartExport: () => void;
  onCancel: () => void;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  isExporting,
  progress,
  downloadUrl,
  fileName,
  aspectRatio,
  exportResolution,
  onChangeResolution,
  exportFps,
  onChangeFps,
  totalDuration,
  motionBlur,
  onToggleMotionBlur,
  onSaveCoverFrame,
  onStartExport,
  onCancel,
  onClose,
}) => {
  const [savingCover, setSavingCover] = useState(false);

  if (!isOpen) return null;

  const dims =
    exportResolution === '720p'
      ? PROXY_DIMENSIONS_HD[aspectRatio]
      : EXPORT_DIMENSIONS[aspectRatio];

  const videoMbps =
    exportResolution === '1080p'
      ? exportFps === 60
        ? 9.5
        : 6.5
      : exportFps === 60
      ? 5.5
      : 3.8;
  const totalMbps = videoMbps + 0.128;
  const estimatedMb = Math.max(0.4, (Math.max(1, totalDuration) * totalMbps) / 8);

  const handleCoverClick = () => {
    if (savingCover) return;
    setSavingCover(true);
    Promise.resolve(onSaveCoverFrame()).finally(() => setSavingCover(false));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#16161A] p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-white">
            {isExporting
              ? 'Rendering Video (No Watermark)'
              : downloadUrl
              ? 'Export Complete'
              : `Export Settings (${exportResolution === '1080p' ? '1080p Full HD' : '720p HD'})`}
          </h3>
          {!isExporting && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close export modal"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {isExporting ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-zinc-300">
                <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                Compositing {exportResolution} @ {exportFps}fps{motionBlur ? ' + Motion Blur' : ''}...
              </span>
              <span className="font-mono-tabular font-semibold text-cyan-300">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#0F0F0F] overflow-hidden border border-white/[0.06]">
              <div
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                className="h-full bg-cyan-400 transition-[width] duration-150"
              />
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onCancel}
                className="px-3 py-1.5 rounded-lg bg-[#1E1E24] hover:bg-[#272730] text-xs font-medium text-zinc-300"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : downloadUrl ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 p-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs text-zinc-200 leading-relaxed">
                Your watermark-free video <strong className="text-white">{fileName}</strong> is ready.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onStartExport}
                className="px-3.5 py-2 rounded-lg bg-[#1E1E24] hover:bg-[#272730] text-xs font-medium text-zinc-200"
              >
                Re-Export
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg bg-[#1E1E24] hover:bg-[#272730] text-xs font-medium text-zinc-200"
              >
                Close
              </button>
              <a
                href={downloadUrl}
                download={fileName}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-xs font-semibold text-zinc-950"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Again</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Resolution & Frame Rate Selectors */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="space-y-1.5">
                <span className="block text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                  Resolution
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#0F0F0F] p-1 border border-white/[0.06]">
                  {(['720p', '1080p'] as ExportResolution[]).map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => onChangeResolution(res)}
                      className={`py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                        exportResolution === res
                          ? 'bg-cyan-400 text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {res === '720p' ? '720p HD' : '1080p FHD'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                  Frame Rate
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#0F0F0F] p-1 border border-white/[0.06]">
                  {([30, 60] as ExportFps[]).map((fps) => (
                    <button
                      key={fps}
                      type="button"
                      onClick={() => onChangeFps(fps)}
                      className={`py-1.5 rounded-md text-[11px] font-semibold font-mono-tabular transition-colors ${
                        exportFps === fps
                          ? 'bg-cyan-400 text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {fps} fps
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg bg-[#0F0F0F] border border-white/[0.06] p-2.5">
                <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                  Dimensions
                </span>
                <span className="mt-0.5 block font-mono-tabular font-semibold text-zinc-100">
                  {dims.width}×{dims.height}
                </span>
              </div>
              <div className="rounded-lg bg-[#0F0F0F] border border-white/[0.06] p-2.5">
                <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                  Est. Size
                </span>
                <span className="mt-0.5 block font-mono-tabular font-semibold text-cyan-300">
                  ~{estimatedMb.toFixed(1)} MB
                </span>
              </div>
              <div className="rounded-lg bg-[#0F0F0F] border border-white/[0.06] p-2.5">
                <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                  Watermark
                </span>
                <span className="mt-0.5 block font-semibold text-emerald-400">
                  None
                </span>
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#0F0F0F] p-3.5 cursor-pointer hover:border-cyan-400/40 transition-colors">
              <input
                type="checkbox"
                checked={motionBlur}
                onChange={(e) => onToggleMotionBlur(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#1E1E24] accent-cyan-400 cursor-pointer"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Smooth Motion Blur</span>
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-400 leading-relaxed">
                  Adds shutter-angle frame blending on high-action edits, speed ramps, and transitions during export.
                </p>
              </div>
            </label>

            {/* Reels Cover / Thumbnail Grabber */}
            <button
              type="button"
              disabled={savingCover}
              onClick={handleCoverClick}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#1E1E24] hover:bg-[#272732] border border-amber-400/30 text-xs font-semibold text-amber-300 transition-colors disabled:opacity-60"
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span>{savingCover ? 'Capturing Cover...' : 'Save Cover Frame (PNG)'}</span>
            </button>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg bg-[#1E1E24] hover:bg-[#272730] text-xs font-medium text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onStartExport}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-xs font-semibold text-zinc-950 transition-colors"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Start Export ({exportResolution})</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

