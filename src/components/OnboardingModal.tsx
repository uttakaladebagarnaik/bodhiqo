import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Globe2,
  GraduationCap,
  Plus,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  COURSE_CATEGORY_ORDER,
  getAllCourses,
  inferCourseLevel,
  parseSyllabusTopics,
} from '../data/courses';
import type { CourseLevel, CustomCourse, UserProfile, UserRole } from '../types';
import { BrandLogo } from './BrandLogo';
import { LanguageSelector } from './LanguageSelector';

interface OnboardingModalProps {
  initialProfile: UserProfile;
  customCourses: CustomCourse[];
  isFirstTime: boolean;
  onAddCustomCourse: (course: CustomCourse) => void;
  onSave: (profile: UserProfile) => void;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialProfile,
  customCourses,
  isFirstTime,
  onAddCustomCourse,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(initialProfile.name);
  const [role, setRole] = useState<UserRole>(initialProfile.role);
  const [course, setCourse] = useState(initialProfile.course);
  const [courseLevel, setCourseLevel] = useState<CourseLevel>(
    initialProfile.courseLevel ?? inferCourseLevel(initialProfile.course, customCourses)
  );
  const [language, setLanguage] = useState<string>(initialProfile.language);
  const [keepEnglishKeywords, setKeepEnglishKeywords] = useState<boolean>(
    initialProfile.keepEnglishKeywords ?? true
  );
  const [dailyStudyHours, setDailyStudyHours] = useState(initialProfile.dailyStudyHours);
  const [targetExamDate, setTargetExamDate] = useState(initialProfile.targetExamDate);
  const [isUnder18, setIsUnder18] = useState(Boolean(initialProfile.isUnder18));
  const [guardianEmail, setGuardianEmail] = useState(initialProfile.guardianEmail ?? '');

  // Inline custom course creator
  const [addingCustom, setAddingCustom] = useState(false);
  const [customCourseName, setCustomCourseName] = useState('');
  const [customTopicsText, setCustomTopicsText] = useState('');
  const [customLevel, setCustomLevel] = useState<CourseLevel>('custom');

  const allCourses = getAllCourses(customCourses);

  const handleSelectCourse = (selectedName: string) => {
    setCourse(selectedName);
    setCourseLevel(inferCourseLevel(selectedName, customCourses));
  };

