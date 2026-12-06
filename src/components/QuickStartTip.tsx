import React from 'react';
import { Download, FolderPlus, Sparkles, X } from 'lucide-react';

interface QuickStartTipProps {
  isOpen: boolean;
  onDismiss: () => void;
  onOpenTemplates: () => void;
}

export const QuickStartTip: React.FC<QuickStartTipProps> = ({
  isOpen,
  onDismiss,
  onOpenTemplates,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed bottom-16 lg:bottom-6 right-3 sm:right-5 z-40 w-[min(340px,calc(100vw-24px))] rounded-2xl border border-cyan-400/35 bg-[#16161A]/95 backdrop-blur-md p-3.5 shadow-2xl space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <h4 className="text-xs font-bold text-white">Quick Start Guide</h4>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss Quick Start Guide"
          className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <ol className="space-y-1.5 text-[11px] text-zinc-300">
        <li className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-cyan-400/20 text-cyan-300 font-mono-tabular font-bold text-[10px] flex items-center justify-center shrink-0">
            1
          </span>
          <span className="flex items-center gap-1 truncate">
            <FolderPlus className="w-3 h-3 text-cyan-400 shrink-0" />
            <span>Import Media or Pick a Template</span>
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-cyan-400/20 text-cyan-300 font-mono-tabular font-bold text-[10px] flex items-center justify-center shrink-0">
            2
          </span>
          <span className="truncate">Add HSL Color, Effects, Anim & Stickers</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-cyan-400/20 text-cyan-300 font-mono-tabular font-bold text-[10px] flex items-center justify-center shrink-0">
            3
          </span>
          <span className="flex items-center gap-1 truncate">
            <Download className="w-3 h-3 text-cyan-400 shrink-0" />
            <span>Export 1080p HD (No Watermark)</span>
          </span>
        </li>
      </ol>

      <div className="flex items-center justify-end gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => {
            onDismiss();
            onOpenTemplates();
          }}
          className="px-2.5 py-1 rounded-lg bg-cyan-400/15 hover:bg-cyan-400/25 border border-cyan-400/35 text-[11px] font-semibold text-cyan-300 transition-colors"
        >
          Browse Templates
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="px-2.5 py-1 rounded-lg bg-[#1E1E24] hover:bg-[#272730] text-[11px] font-medium text-zinc-200 transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
