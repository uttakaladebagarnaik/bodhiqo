import React, { useEffect, useState } from 'react';
import {
  ClipboardPlus,
  Flame,
  Lock,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_ASSIGNMENTS,
  STUDENT_PROGRESS_ROWS,
  TEACHER_CLASSES,
} from '../data/mockData';
import { fetchTeacherClassProgress } from '../lib/db';
import type { AssignmentItem, StudentProgressRow } from '../types';

export const TeacherWorkspace: React.FC = () => {
  const [selectedClassId, setSelectedClassId] = useState<string>(TEACHER_CLASSES[0]?.id ?? '');
  const [assignments, setAssignments] = useState<AssignmentItem[]>(INITIAL_ASSIGNMENTS);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<'Science' | 'Mathematics'>('Science');
  const [chapterTitle, setChapterTitle] = useState('Light — Reflection & Refraction');
  const [dueDate, setDueDate] = useState('2026-12-27');
  const [liveRows, setLiveRows] = useState<StudentProgressRow[] | null>(null);
  const [usingLiveRpc, setUsingLiveRpc] = useState(false);

  const activeClass =
    TEACHER_CLASSES.find((c) => c.id === selectedClassId) ?? TEACHER_CLASSES[0];

  useEffect(() => {
    let active = true;
    setLiveRows(null);
    setUsingLiveRpc(false);

    void fetchTeacherClassProgress(selectedClassId).then((res) => {
      if (!active) return;
      if (res.fromLive && res.data.length > 0) {
        setLiveRows(res.data);
        setUsingLiveRpc(true);
      }
    });

    return () => {
      active = false;
    };
  }, [selectedClassId]);

  const classStudents =
    liveRows ?? STUDENT_PROGRESS_ROWS.filter((s) => s.classId === selectedClassId);
  const classAssignments = assignments.filter((a) => a.classId === selectedClassId);

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !activeClass) return;

    const newAssignment: AssignmentItem = {
      id: `asg-${Date.now()}`,
      classId: activeClass.id,
      className: activeClass.name,
      title: title.trim(),
      subject,
      chapterTitle: chapterTitle.trim() || 'Core Chapter Revision',
      dueDate,
      submittedCount: 0,
      totalStudents: activeClass.studentCount,
      status: 'Active',
    };

    setAssignments((prev) => [newAssignment, ...prev]);
    setTitle('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header + Create Assignment Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300 mb-2">
            Teacher Preview Mode
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Classroom & Aggregated Progress
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Assign syllabus practice sets and monitor class-level mastery metrics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 text-sm font-semibold text-obsidian-950 hover:brightness-110 transition-all shadow-cyanGlow"
        >
          <ClipboardPlus className="h-4 w-4" />
          Create Assignment
        </button>
      </div>

      {/* Explicit Privacy Guarantee Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] px-4 py-3.5 text-xs sm:text-sm text-emerald-100">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
          <Lock className="h-4 w-4" />
        </div>
        <div>
          <p className="font-semibold text-emerald-200 flex items-center gap-1.5">
            Student AI Privacy Enforced
            <ShieldCheck className="h-3.5 w-3.5" />
          </p>
          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
            Teachers can view <strong>aggregated mastery, topic completion, and quiz accuracy only</strong>. This workspace has <strong>strictly NO access</strong> to private student Bodhiqo AI chat histories.
          </p>
        </div>
      </div>

      {/* Class List Cards */}
      <section aria-label="Class list" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TEACHER_CLASSES.map((cls) => {
          const isSelected = cls.id === selectedClassId;
          return (
            <button
              key={cls.id}
              type="button"
              onClick={() => setSelectedClassId(cls.id)}
              className={`text-left rounded-2xl border p-5 transition-all space-y-4 ${
                isSelected
                  ? 'border-blue-400/50 bg-blue-500/[0.08] shadow-cyanSubtle'
                  : 'obsidian-card hover:border-white/20'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-white">{cls.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{cls.subject}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.05] px-2 py-1 text-xs font-mono text-slate-200">
                  <Users className="h-3.5 w-3.5 text-cyan-400" />
                  {cls.studentCount}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-white/[0.06]">
                <div>
                  <span className="text-slate-400 block">Avg Accuracy</span>
                  <span className="font-mono text-lg font-bold text-cyan-300">
                    {cls.avgAccuracy}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Syllabus Done</span>
                  <span className="font-mono text-lg font-bold text-white">
                    {cls.syllabusProgress}%
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Active Assignments + Aggregated Student Progress Table */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <section className="xl:col-span-2 obsidian-card rounded-2xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-white/[0.06]">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Aggregated Student Progress — {activeClass?.name}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Metrics only · Private AI chats excluded
              </p>
            </div>
            <span className="font-mono text-xs text-slate-400">
              {usingLiveRpc
                ? `Live RPC · ${classStudents.length} students`
                : `Demo sample · ${classStudents.length} students`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/[0.06] bg-obsidian-950/60 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3">Student</th>
                  <th className="px-4 py-3">Topics</th>
                  <th className="px-4 py-3">Accuracy</th>
                  <th className="px-4 py-3">Streak</th>
                  <th className="px-4 py-3">Open Mistakes</th>
                  <th className="px-4 py-3">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-sm">
                {classStudents.map((row) => {
                  const pct = Math.round((row.completedTopics / row.totalTopics) * 100);
                  return (
                    <tr key={row.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3.5 font-medium text-white">{row.studentName}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-200">
                            {row.completedTopics}/{row.totalTopics}
                          </span>
                          <div className="h-1.5 w-14 rounded-full bg-white/[0.08] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-cyan-400"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                            row.testAccuracy >= 80
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : row.testAccuracy >= 70
                              ? 'bg-cyan-500/15 text-cyan-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {row.testAccuracy}%
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-amber-300">
                          <Flame className="h-3.5 w-3.5" />
                          {row.streakDays}d
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-300">
                        {row.mistakeVaultOpen}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-400">{row.lastActive}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Assignments Sidebar */}
        <section className="obsidian-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <h3 className="font-display text-base font-bold text-white">Assignments</h3>
            <span className="font-mono text-xs text-cyan-300">{classAssignments.length}</span>
          </div>

          <div className="space-y-3">
            {classAssignments.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No assignments for this section yet.
              </p>
            ) : (
              classAssignments.map((asg) => {
                const subPct = Math.round((asg.submittedCount / asg.totalStudents) * 100);
                return (
                  <div
                    key={asg.id}
                    className="rounded-xl border border-white/[0.07] bg-obsidian-950/75 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-white leading-snug">
                        {asg.title}
                      </span>
                      <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300 shrink-0">
                        {asg.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {asg.subject} · {asg.chapterTitle}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Due {asg.dueDate}</span>
                      <span className="font-mono text-cyan-300">
                        {asg.submittedCount}/{asg.totalStudents} submitted
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                        style={{ width: `${subPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Create Assignment Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create new assignment"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-obsidian-900 p-6 shadow-panel space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-white">Create Assignment</h3>
                <p className="text-xs text-slate-400 mt-0.5">Target: {activeClass?.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Assignment Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Mirror Formula Numerical Set"
                  className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value as 'Science' | 'Mathematics')}
                    className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
                  >
                    <option value="Science" className="bg-obsidian-900">Science</option>
                    <option value="Mathematics" className="bg-obsidian-900">Mathematics</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none [color-scheme:dark]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Chapter</label>
                <input
                  type="text"
                  value={chapterTitle}
                  onChange={(e) => setChapterTitle(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-semibold text-obsidian-950 hover:brightness-110 transition-all"
                >
                  Publish Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