  const handleCreateCustomCourse = () => {
    const trimmed = customCourseName.trim();
    if (!trimmed) return;
    const topics = parseSyllabusTopics(customTopicsText);
    const level = customLevel === 'custom' ? inferCourseLevel(trimmed) : customLevel;

    const newCourse: CustomCourse = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      shortLabel: trimmed.slice(0, 18),
      category: 'Custom',
      level,
      description: 'Custom learner-created study workspace.',
      syllabusTopics: topics.length > 0 ? topics : ['Core Fundamentals', 'Practice Problems'],
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    onAddCustomCourse(newCourse);
    setCourse(newCourse.name);
    setCourseLevel(newCourse.level);
    setCustomCourseName('');
    setCustomTopicsText('');
    setCustomLevel('custom');
    setAddingCustom(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim() || (role === 'teacher' ? 'Ms. Priya Menon' : 'Aarav Sharma'),
      role,
      course,
      courseLevel,
      language,
      keepEnglishKeywords,
      dailyStudyHours,
      targetExamDate,
      onboardingComplete: true,
      isUnder18,
      guardianEmail: isUnder18 ? guardianEmail.trim() : '',
      guardianConsentVerified: initialProfile.guardianConsentVerified,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-white/[0.1] bg-obsidian-900 shadow-panel overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyanx-500/60 to-transparent" />

        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-white/[0.06] shrink-0">
          <div className="space-y-1.5">
            <BrandLogo size="sm" />
            <div>
              <h2 id="onboarding-title" className="font-display text-xl font-bold text-white">
                {isFirstTime ? 'Set up your study workspace' : 'Profile & study goals'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Choose any board, exam, or skill track and your preferred study language.
              </p>
            </div>
          </div>
          {!isFirstTime && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close setup modal"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Role selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(['student', 'teacher'] as UserRole[]).map((option) => {
                const active = role === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRole(option)}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? 'border-cyanx-500/45 bg-cyanx-500/10 text-white'
                        : 'border-white/[0.08] bg-obsidian-850 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-cyanx-500/20 text-cyanx-300' : 'bg-white/[0.05] text-slate-400'
                      }`}
                    >
                      {option === 'student' ? (
                        <User className="h-4 w-4" />
                      ) : (
                        <GraduationCap className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-semibold capitalize">{option}</div>
                      <div className="text-[11px] text-slate-400">
                        {option === 'student' ? 'Learn & track mastery' : 'Classes & progress'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Display name + Universal Course Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="text-xs font-medium text-slate-300">
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'teacher' ? 'Ms. Priya Menon' : 'Aarav Sharma'}
                className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyanx-500/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="profile-course" className="text-xs font-medium text-slate-300">
                  Course / Exam Track
                </label>
                <button
                  type="button"
                  onClick={() => setAddingCustom((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-goldx-300 hover:text-goldx-400 transition-colors"
                >
                  <Plus className="h-3 w-3" />
                  Add Custom Course
                </button>
              </div>
              <select
                id="profile-course"
                value={course}
                onChange={(e) => handleSelectCourse(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3 py-2.5 text-sm text-white focus:border-cyanx-500/60 focus:outline-none"
              >
                {COURSE_CATEGORY_ORDER.map((category) => {
                  const items = allCourses.filter((c) => c.category === category);
                  if (items.length === 0) return null;
                  return (
                    <optgroup key={category} label={category} className="bg-obsidian-900 text-slate-300">
                      {items.map((opt) => (
                        <option key={opt.id} value={opt.name} className="bg-obsidian-900 text-white">
                          {opt.name}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Inline Custom Course Creator */}
          {addingCustom && (
            <div className="rounded-xl border border-dashed border-goldx-400/40 bg-goldx-400/[0.04] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-goldx-300">
                  Create Custom Course Workspace
                </span>
                <button
                  type="button"
                  onClick={() => setAddingCustom(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={customCourseName}
                  onChange={(e) => setCustomCourseName(e.target.value)}
                  placeholder="Course / exam name (e.g. GATE CS, IELTS)"
                  className="w-full rounded-lg border border-white/[0.1] bg-obsidian-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-goldx-400/60 focus:outline-none"
                />
                <select
                  value={customLevel}
                  onChange={(e) => setCustomLevel(e.target.value as CourseLevel)}
                  className="w-full rounded-lg border border-white/[0.1] bg-obsidian-950 px-2.5 py-2 text-xs text-white focus:border-goldx-400/60 focus:outline-none"
                >
                  <option value="custom">Auto-detect depth</option>
                  <option value="foundation">Class 6–8 (Storytelling & basics)</option>
                  <option value="boards">Class 9–12 (Board focus)</option>
                  <option value="competitive">JEE/NEET/UPSC (Analytical)</option>
                  <option value="tech">Coding/B.Tech (Dry-run code)</option>
                </select>
              </div>

              <textarea
                rows={2}
                value={customTopicsText}
                onChange={(e) => setCustomTopicsText(e.target.value)}
                placeholder="Paste syllabus topics (one per line or comma-separated)..."
                className="w-full rounded-lg border border-white/[0.1] bg-obsidian-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-goldx-400/60 focus:outline-none resize-none"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCreateCustomCourse}
                  disabled={!customCourseName.trim()}
                  className="rounded-lg bg-goldx-400 px-3.5 py-1.5 text-xs font-semibold text-obsidian-950 hover:bg-goldx-300 disabled:opacity-40 transition-colors"
                >
                  Save & Select Course
                </button>
              </div>
            </div>
          )}

          {/* Global Multi-Language Selector */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Globe2 className="h-3.5 w-3.5 text-cyanx-400" />
              Global Study Language
            </label>
            <LanguageSelector
              variant="inline"
              value={language}
              keepEnglishKeywords={keepEnglishKeywords}
              onChangeLanguage={setLanguage}
              onChangeKeepEnglishKeywords={setKeepEnglishKeywords}
            />
          </div>

          {/* Daily Study Hours & Target Exam Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-cyanx-400" />
                  Daily Study Hours
                </label>
                <span className="font-mono text-xs font-semibold text-cyanx-300">
                  {dailyStudyHours} hrs/day
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                step={0.5}
                value={dailyStudyHours}
                onChange={(e) => setDailyStudyHours(Number(e.target.value))}
                className="w-full accent-cyanx-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>1h</span>
                <span>4h</span>
                <span>8h</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="exam-date"
                className="flex items-center gap-1.5 text-xs font-medium text-slate-300"
              >
                <Calendar className="h-3.5 w-3.5 text-cyanx-400" />
                Target Exam Date
              </label>
              <input
                id="exam-date"
                type="date"
                value={targetExamDate}
                onChange={(e) => setTargetExamDate(e.target.value)}
                required
                className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3.5 py-2.5 text-sm text-white focus:border-cyanx-500/60 focus:outline-none [color-scheme:dark]"
              />
            </div>
          </div>

          {/* Under-18 Guardian Consent */}
          {role === 'student' && (
            <div className="rounded-xl border border-white/[0.08] bg-obsidian-950/75 p-3.5 space-y-2.5">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUnder18}
                  onChange={(e) => setIsUnder18(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-white/20 bg-obsidian-900 accent-cyanx-500"
                />
                <span className="text-xs font-medium text-slate-200">
                  Student is under 18 (add guardian consent email)
                </span>
              </label>

              {isUnder18 && (
                <div className="space-y-2 pt-1.5 border-t border-white/[0.06]">
                  <input
                    type="email"
                    required={isUnder18}
                    value={guardianEmail}
                    onChange={(e) => setGuardianEmail(e.target.value)}
                    placeholder="parent.guardian@example.com"
                    className="w-full rounded-xl border border-white/[0.1] bg-obsidian-900 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyanx-500/60 focus:outline-none"
                  />
                  <p className="flex items-start gap-1.5 text-[11px] text-cyanx-300/90">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-cyanx-400 mt-0.5" />
                    <span>
                      {initialProfile.guardianConsentVerified
                        ? 'Guardian consent verified.'
                        : 'Under-18 accounts require guardian verification before full activation.'}
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            {isFirstTime ? (
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
              >
                Skip for now
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <Sparkles className="h-3 w-3 text-cyanx-400" />
                Saved locally in browser
              </span>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-cyanx-500 px-5 py-2.5 text-sm font-semibold text-obsidian-950 hover:bg-cyanx-400 transition-colors shadow-cyanGlow"
            >
              <span>{isFirstTime ? 'Enter Workspace' : 'Save Preferences'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
