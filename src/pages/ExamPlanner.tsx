import React, { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Circle, Clock, Sparkles } from 'lucide-react';
import type { StudyBlock, UserProfile, WeeklyPlanDay } from '../types';

interface ExamPlannerProps {
  profile: UserProfile;
  onOpenOnboarding: () => void;
}

const PLAN_TEMPLATES: Array<{
  focusTheme: string;
  items: Array<Omit<StudyBlock, 'id' | 'done' | 'durationHours' | 'timeSlot'>>;
}> = [
  {
    focusTheme: 'Optics & Quadratic Core',
    items: [
      { subject: 'Science', topic: 'Light — Lens Formula & Power', mode: 'Read' },
      { subject: 'Mathematics', topic: 'Quadratic Equations — Discriminant Drills', mode: 'Solve' },
      { subject: 'Mistake Vault', topic: '3-day spaced repetition cards', mode: 'Review' },
    ],
  },
  {
    focusTheme: 'Electricity Numericals',
    items: [
      { subject: 'Science', topic: 'Series vs. Parallel Circuit Sets', mode: 'Solve' },
      { subject: 'Mathematics', topic: 'Trigonometry Identity Proofs', mode: 'Read' },
      { subject: 'Mistake Vault', topic: 'Sign convention audit', mode: 'Review' },
    ],
  },
  {
    focusTheme: 'Equations & AP Revision',
    items: [
      { subject: 'Science', topic: 'Chemical Reactions & Balancing', mode: 'Read' },
      { subject: 'Mathematics', topic: 'Arithmetic Progressions Word Problems', mode: 'Solve' },
      { subject: 'Mistake Vault', topic: 'Weekly formula recall', mode: 'Review' },
    ],
  },
  {
    focusTheme: 'Mixed Mock Checkpoint',
    items: [
      { subject: 'Mock Test', topic: '45-min Timed Science Section B', mode: 'Solve' },
      { subject: 'Mock Test', topic: 'Maths Case-Study Questions', mode: 'Solve' },
      { subject: 'Mistake Vault', topic: 'Tag errors into 3-day / 7-day vault', mode: 'Review' },
    ],
  },
  {
    focusTheme: 'High-Weightage Polish',
    items: [
      { subject: 'Science', topic: 'Ray Diagrams Practice Sheet', mode: 'Solve' },
      { subject: 'Mathematics', topic: 'Quadratic Word Problems', mode: 'Solve' },
      { subject: 'Mistake Vault', topic: '7-day overdue cards', mode: 'Review' },
    ],
  },
  {
    focusTheme: 'Deep Formula Consolidation',
    items: [
      { subject: 'Science', topic: 'Electricity Power & kWh Summary', mode: 'Read' },
      { subject: 'Mathematics', topic: 'Trig Standard Angles Drill', mode: 'Review' },
      { subject: 'Mistake Vault', topic: 'Error-log summary', mode: 'Review' },
    ],
  },
  {
    focusTheme: 'Light Recovery & Planning',
    items: [
      { subject: 'Mistake Vault', topic: 'Calm sweep of flagged formulas', mode: 'Review' },
      { subject: 'Science', topic: 'Preview next NCERT chapter', mode: 'Read' },
      { subject: 'Mathematics', topic: '5 quick warm-up MCQs', mode: 'Solve' },
    ],
  },
];

function buildWeeklyPlan(dailyHours: number): WeeklyPlanDay[] {
  const today = new Date();
  const slotLabels = ['06:30 PM', '07:45 PM', '09:00 PM'];
  const weights = [0.4, 0.4, 0.2];

  return PLAN_TEMPLATES.map((tpl, dayOffset) => {
    const d = new Date(today);
    d.setDate(today.getDate() + dayOffset);
    const dayShort = dayOffset === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dateLabel = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

    const blocks: StudyBlock[] = tpl.items.map((item, idx) => ({
      ...item,
      id: `blk-${dayOffset}-${idx}`,
      timeSlot: slotLabels[idx] ?? '08:00 PM',
      durationHours: Number((dailyHours * (weights[idx] ?? 0.33)).toFixed(1)),
      done: dayOffset === 0 && idx === 0,
    }));

    return {
      dayIndex: dayOffset,
      dayShort,
      dateLabel,
      focusTheme: tpl.focusTheme,
      blocks,
    };
  });
}

