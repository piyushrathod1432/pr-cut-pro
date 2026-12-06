import React, { useMemo, useRef, useState } from 'react';
import { Film, LayoutTemplate, Play, Search, Sparkles, X } from 'lucide-react';
import {
  REELS_TEMPLATES,
  ReelsTemplate,
  TEMPLATE_CATEGORIES,
  TemplateCategory,
} from '../engine/templatesRegistry';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyTemplate: (template: ReelsTemplate) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  onApplyTemplate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | TemplateCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return REELS_TEMPLATES.filter((tpl) => {
      if (selectedCategory !== 'all' && tpl.category !== selectedCategory) return false;
      if (q && !tpl.searchKeywords.includes(q)) return false;
      return true;
    });
  }, [selectedCategory, searchQuery]);

  if (!isOpen) return null;

  const handleCategoryChange = (cat: 'all' | TemplateCategory) => {
    setSelectedCategory(cat);
    if (listRef.current) listRef.current.scrollTop = 0;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-2xl border border-white/10 bg-[#16161A] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header with live 156 Trending Templates counter badge */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5 min-w-0">
            <LayoutTemplate className="w-4 h-4 text-cyan-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold text-white truncate">
              PR Cut Pro Templates
            </h2>
            <span className="inline-flex items-center gap-1 rounded-md bg-cyan-400/15 border border-cyan-400/35 px-2 py-0.5 text-[11px] font-semibold text-cyan-300 whitespace-nowrap shrink-0 font-mono-tabular">
              {REELS_TEMPLATES.length} Trending Templates
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close templates"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Fast Search Bar & Scrollable 12 Category Tabs */}
        <div className="px-4 sm:px-5 py-3 border-b border-white/[0.06] bg-[#121215] space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${REELS_TEMPLATES.length} templates (e.g. Banjara, Sevalal, Beat, Attitude, Wedding, Vlog...)`}
                className="w-full rounded-lg bg-[#1C1C22] border border-white/[0.08] focus:border-cyan-400/60 focus:outline-none pl-8 pr-8 py-2 text-xs text-white placeholder:text-zinc-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-2 text-[11px] text-zinc-400 shrink-0">
              <span className="font-mono-tabular">
                Showing <strong className="text-zinc-200">{filteredTemplates.length}</strong> of{' '}
                {REELS_TEMPLATES.length}
              </span>
            </div>
          </div>

          {/* Scrollable 12-Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto studio-scroll pb-1">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                selectedCategory === 'all'
                  ? 'bg-cyan-400 text-zinc-950 border-cyan-400'
                  : 'bg-[#1C1C22] text-zinc-300 border-white/[0.06] hover:border-white/20 hover:text-white'
              }`}
            >
              All ({REELS_TEMPLATES.length})
            </button>
            {TEMPLATE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors border ${
                    active
                      ? 'bg-cyan-400 text-zinc-950 border-cyan-400 font-semibold'
                      : 'bg-[#1C1C22] text-zinc-300 border-white/[0.06] hover:border-white/20 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Templates Grid */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto studio-scroll p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 content-start"
        >
          {filteredTemplates.length === 0 ? (
            <div className="col-span-full py-12 text-center space-y-2">
              <p className="text-sm font-medium text-zinc-300">
                No templates match &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#1C1C22] border border-white/10 text-xs text-cyan-300 hover:bg-[#25252D]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl border border-white/[0.08] bg-[#1C1C22] hover:border-cyan-400/50 transition-colors overflow-hidden flex flex-col"
              >
                <div
                  className={`h-20 bg-gradient-to-br ${tpl.accent} p-3 flex flex-col justify-between border-b border-white/[0.06]`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-200 truncate">
                      {tpl.tag}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="rounded bg-black/35 px-1.5 py-0.5 font-mono-tabular text-[10px] text-zinc-100">
                        {tpl.aspectRatio}
                      </span>
                      <span className="font-mono-tabular text-[10px] text-zinc-100/90">
                        {tpl.durationLabel}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-white shrink-0" />
                    <h3 className="text-sm font-bold text-white truncate">{tpl.title}</h3>
                  </div>
                </div>

                <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-400 mb-1">
                      <Film className="w-3 h-3 text-cyan-400 shrink-0" />
                      <span className="truncate">{tpl.categoryLabel}</span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">
                      {tpl.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyTemplate(tpl);
                      onClose();
                    }}
                    className="w-full py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 active:scale-[0.99] text-zinc-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Use Template</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
