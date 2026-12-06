import React, { useState } from 'react';
import { Check, FolderOpen, Pencil, Plus, Trash2, X } from 'lucide-react';
import { DraftRecord } from '../types/editor';

interface DraftsModalProps {
  isOpen: boolean;
  drafts: DraftRecord[];
  activeDraftId: string;
  onClose: () => void;
  onLoadDraft: (draft: DraftRecord) => void;
  onNewProject: () => void;
  onRenameDraft: (id: string, name: string) => void;
  onDeleteDraft: (id: string) => void;
}

export const DraftsModal: React.FC<DraftsModalProps> = ({
  isOpen,
  drafts,
  activeDraftId,
  onClose,
  onLoadDraft,
  onNewProject,
  onRenameDraft,
  onDeleteDraft,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  if (!isOpen) return null;

  const commitRename = (id: string) => {
    if (editValue.trim()) {
      onRenameDraft(id, editValue.trim());
    }
    setEditingId(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#16161A] shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">My Drafts (Auto-Saved Offline)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drafts"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-white/[0.06] flex items-center justify-between gap-3 bg-[#121215]">
          <p className="text-xs text-zinc-400">
            Projects auto-save locally to IndexedDB every 2 seconds.
          </p>
          <button
            type="button"
            onClick={() => {
              onNewProject();
              onClose();
            }}
            className="flex items-center gap-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 px-3 py-1.5 text-xs font-semibold text-zinc-950 whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Project</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-2.5">
          {drafts.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-400">
              No saved drafts yet. Start editing and your project will auto-save here.
            </div>
          ) : (
            drafts.map((draft) => {
              const isCurrent = draft.id === activeDraftId;
              const isEditing = editingId === draft.id;
              const clipCount = draft.project.videoClips.length;
              const overlayCount = draft.project.overlays.length;

              return (
                <div
                  key={draft.id}
                  className={`rounded-xl border p-3 flex items-center justify-between gap-3 transition-colors ${
                    isCurrent
                      ? 'border-cyan-400/60 bg-cyan-400/10'
                      : 'border-white/[0.07] bg-[#1D1D23] hover:border-white/20'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editValue}
                          autoFocus
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(draft.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="flex-1 min-w-0 rounded bg-[#0F0F0F] border border-cyan-400/60 px-2 py-1 text-xs text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(draft.id)}
                          className="p-1.5 rounded bg-cyan-400 text-zinc-950"
                          aria-label="Save name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white truncate">
                          {draft.name}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-semibold text-cyan-300 shrink-0">
                            Active
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-[11px] text-zinc-400 mt-0.5 font-mono-tabular">
                      {draft.project.aspectRatio} · {clipCount} clips · {overlayCount} overlays ·{' '}
                      {new Date(draft.updatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isCurrent && (
                      <button
                        type="button"
                        onClick={() => {
                          onLoadDraft(draft);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 rounded-md bg-cyan-400/15 hover:bg-cyan-400/25 border border-cyan-400/30 text-[11px] font-semibold text-cyan-300 transition-colors"
                      >
                        Open
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(draft.id);
                        setEditValue(draft.name);
                      }}
                      title="Rename draft"
                      aria-label="Rename draft"
                      className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(draft.id)}
                      title="Delete draft"
                      aria-label="Delete draft"
                      className="p-1.5 rounded-md text-zinc-400 hover:text-rose-300 hover:bg-rose-500/15 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
