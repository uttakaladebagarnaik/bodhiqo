import React, { useState } from 'react';
import {
  ArrowLeft,
  Atom,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flag,
  Languages,
  Lightbulb,
  NotebookPen,
  Sparkles,
  X,
} from 'lucide-react';
import { submitMistakeReport } from '../lib/db';
import type { Chapter, PreferredLanguage, Subject } from '../types';

interface SummaryBooksProps {
  subjects: Subject[];
  selectedSubjectId: Subject['id'] | null;
  selectedChapterId: string | null;
  onSelectSubject: (id: Subject['id'] | null) => void;
  onSelectChapter: (id: string | null) => void;
  onToggleChapterComplete: (subjectId: Subject['id'], chapterId: string) => void;
  language: PreferredLanguage;
  onToggleLanguage: (lang: PreferredLanguage) => void;
  onAskAIAboutChapter: (chapterTitle: string) => void;
  onOpenNotesPanel: () => void;
}

export const SummaryBooks: React.FC<SummaryBooksProps> = ({
  subjects,
  selectedSubjectId,
  selectedChapterId,
  onSelectSubject,
  onSelectChapter,
  onToggleChapterComplete,
  language,
  onToggleLanguage,
  onAskAIAboutChapter,
  onOpenNotesPanel,
}) => {
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportLiveSaved, setReportLiveSaved] = useState(false);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportText, setReportText] = useState('');

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) ?? null;
  const activeChapter: Chapter | null =
    activeSubject?.chapters.find((c) => c.id === selectedChapterId) ?? null;

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChapter || !reportText.trim() || reportSubmitting) return;

    setReportSubmitting(true);
    const res = await submitMistakeReport(activeChapter.id, reportText);
    setReportLiveSaved(res.fromLive && res.data);
    setReportSubmitting(false);
    setReportSubmitted(true);

    setTimeout(() => {
      setReportOpen(false);
      setReportSubmitted(false);
      setReportLiveSaved(false);
      setReportText('');
    }, 1600);
  };

  // Level 1: Subject Cards
  if (!activeSubject) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">Summary Books</h2>
            <p className="text-sm text-slate-400 mt-1">
              Crisp NCERT-aligned revision chapters designed for long, distraction-free study sessions.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/[0.08] bg-obsidian-850 px-3 py-1 text-xs text-slate-300">
            <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
            Class 10 CBSE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {subjects.map((subject) => {
            const pct = Math.round((subject.completedChapters / subject.totalChapters) * 100);
            const isCyan = subject.accent === 'cyan';

            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onSelectSubject(subject.id)}
                className="group text-left obsidian-card-interactive rounded-2xl p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                        isCyan
                          ? 'bg-cyan-500/12 border-cyan-400/30 text-cyan-300'
                          : 'bg-blue-500/12 border-blue-400/30 text-blue-300'
                      }`}
                    >
                      {subject.id === 'science' ? (
                        <Atom className="h-6 w-6" />
                      ) : (
                        <Calculator className="h-6 w-6" />
                      )}
                    </div>
                    <span className="rounded-lg border border-white/[0.08] bg-obsidian-950 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                      {subject.weightageLabel}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold text-white group-hover:text-cyan-200 transition-colors">
                      {subject.name}
                    </h3>
                    <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
                      {subject.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {subject.completedChapters} / {subject.totalChapters} chapters mastered
                    </span>
                    <span className="font-mono font-semibold text-cyan-300">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isCyan
                          ? 'bg-gradient-to-r from-cyan-400 to-teal-400'
                          : 'bg-gradient-to-r from-blue-500 to-cyan-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1 text-xs font-semibold text-cyan-300">
                    <span>Browse {subject.chapters.length} sample chapters</span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Level 2: Chapter List
  if (!activeChapter) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => onSelectSubject(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-300 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Subjects
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-400">
              {activeSubject.weightageLabel}
            </p>
            <h2 className="font-display text-2xl font-bold text-white mt-0.5">
              {activeSubject.name} — Chapters
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {activeSubject.completedChapters}/{activeSubject.totalChapters} total syllabus complete
          </span>
        </div>

        <div className="space-y-3">
          {activeSubject.chapters.map((chapter) => (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onSelectChapter(chapter.id)}
              className="w-full text-left obsidian-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold border ${
                    chapter.completed
                      ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300'
                      : 'bg-cyan-500/10 border-cyan-400/25 text-cyan-300'
                  }`}
                >
                  {String(chapter.number).padStart(2, '0')}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-white">{chapter.title}</h3>
                    {chapter.completed && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Done
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {chapter.readTimeMin} min read
                    </span>
                    <span>{chapter.formulas.length} key formulas</span>
                    <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[11px] text-slate-300">
                      {chapter.difficulty}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                <div className="w-20">
                  <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-cyan-400"
                      style={{ width: `${chapter.completed ? 100 : chapter.progress}%` }}
                    />
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-500" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Level 3: Clean Chapter Reader View
  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Top Breadcrumb + Reader Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectChapter(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-300 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {activeSubject.name}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLanguage(language === 'english' ? 'hinglish' : 'english')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-obsidian-850 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/35 transition-colors"
          >
            <Languages className="h-3.5 w-3.5 text-cyan-400" />
            {language === 'hinglish' ? 'Hinglish' : 'English'}
          </button>

          <button
            type="button"
            onClick={onOpenNotesPanel}
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-obsidian-850 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/35 transition-colors"
          >
            <NotebookPen className="h-3.5 w-3.5 text-cyan-400" />
            Notes
          </button>

          <button
            type="button"
            onClick={() => onAskAIAboutChapter(activeChapter.title)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/12 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask Bodhiqo AI
          </button>
        </div>
      </div>

      {/* Main Reader Surface */}
      <article className="obsidian-card rounded-2xl p-5 sm:p-8 space-y-8">
        <header className="space-y-3 border-b border-white/[0.07] pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-cyan-500/12 border border-cyan-400/25 px-2 py-0.5 font-semibold text-cyan-300">
              Chapter {activeChapter.number}
            </span>
            <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-slate-300">
              {activeChapter.difficulty}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Clock className="h-3.5 w-3.5" /> {activeChapter.readTimeMin} min read
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {activeChapter.title}
          </h2>

          <p className="text-[15px] leading-[1.75] text-slate-300">
            {language === 'hinglish' ? activeChapter.summaryIntroHinglish : activeChapter.summaryIntro}
          </p>
        </header>

        {/* Summary Sections */}
        <section className="space-y-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-400">
            Core Summary
          </h3>
          {activeChapter.sections.map((sec) => (
            <div key={sec.heading} className="space-y-2.5">
              <h4 className="font-display text-lg font-bold text-slate-100">{sec.heading}</h4>
              <p className="text-[15px] leading-[1.8] text-slate-300">
                {language === 'hinglish' ? sec.bodyHinglish : sec.body}
              </p>
              {sec.keyPoint && (
                <div className="flex items-start gap-2.5 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] px-4 py-3 text-sm text-cyan-100">
                  <Lightbulb className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
                  <span>{sec.keyPoint}</span>
                </div>
              )}
            </div>
          ))}
        </section>

        {/* Key Formulas Deck */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-400">
            Key Formulas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeChapter.formulas.map((formula) => (
              <div
                key={formula.id}
                className="rounded-xl border border-white/[0.08] bg-obsidian-950/90 p-4 space-y-1.5"
              >
                <div className="text-xs font-medium text-slate-400">{formula.label}</div>
                <div className="font-mono text-sm sm:text-[15px] font-semibold text-cyan-300 break-words">
                  {formula.expression}
                </div>
                <div className="text-[11px] text-slate-500 leading-relaxed">{formula.note}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Exam Tips */}
        <section className="rounded-xl border border-blue-400/20 bg-blue-500/[0.06] p-4 sm:p-5 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
            Board Exam Scoring Tips
          </h3>
          <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
            {activeChapter.examTips.map((tip) => (
              <li key={tip} className="leading-relaxed">
                {tip}
              </li>
            ))}
          </ul>
        </section>

        {/* Reader Footer Actions */}
        <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.07]">
          <button
            type="button"
            onClick={() => onToggleChapterComplete(activeSubject.id, activeChapter.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
              activeChapter.completed
                ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-obsidian-950 hover:brightness-110 shadow-cyanGlow'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {activeChapter.completed ? 'Chapter Completed' : 'Mark as Completed'}
          </button>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-obsidian-850 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-amber-400/40 hover:text-amber-200 transition-colors"
          >
            <Flag className="h-3.5 w-3.5" />
            Report Mistake
          </button>
        </footer>
      </article>

      {/* Static Report Mistake Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Report a mistake in this chapter"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-obsidian-900 p-5 shadow-panel space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-white">Report Mistake</h3>
                <p className="text-xs text-slate-400 mt-0.5">{activeChapter.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {reportSubmitted ? (
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-center space-y-1">
                <CheckCircle2 className="h-6 w-6 text-emerald-400 mx-auto" />
                <p className="text-sm font-semibold text-emerald-200">
                  {reportLiveSaved
                    ? 'Report saved to Supabase'
                    : 'Report logged (demo mode)'}
                </p>
                <p className="text-xs text-slate-400">
                  {reportLiveSaved
                    ? 'Thank you! Academic editors can now review this flagged summary.'
                    : 'Sign in with Supabase configured to submit live reports.'}
                </p>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmitReport(e)} className="space-y-3">
                <textarea
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  rows={3}
                  required
                  placeholder="Describe the typo, formula sign issue, or unclear line..."
                  className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 p-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="rounded-xl px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reportSubmitting}
                    className="rounded-xl bg-amber-400/90 px-4 py-2 text-xs font-semibold text-obsidian-950 hover:bg-amber-300 disabled:opacity-60 transition-colors"
                  >
                    {reportSubmitting ? 'Submitting…' : 'Submit Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
