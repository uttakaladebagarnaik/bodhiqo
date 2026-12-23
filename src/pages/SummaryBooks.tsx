import React, { useState } from 'react';
import {
  ArrowLeft,
  Atom,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileDown,
  Flag,
  HelpCircle,
  Languages,
  Lightbulb,
  NotebookPen,
  Printer,
  Sparkles,
  X,
} from 'lucide-react';
import { getLanguageDisplayName, getLanguageShortLabel, isHinglishMode } from '../data/languages';
import { submitMistakeReport } from '../lib/db';
import type { Chapter, CustomCourse, PreferredLanguage, Subject } from '../types';

interface SummaryBooksProps {
  subjects: Subject[];
  selectedSubjectId: Subject['id'] | null;
  selectedChapterId: string | null;
  onSelectSubject: (id: Subject['id'] | null) => void;
  onSelectChapter: (id: string | null) => void;
  onToggleChapterComplete: (subjectId: Subject['id'], chapterId: string) => void;
  language: PreferredLanguage;
  courseName: string;
  onToggleLanguage: (lang: PreferredLanguage) => void;
  onAskAIAboutChapter: (chapterTitle: string, prefillPrompt?: string) => void;
  onOpenNotesPanel: () => void;
  activeCustomCourse?: CustomCourse | null;
}

