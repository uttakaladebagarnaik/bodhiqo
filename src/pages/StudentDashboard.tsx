import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Flame,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { getLanguageDisplayName } from '../data/languages';
import type { AppTab, CustomCourse, StudyTask, Subject, UserProfile } from '../types';

interface StudentDashboardProps {
  profile: UserProfile;
  subjects: Subject[];
  tasks: StudyTask[];
  onToggleTask: (taskId: string) => void;
  onNavigate: (tab: AppTab) => void;
  onContinueChapter: (subjectId: Subject['id'], chapterId: string) => void;
  mistakeCount: number;
  activeCustomCourse?: CustomCourse | null;
}

function getDaysRemaining(targetDate: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(targetDate + 'T00:00:00');
  const diffMs = target.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  profile,
  subjects,
  tasks,
  onToggleTask,
  onNavigate,
  onContinueChapter,
  mistakeCount,
  activeCustomCourse,
}) => {
  const daysLeft = getDaysRemaining(profile.targetExamDate);
  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalTopics = subjects.reduce((sum, s) => sum + s.totalChapters, 0);
  const completedTopics = subjects.reduce((sum, s) => sum + s.completedChapters, 0);
  const completionPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const formattedExamDate = (() => {
    const parsed = new Date(profile.targetExamDate + 'T00:00:00');
    if (Number.isNaN(parsed.getTime())) return profile.targetExamDate;
    return parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  })();

  const firstName = profile.name.split(' ')[0] || 'Student';

  return (
    <div className="space-y-6">
      {/* Greeting + Exam Countdown Hero Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-5">
        {/* Exam Countdown Card */}
        <section className="xl:col-span-2 relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-obsidian-850 via-obsidian-900 to-obsidian-950 p-5 sm:p-6 shadow-panel">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="space-y-2 max-w-lg">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300">
                <CalendarClock className="h-3.5 w-3.5" />
                <span>Upcoming Exam Countdown</span>
              </div>
              <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-white">
                Good session ahead, {firstName}.
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Target: <span className="text-slate-200 font-medium">{formattedExamDate}</span> ·{' '}
                Planned pace:{' '}
                <span className="text-cyan-300 font-medium">{profile.dailyStudyHours} hrs/day</span>{' '}
                ({getLanguageDisplayName(profile.language)})
              </p>
            </div>

            <div className="flex sm:flex-col items-baseline sm:items-end justify-between gap-1 shrink-0 rounded-2xl border border-white/[0.08] bg-obsidian-950/70 px-5 py-4 min-w-[144px]">
              <span className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-cyan-300">
                {daysLeft}
              </span>
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
                Days Left
              </span>
            </div>
          </div>

          {/* Syllabus completion slim bar */}
          <div className="relative mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-400">Overall Syllabus Readiness</span>
                <span className="font-mono font-semibold text-cyan-300">{completionPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-obsidian-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200 transition-colors shrink-0"
            >
              View Plan
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Continue Learning Card */}
        <section className="obsidian-card-interactive rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-400">
                Continue Learning
              </span>
              <span className="rounded-md bg-blue-500/15 border border-blue-400/25 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                Science · Ch 10
              </span>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-white leading-snug">
                Light — Reflection & Refraction
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Pick up at <span className="text-slate-200">Power of a Lens</span> and review 5 key sign-convention formulas.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="text-slate-400">Chapter progress</span>
                <span className="font-mono text-slate-200">65%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                <div className="h-full w-[65%] rounded-full bg-cyan-400" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onContinueChapter('science', 'sci-10')}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 text-sm font-semibold text-obsidian-950 hover:brightness-110 transition-all shadow-cyanGlow"
          >
            <Play className="h-4 w-4 fill-current" />
            Resume Chapter
          </button>
        </section>
      </div>

      {/* Custom Course Syllabus Topics (when learner selects a custom course) */}
      {activeCustomCourse && (
        <section className="obsidian-card rounded-2xl p-5 space-y-3 border-goldx-400/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-goldx-300">
                Custom Study Workspace
              </span>
              <h3 className="font-display text-base font-bold text-white mt-0.5">
                {activeCustomCourse.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ai')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyanx-500/30 bg-cyanx-500/10 px-3 py-1.5 text-xs font-medium text-cyanx-300 hover:bg-cyanx-500/20 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Study with Bodhiqo AI
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeCustomCourse.syllabusTopics.map((topic) => (
              <span
                key={topic}
                className="rounded-lg border border-white/[0.08] bg-obsidian-950/80 px-2.5 py-1 text-xs text-slate-200"
              >
                {topic}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Quick Progress Cards */}
      <section aria-label="Quick progress metrics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="obsidian-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Completed Topics</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-400/20">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">{completedTopics}</span>
            <span className="text-sm text-slate-500">/ {totalTopics}</span>
          </div>
          <p className="mt-1.5 text-xs text-emerald-400">+2 chapters completed this week</p>
        </div>

        <div className="obsidian-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Test Accuracy</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-300 border border-blue-400/20">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">84%</span>
            <span className="text-xs font-medium text-emerald-400">+6%</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            {mistakeCount} active cards in Mistake Vault
          </p>
        </div>

        <div className="obsidian-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Study Streak</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-300 border border-amber-400/20">
              <Flame className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">12</span>
            <span className="text-sm text-slate-400">days</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">Best streak: 18 days · Keep it steady</p>
        </div>
      </section>

      {/* Today's Checklist + Quick Action Launchers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 obsidian-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.06]">
            <div>
              <h3 className="font-display text-base font-bold text-white">Aaj kya padhna hai?</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {completedTasks} of {tasks.length} tasks done today
              </p>
            </div>
            <span className="font-mono text-xs font-semibold rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-cyan-300">
              {Math.round((completedTasks / Math.max(tasks.length, 1)) * 100)}%
            </span>
          </div>

          <ul className="divide-y divide-white/[0.05] mt-1">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 py-3.5 group"
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="flex items-start gap-3 text-left flex-1 min-w-0"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-cyan-400 mt-0.5" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-slate-500 group-hover:text-cyan-400/70 transition-colors mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium leading-snug ${
                        task.completed ? 'line-through text-slate-500' : 'text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                      <span
                        className={`rounded px-1.5 py-0.5 font-medium ${
                          task.subject === 'Science'
                            ? 'bg-cyan-500/10 text-cyan-300'
                            : task.subject === 'Mathematics'
                            ? 'bg-blue-500/10 text-blue-300'
                            : 'bg-amber-500/10 text-amber-300'
                        }`}
                      >
                        {task.subject}
                      </span>
                      <span>{task.type}</span>
                      <span className="font-mono">· {task.durationMin}m</span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate(task.targetTab)}
                  className="rounded-lg border border-white/[0.08] bg-obsidian-800 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-cyan-400/35 hover:text-cyan-200 transition-colors shrink-0"
                >
                  Open
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Focused Core Loop Shortcuts */}
        <section className="space-y-3">
          <button
            type="button"
            onClick={() => onNavigate('ai')}
            className="w-full text-left obsidian-card-interactive rounded-2xl p-4 flex items-start gap-3.5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-400/30 text-cyan-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-white">Ask Bodhiqo AI</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Get syllabus-grounded hints in English or Hinglish, worked examples, or instant quizzes.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="w-full text-left obsidian-card-interactive rounded-2xl p-4 flex items-start gap-3.5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-400/25 text-amber-300">
              <Target className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-white">Clear Mistake Vault</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {mistakeCount} questions scheduled with 3-day / 7-day spaced repetition tags.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('books')}
            className="w-full text-left obsidian-card-interactive rounded-2xl p-4 flex items-start gap-3.5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-400/25 text-blue-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-white">Formula Revision Sheets</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Clean distraction-free chapter summaries with tablet split-panel notes.
              </p>
            </div>
          </button>
        </section>
      </div>
    </div>
  );
};
