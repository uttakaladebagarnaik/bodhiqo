import React, { useState } from 'react';
import {
  BookMarked,
  Check,
  ChevronDown,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  COURSE_CATEGORY_ORDER,
  getAllCourses,
  getCourseLevelLabel,
  inferCourseLevel,
  parseSyllabusTopics,
} from '../data/courses';
import type { CourseLevel, CustomCourse } from '../types';

interface CourseSwitcherProps {
  selectedCourse: string;
  customCourses: CustomCourse[];
  collapsed?: boolean;
  onSelectCourse: (courseName: string, level: CourseLevel) => void;
  onAddCustomCourse: (course: CustomCourse) => void;
  onDeleteCustomCourse?: (id: string) => void;
}

export const CourseSwitcher: React.FC<CourseSwitcherProps> = ({
  selectedCourse,
  customCourses,
  collapsed = false,
  onSelectCourse,
  onAddCustomCourse,
  onDeleteCustomCourse,
}) => {
  const [open, setOpen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customLevel, setCustomLevel] = useState<CourseLevel>('custom');
  const [syllabusInput, setSyllabusInput] = useState('');

  const allCourses = getAllCourses(customCourses);
  const activeCourse = allCourses.find(
    (c) => c.name.toLowerCase() === selectedCourse.trim().toLowerCase()
  );
  const activeLabel = activeCourse?.shortLabel ?? selectedCourse;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    if (!trimmedName) return;

    const topics = parseSyllabusTopics(syllabusInput);
    const newCourse: CustomCourse = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      shortLabel: trimmedName.slice(0, 18),
      category: 'Custom',
      level: customLevel === 'custom' ? inferCourseLevel(trimmedName) : customLevel,
      description: 'Custom learner-created study workspace.',
      syllabusTopics: topics.length > 0 ? topics : ['Core Fundamentals', 'Key Practice Set'],
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    onAddCustomCourse(newCourse);
    onSelectCourse(newCourse.name, newCourse.level);
    setCustomName('');
    setSyllabusInput('');
    setCustomLevel('custom');
    setShowCreateForm(false);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setShowCreateForm(false);
        }}
        title={`Active course: ${selectedCourse}`}
        aria-expanded={open}
        className={`flex w-full items-center gap-2 rounded-xl border border-white/[0.08] bg-obsidian-950/75 text-left transition-colors hover:border-cyanx-500/40 ${
          collapsed ? 'justify-center p-2' : 'px-3 py-2'
        }`}
      >
        <BookMarked className="h-4 w-4 shrink-0 text-goldx-400" />
        {!collapsed && (
          <>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.12em] text-slate-500 leading-none mb-0.5">
                Workspace
              </p>
              <p className="text-xs font-semibold text-slate-100 truncate">{activeLabel}</p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          </>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] md:bg-transparent md:backdrop-blur-none"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label="Universal course switcher"
            className={`fixed inset-x-4 top-20 z-50 md:absolute md:inset-x-auto md:top-full md:mt-2 ${
              collapsed ? 'md:left-0' : 'md:left-0'
            } md:w-[320px] rounded-2xl border border-white/[0.1] bg-obsidian-900 p-3.5 shadow-panel`}
          >
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/[0.06]">
              <div>
                <h3 className="font-display text-xs font-bold text-white">
                  {showCreateForm ? 'Create Custom Course' : 'Switch Course / Exam'}
                </h3>
                <p className="text-[10px] text-slate-500">
                  {showCreateForm
                    ? 'Saved locally to generate your syllabus workspace.'
                    : 'Adapts Bodhiqo AI depth automatically.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close course switcher"
                className="rounded p-1 text-slate-500 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {showCreateForm ? (
              <form onSubmit={handleCreate} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-300">
                    Course / Exam Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g., GATE CS 2027, IELTS, JavaScript DSA"
                    className="w-full rounded-lg border border-white/[0.1] bg-obsidian-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyanx-500/55 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-300">
                    Explanation Depth
                  </label>
                  <select
                    value={customLevel}
                    onChange={(e) => setCustomLevel(e.target.value as CourseLevel)}
                    className="w-full rounded-lg border border-white/[0.1] bg-obsidian-950 px-2.5 py-2 text-xs text-white focus:border-cyanx-500/55 focus:outline-none"
                  >
                    <option value="custom">Auto-detect from course name</option>
                    <option value="foundation">Class 6–8 (Simple storytelling)</option>
                    <option value="boards">Class 9–12 (Step-by-step board focus)</option>
                    <option value="competitive">JEE / NEET / UPSC (Deep analytical)</option>
                    <option value="tech">Coding / B.Tech (Dry-run code traces)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-300">
                    Paste Syllabus Topics (one per line or comma)
                  </label>
                  <textarea
                    rows={3}
                    value={syllabusInput}
                    onChange={(e) => setSyllabusInput(e.target.value)}
                    placeholder={'Arrays & Hashing\nBinary Search\nDynamic Programming'}
                    className="w-full rounded-lg border border-white/[0.1] bg-obsidian-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyanx-500/55 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-cyanx-500 px-3.5 py-1.5 text-xs font-semibold text-obsidian-950 hover:bg-cyanx-400 transition-colors"
                  >
                    Create Workspace
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
                  {COURSE_CATEGORY_ORDER.map((category) => {
                    const group = allCourses.filter((c) => c.category === category);
                    if (group.length === 0) return null;
                    return (
                      <div key={category} className="space-y-1">
                        <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                          {category}
                        </p>
                        {group.map((course) => {
                          const isSelected =
                            course.name.toLowerCase() === selectedCourse.trim().toLowerCase();
                          return (
                            <div
                              key={course.id}
                              className={`flex items-center justify-between gap-1 rounded-lg border transition-colors ${
                                isSelected
                                  ? 'border-cyanx-500/40 bg-cyanx-500/10'
                                  : 'border-transparent hover:bg-white/[0.04]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectCourse(course.name, course.level);
                                  setOpen(false);
                                }}
                                className="flex flex-1 min-w-0 items-center justify-between gap-2 px-2.5 py-1.5 text-left"
                              >
                                <div className="min-w-0">
                                  <p
                                    className={`text-xs font-medium truncate ${
                                      isSelected ? 'text-white' : 'text-slate-200'
                                    }`}
                                  >
                                    {course.name}
                                  </p>
                                  <p className="text-[10px] text-slate-500 truncate">
                                    {course.isCustom
                                      ? `${course.syllabusTopics.length} custom topics`
                                      : getCourseLevelLabel(course.level)}
                                  </p>
                                </div>
                                {isSelected && (
                                  <Check className="h-3.5 w-3.5 shrink-0 text-cyanx-400" />
                                )}
                              </button>
                              {course.isCustom && onDeleteCustomCourse && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteCustomCourse(course.id)}
                                  title="Remove custom course"
                                  aria-label={`Remove ${course.name}`}
                                  className="mr-1.5 rounded p-1 text-slate-500 hover:text-rose-300"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowCreateForm(true)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-goldx-400/40 bg-goldx-400/[0.06] px-3 py-2 text-xs font-semibold text-goldx-300 hover:border-goldx-400/70 hover:bg-goldx-400/12 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Custom Course
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