export const SummaryBooks: React.FC<SummaryBooksProps> = ({
  subjects,
  selectedSubjectId,
  selectedChapterId,
  onSelectSubject,
  onSelectChapter,
  onToggleChapterComplete,
  language,
  courseName,
  onToggleLanguage,
  onAskAIAboutChapter,
  onOpenNotesPanel,
  activeCustomCourse,
}) => {
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportLiveSaved, setReportLiveSaved] = useState(false);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportText, setReportText] = useState('');
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) ?? null;
  const activeChapter: Chapter | null =
    activeSubject?.chapters.find((c) => c.id === selectedChapterId) ?? null;

  const langLabel = getLanguageDisplayName(language);

  const handleExplainLikeTen = (chapterTitle: string) => {
    onAskAIAboutChapter(
      chapterTitle,
      `Explain "${chapterTitle}" like I'm 10 years old using simple everyday examples in ${langLabel}. Keep key exam terms clear.`
    );
  };

  const handleQuizMe = (chapterTitle: string) => {
    onAskAIAboutChapter(
      chapterTitle,
      `Quiz me on "${chapterTitle}" (${courseName}) in ${langLabel}. Ask 1 exam-style question first and wait for my answer.`
    );
  };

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
              Short, calm chapter notes with key formulas and printable 1-page sheets.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/[0.08] bg-obsidian-850 px-3 py-1 text-xs text-slate-300">
            <BookOpen className="h-3.5 w-3.5 text-cyanx-400" />
            {activeCustomCourse ? activeCustomCourse.name : courseName}
          </span>
        </div>

        {activeCustomCourse && (
          <section className="obsidian-card rounded-2xl p-5 border-goldx-400/25 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-goldx-300">
                  Custom Syllabus Topics
                </p>
                <h3 className="font-display text-lg font-bold text-white">
                  {activeCustomCourse.name}
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {activeCustomCourse.syllabusTopics.length} topics
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {activeCustomCourse.syllabusTopics.map((topic, idx) => (
                <div
                  key={`${topic}-${idx}`}
                  className="rounded-xl border border-white/[0.08] bg-obsidian-950/75 p-3 space-y-2.5"
                >
                  <p className="text-xs font-medium text-slate-200 leading-snug">{topic}</p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleExplainLikeTen(topic)}
                      className="rounded-lg border border-white/[0.08] bg-obsidian-900 px-2 py-1 text-[10px] font-medium text-slate-300 hover:border-cyanx-500/40 hover:text-cyanx-200 transition-colors"
                    >
                      Explain Like I&apos;m 10
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuizMe(topic)}
                      className="rounded-lg border border-cyanx-500/25 bg-cyanx-500/10 px-2 py-1 text-[10px] font-medium text-cyanx-300 hover:bg-cyanx-500/20 transition-colors"
                    >
                      Quiz Me
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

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
                          ? 'bg-cyanx-500/10 border-cyanx-500/25 text-cyanx-300'
                          : 'bg-blue-500/10 border-blue-400/25 text-blue-300'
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
                    <h3 className="font-display text-xl font-bold text-white group-hover:text-cyanx-300 transition-colors">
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
                      {subject.completedChapters} / {subject.totalChapters} chapters done
                    </span>
                    <span className="font-mono font-semibold text-cyanx-300">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isCyan ? 'bg-cyanx-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1 text-xs font-semibold text-cyanx-300">
                    <span>Open {subject.chapters.length} chapters</span>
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
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyanx-300 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Subjects
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyanx-400">
              {activeSubject.weightageLabel}
            </p>
            <h2 className="font-display text-2xl font-bold text-white mt-0.5">
              {activeSubject.name} — Chapters
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {activeSubject.completedChapters}/{activeSubject.totalChapters} done
          </span>
        </div>

        <div className="space-y-3">
          {activeSubject.chapters.map((chapter) => (
            <div
              key={chapter.id}
              className="obsidian-card-interactive rounded-2xl p-4 sm:p-5 space-y-3"
            >
              <button
                type="button"
                onClick={() => onSelectChapter(chapter.id)}
                className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold border ${
                      chapter.completed
                        ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300'
                        : 'bg-cyanx-500/10 border-cyanx-500/25 text-cyanx-300'
                    }`}
                  >
                    {String(chapter.number).padStart(2, '0')}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-white">
                        {chapter.title}
                      </h3>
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
                      <span>{chapter.formulas.length} formulas</span>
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
                        className="h-full rounded-full bg-cyanx-500"
                        style={{ width: `${chapter.completed ? 100 : chapter.progress}%` }}
                      />
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-500" />
                </div>
              </button>

              {/* Quick 1-click study actions right on each chapter card */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.05]">
                <button
                  type="button"
                  onClick={() => handleExplainLikeTen(chapter.title)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-obsidian-950/70 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-cyanx-500/40 hover:text-cyanx-200 transition-colors"
                >
                  <Sparkles className="h-3 w-3 text-cyanx-400" />
                  Explain Like I&apos;m 10
                </button>
                <button
                  type="button"
                  onClick={() => handleQuizMe(chapter.title)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-obsidian-950/70 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-goldx-400/40 hover:text-goldx-300 transition-colors"
                >
                  <HelpCircle className="h-3 w-3 text-goldx-400" />
                  Quiz Me on This
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Level 3: Clean Chapter Reader View
  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Top Breadcrumb + Reader Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={() => onSelectChapter(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyanx-300 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {activeSubject.name}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLanguage(isHinglishMode(language) ? 'english' : 'hinglish')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-obsidian-850 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyanx-500/35 transition-colors"
          >
            <Languages className="h-3.5 w-3.5 text-cyanx-400" />
            {getLanguageShortLabel(language)}
          </button>

          <button
            type="button"
            onClick={onOpenNotesPanel}
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-obsidian-850 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyanx-500/35 transition-colors"
          >
            <NotebookPen className="h-3.5 w-3.5 text-cyanx-400" />
            Notes
          </button>

          <button
            type="button"
            onClick={() => setCheatSheetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-goldx-400/35 bg-goldx-400/[0.08] px-3 py-1.5 text-xs font-semibold text-goldx-300 hover:bg-goldx-400/15 transition-colors"
          >
            <FileDown className="h-3.5 w-3.5" />
            1-Page Cheat Sheet
          </button>
        </div>
      </div>

      {/* Main Reader Surface */}
      <article className="obsidian-card rounded-2xl p-5 sm:p-8 space-y-8 no-print">
        <header className="space-y-4 border-b border-white/[0.07] pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-cyanx-500/12 border border-cyanx-500/25 px-2 py-0.5 font-semibold text-cyanx-300">
              Chapter {activeChapter.number}
            </span>
            <span className="rounded-md bg-goldx-400/12 border border-goldx-400/25 px-2 py-0.5 font-medium text-goldx-300">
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
            {isHinglishMode(language)
              ? activeChapter.summaryIntroHinglish
              : activeChapter.summaryIntro}
          </p>

          {/* 1-Click AI Reader Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleExplainLikeTen(activeChapter.title)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyanx-500/30 bg-cyanx-500/10 px-3 py-1.5 text-xs font-semibold text-cyanx-200 hover:bg-cyanx-500/18 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Explain Like I&apos;m 10
            </button>
            <button
              type="button"
              onClick={() => handleQuizMe(activeChapter.title)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-obsidian-850 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-goldx-400/40 hover:text-goldx-300 transition-colors"
            >
              <HelpCircle className="h-3.5 w-3.5 text-goldx-400" />
              Quiz Me on This
            </button>
          </div>
        </header>

        {/* Summary Sections */}
        <section className="space-y-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-cyanx-400">
            Core Summary
          </h3>
          {activeChapter.sections.map((sec) => (
            <div key={sec.heading} className="space-y-2.5">
              <h4 className="font-display text-lg font-bold text-slate-100">{sec.heading}</h4>
              <p className="text-[15px] leading-[1.8] text-slate-300">
                {isHinglishMode(language) ? sec.bodyHinglish : sec.body}
              </p>
              {sec.keyPoint && (
                <div className="flex items-start gap-2.5 rounded-xl border border-cyanx-500/20 bg-cyanx-500/[0.06] px-4 py-3 text-sm text-cyanx-100">
                  <Lightbulb className="h-4 w-4 shrink-0 text-cyanx-400 mt-0.5" />
                  <span>{sec.keyPoint}</span>
                </div>
              )}
            </div>
          ))}
        </section>

        {/* Key Formulas Deck */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-cyanx-400">
            Key Formulas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeChapter.formulas.map((formula) => (
              <div
                key={formula.id}
                className="rounded-xl border border-white/[0.08] bg-obsidian-950/90 p-4 space-y-1.5"
              >
                <div className="text-xs font-medium text-slate-400">{formula.label}</div>
                <div className="font-mono text-sm sm:text-[15px] font-semibold text-cyanx-300 break-words">
                  {formula.expression}
                </div>
                <div className="text-[11px] text-slate-500 leading-relaxed">{formula.note}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Exam Tips */}
        <section className="rounded-xl border border-blue-400/20 bg-blue-500/[0.05] p-4 sm:p-5 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
            Exam Tips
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
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeChapter.completed
                ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                : 'bg-cyanx-500 text-obsidian-950 hover:bg-cyanx-400'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {activeChapter.completed ? 'Chapter Done' : 'Mark Done'}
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

      {/* Printable 1-Page Cheat Sheet Modal (Crisp White Print Layout) */}
      {cheatSheetOpen && (
        <div
          className="cheat-sheet-overlay fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="1-Page Printable Cheat Sheet"
        >
          <div className="w-full max-w-3xl space-y-3 my-4">
            {/* Screen-only toolbar */}
            <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.1] bg-obsidian-900 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Printer className="h-4 w-4 text-cyanx-400" />
                <span>Ready for 1-page print or PDF save</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyanx-500 px-3.5 py-1.5 text-xs font-semibold text-obsidian-950 hover:bg-cyanx-400 transition-colors"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Save as PDF
                </button>
                <button
                  type="button"
                  onClick={() => setCheatSheetOpen(false)}
                  aria-label="Close cheat sheet preview"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Crisp White Single-Page Cheat Sheet */}
            <section className="cheat-sheet-print rounded-2xl bg-white text-slate-900 p-6 sm:p-8 shadow-panel space-y-5">
              <header className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Bodhiqo · 1-Page Cheat Sheet · {activeSubject.name}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-950 leading-tight">
                    Ch {activeChapter.number}: {activeChapter.title}
                  </h2>
                  <p className="text-xs text-slate-600">{courseName}</p>
                </div>
                <span className="shrink-0 rounded-md border border-slate-900 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-900">
                  PYQ: {activeChapter.difficulty}
                </span>
              </header>

              {/* Overview */}
              <div className="cheat-sheet-card space-y-1.5">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-700">
                  Quick Overview
                </h3>
                <p className="text-[13px] leading-relaxed text-slate-800">
                  {activeChapter.summaryIntro}
                </p>
              </div>

              {/* Key Formulas Grid */}
              <div className="space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-700">
                  Key Formulas
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeChapter.formulas.map((formula) => (
                    <div
                      key={formula.id}
                      className="cheat-sheet-card rounded-lg border border-slate-300 bg-slate-50 p-3 space-y-0.5"
                    >
                      <div className="text-[11px] font-semibold text-slate-600">
                        {formula.label}
                      </div>
                      <div className="font-mono text-sm font-bold text-slate-950">
                        {formula.expression}
                      </div>
                      <div className="text-[11px] text-slate-600">{formula.note}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Core Definitions & Points */}
              <div className="space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-700">
                  Key Points & Definitions
                </h3>
                <div className="space-y-2">
                  {activeChapter.sections.map((sec) => (
                    <div
                      key={sec.heading}
                      className="cheat-sheet-card rounded-lg border border-slate-200 p-3 space-y-1"
                    >
                      <h4 className="text-xs font-bold text-slate-900">{sec.heading}</h4>
                      <p className="text-xs leading-relaxed text-slate-700">{sec.body}</p>
                      {sec.keyPoint && (
                        <p className="text-[11px] font-semibold text-slate-900 pt-0.5">
                          Tip: {sec.keyPoint}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Exam Checklist */}
              <div className="cheat-sheet-card border-t border-slate-300 pt-3">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-700 mb-1.5">
                  Before You Write the Exam
                </h3>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-800">
                  {activeChapter.examTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>

              <footer className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-[10px] text-slate-500">
                <span>Generated by Bodhiqo Study Workspace</span>
                <span>{activeChapter.readTimeMin} min revision sheet</span>
              </footer>
            </section>
          </div>
        </div>
      )}

      {/* Report Mistake Modal */}
      {reportOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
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
                  {reportLiveSaved ? 'Report saved to Supabase' : 'Report saved locally'}
                </p>
                <p className="text-xs text-slate-400">
                  {reportLiveSaved
                    ? 'Thanks — we will review this line soon.'
                    : 'Connect Supabase and sign in to submit live reports.'}
                </p>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmitReport(e)} className="space-y-3">
                <textarea
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  rows={3}
                  required
                  placeholder="Tell us what looks wrong or unclear..."
                  className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 p-3 text-sm text-white placeholder:text-slate-500 focus:border-cyanx-500/50 focus:outline-none"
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
                    className="rounded-xl bg-goldx-400 px-4 py-2 text-xs font-semibold text-obsidian-950 hover:bg-goldx-300 disabled:opacity-60 transition-colors"
                  >
                    {reportSubmitting ? 'Sending…' : 'Send Report'}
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
