import React from 'react';
import { CheckCircle2, NotebookPen, X } from 'lucide-react';

interface NotesSplitPanelProps {
  chapterTitle: string;
  noteContent: string;
  onChangeNote: (value: string) => void;
  onClose: () => void;
  syncStatus?: 'local' | 'saving' | 'synced';
}

export const NotesSplitPanel: React.FC<NotesSplitPanelProps> = ({
  chapterTitle,
  noteContent,
  onChangeNote,
  onClose,
  syncStatus = 'local',
}) => {
  return (
    <aside
      aria-label="Split-panel study notes"
      className="flex flex-col h-full border-l border-white/[0.07] bg-obsidian-900/90 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-400/25 text-cyan-300">
            <NotebookPen className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-white truncate">Split Notes</h3>
            <p className="text-[11px] text-slate-400 truncate">{chapterTitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notes panel"
          className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 p-3 flex flex-col gap-2 min-h-[260px]">
        <textarea
          value={noteContent}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder="Jot key formulas, mnemonics, or doubts alongside your lesson…&#10;&#10;• Remember: u is always negative for mirrors & lenses&#10;• Convert cm → m before computing P = 1/f"
          className="flex-1 w-full resize-none rounded-xl border border-white/[0.07] bg-obsidian-950/90 p-3.5 text-sm leading-relaxed text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/45 focus:outline-none font-sans"
        />
        <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1 text-emerald-400/80">
            <CheckCircle2 className="h-3 w-3" />
            {syncStatus === 'saving'
              ? 'Syncing to Supabase…'
              : syncStatus === 'synced'
              ? 'Synced to Supabase'
              : 'Auto-saved locally'}
          </span>
          <span className="font-mono">{noteContent.length} chars</span>
        </div>
      </div>
    </aside>
  );
};