export const ExamPlanner: React.FC<ExamPlannerProps> = ({ profile, onOpenOnboarding }) => {
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({ 'blk-0-0': true });

  const plan = useMemo(() => buildWeeklyPlan(profile.dailyStudyHours), [profile.dailyStudyHours]);
  const activeDay = plan[selectedDayIdx] ?? plan[0];

  const daysUntilExam = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(profile.targetExamDate + 'T00:00:00');
    return Math.max(0, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  }, [profile.targetExamDate]);

  const toggleBlock = (id: string) => {
    setDoneMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header + View Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">Exam Planner</h2>
          <p className="text-sm text-slate-400 mt-1">
            Auto-balanced around{' '}
            <span className="text-cyan-300 font-medium">{profile.dailyStudyHours} hrs/day</span>{' '}
            and <span className="font-mono text-slate-200">{daysUntilExam} days</span> to your exam.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-obsidian-900 p-1">
            {(['daily', 'weekly'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  viewMode === mode
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenOnboarding}
            className="rounded-xl border border-white/[0.08] bg-obsidian-850 px-3 py-2 text-xs font-medium text-slate-300 hover:border-cyan-400/35 hover:text-cyan-200 transition-colors"
          >
            Adjust Goals
          </button>
        </div>
      </div>

      {/* Day Selector Strip */}
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
        {plan.map((day) => {
          const isSelected = day.dayIndex === selectedDayIdx;
          const completedCount = day.blocks.filter((b) => doneMap[b.id]).length;

          return (
            <button
              key={day.dayIndex}
              type="button"
              onClick={() => setSelectedDayIdx(day.dayIndex)}
              className={`rounded-xl border px-2.5 py-3 text-center transition-all ${
                isSelected
                  ? 'border-cyan-400/45 bg-cyan-500/12 text-white shadow-cyanSubtle'
                  : 'border-white/[0.07] bg-obsidian-900 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="text-[11px] font-semibold">{day.dayShort}</div>
              <div className="font-mono text-xs text-slate-300 mt-0.5">{day.dateLabel}</div>
              <div className="mt-2 flex justify-center gap-1">
                {day.blocks.map((b) => (
                  <span
                    key={b.id}
                    className={`h-1.5 w-1.5 rounded-full ${
                      doneMap[b.id] ? 'bg-cyan-400' : 'bg-white/[0.15]'
                    }`}
                  />
                ))}
              </div>
              <span className="sr-only">{completedCount} blocks completed</span>
            </button>
          );
        })}
      </div>

      {/* Daily Schedule View */}
      {viewMode === 'daily' && activeDay && (
        <section className="obsidian-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/[0.06]">
            <div>
              <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold uppercase tracking-wider">
                <CalendarDays className="h-3.5 w-3.5" />
                {activeDay.dayShort} · {activeDay.dateLabel}
              </div>
              <h3 className="font-display text-lg font-bold text-white mt-1">
                Focus: {activeDay.focusTheme}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-obsidian-950 px-3 py-1.5 font-mono text-xs text-cyan-300">
              <Clock className="h-3.5 w-3.5" />
              {profile.dailyStudyHours.toFixed(1)}h total
            </span>
          </div>

          <div className="space-y-3">
            {activeDay.blocks.map((block) => {
              const checked = Boolean(doneMap[block.id]);
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => toggleBlock(block.id)}
                  className={`w-full text-left flex items-start sm:items-center justify-between gap-4 rounded-xl border p-4 transition-all ${
                    checked
                      ? 'border-cyan-400/25 bg-cyan-500/[0.06]'
                      : 'border-white/[0.07] bg-obsidian-950/75 hover:border-cyan-400/30'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    {checked ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-cyan-400 mt-0.5" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-slate-500 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          checked ? 'line-through text-slate-400' : 'text-white'
                        }`}
                      >
                        {block.topic}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]">
                        <span
                          className={`rounded px-1.5 py-0.5 font-medium ${
                            block.subject === 'Science'
                              ? 'bg-cyan-500/12 text-cyan-300'
                              : block.subject === 'Mathematics'
                              ? 'bg-blue-500/12 text-blue-300'
                              : block.subject === 'Mock Test'
                              ? 'bg-purple-500/15 text-purple-300'
                              : 'bg-amber-500/12 text-amber-300'
                          }`}
                        >
                          {block.subject}
                        </span>
                        <span className="text-slate-400">{block.mode}</span>
                        <span className="text-slate-500 font-mono">· {block.timeSlot}</span>
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-300 shrink-0">
                    {block.durationHours}h
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Weekly Grid View */}
      {viewMode === 'weekly' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {plan.map((day) => (
            <div key={day.dayIndex} className="obsidian-card rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                <div>
                  <span className="text-xs font-bold text-white">{day.dayShort}</span>
                  <span className="ml-2 font-mono text-[11px] text-slate-400">{day.dateLabel}</span>
                </div>
                <span className="text-[11px] font-medium text-cyan-300">{day.focusTheme}</span>
              </div>
              <ul className="space-y-2">
                {day.blocks.map((block) => {
                  const checked = Boolean(doneMap[block.id]);
                  return (
                    <li key={block.id}>
                      <button
                        type="button"
                        onClick={() => toggleBlock(block.id)}
                        className="w-full text-left flex items-start gap-2.5 rounded-lg p-1.5 hover:bg-white/[0.03] transition-colors"
                      >
                        {checked ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-xs font-medium truncate ${
                              checked ? 'line-through text-slate-500' : 'text-slate-200'
                            }`}
                          >
                            {block.topic}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {block.subject} · {block.durationHours}h
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-obsidian-900/70 px-4 py-3 text-xs text-slate-400">
        <Sparkles className="h-4 w-4 shrink-0 text-cyan-400" />
        <span>
          Every week automatically reserves 20% of study time for Mistake Vault spaced repetition.
        </span>
      </div>
    </div>
  );
};
