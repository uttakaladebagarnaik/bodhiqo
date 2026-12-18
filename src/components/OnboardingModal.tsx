import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  GraduationCap,
  Languages,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { COURSE_OPTIONS } from '../data/mockData';
import type { PreferredLanguage, UserProfile, UserRole } from '../types';
import { BrandLogo } from './BrandLogo';

interface OnboardingModalProps {
  initialProfile: UserProfile;
  isFirstTime: boolean;
  onSave: (profile: UserProfile) => void;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialProfile,
  isFirstTime,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(initialProfile.name);
  const [role, setRole] = useState<UserRole>(initialProfile.role);
  const [course, setCourse] = useState(initialProfile.course);
  const [language, setLanguage] = useState<PreferredLanguage>(initialProfile.language);
  const [dailyStudyHours, setDailyStudyHours] = useState(initialProfile.dailyStudyHours);
  const [targetExamDate, setTargetExamDate] = useState(initialProfile.targetExamDate);
  const [isUnder18, setIsUnder18] = useState(Boolean(initialProfile.isUnder18));
  const [guardianEmail, setGuardianEmail] = useState(initialProfile.guardianEmail ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim() || (role === 'teacher' ? 'Ms. Priya Menon' : 'Aarav Sharma'),
      role,
      course,
      language,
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
      <div className="relative w-full max-w-xl rounded-2xl border border-cyan-400/20 bg-obsidian-900 shadow-panel overflow-hidden my-auto">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />

        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-white/[0.06]">
          <div className="space-y-2">
            <BrandLogo size="sm" />
            <div>
              <h2 id="onboarding-title" className="font-display text-xl font-bold text-white">
                {isFirstTime ? 'Set up your study workspace' : 'Profile & study goals'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Personalise your syllabus, explanation language, and exam countdown.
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Role selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Choose Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(['student', 'teacher'] as UserRole[]).map((option) => {
                const active = role === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRole(option)}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-cyan-400/50 bg-cyan-500/10 text-white shadow-cyanSubtle'
                        : 'border-white/[0.08] bg-obsidian-850 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-cyan-400/20 text-cyan-300' : 'bg-white/[0.05] text-slate-400'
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

          {/* Display name + Course */}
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
                className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-1 focus:ring-cyan-400/40"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-course" className="text-xs font-medium text-slate-300">
                Class / Course
              </label>
              <select
                id="profile-course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3 py-2.5 text-sm text-white focus:border-cyan-400/60 focus:outline-none focus:ring-1 focus:ring-cyan-400/40"
              >
                {COURSE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-obsidian-900">
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Preferred Language Toggle */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Languages className="h-3.5 w-3.5 text-cyan-400" />
              Preferred Explanation Language
            </label>
            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-white/[0.08] bg-obsidian-950 p-1">
              {([
                { id: 'english', label: 'English', hint: 'Standard textbook style' },
                { id: 'hinglish', label: 'Hinglish', hint: 'Hindi-English mix' },
              ] as const).map((item) => {
                const active = language === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLanguage(item.id)}
                    className={`rounded-lg px-3 py-2 text-left transition-all ${
                      active
                        ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/35'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    <div className="text-xs font-semibold">{item.label}</div>
                    <div className="text-[10px] text-slate-400">{item.hint}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Study Hours & Target Exam Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  Daily Study Hours
                </label>
                <span className="font-mono text-xs font-semibold text-cyan-300">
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
                className="w-full accent-cyan-400 cursor-pointer"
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
                <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                Target Exam Date
              </label>
              <input
                id="exam-date"
                type="date"
                value={targetExamDate}
                onChange={(e) => setTargetExamDate(e.target.value)}
                required
                className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/60 focus:outline-none focus:ring-1 focus:ring-cyan-400/40 [color-scheme:dark]"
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
                  className="mt-0.5 h-4 w-4 rounded border-white/20 bg-obsidian-900 accent-cyan-400"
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
                    className="w-full rounded-xl border border-white/[0.1] bg-obsidian-900 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                  />
                  <p className="flex items-start gap-1.5 text-[11px] text-cyan-200/90">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-cyan-400 mt-0.5" />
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
                <Sparkles className="h-3 w-3 text-cyan-400" />
                Saved locally in browser
              </span>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-sm font-semibold text-obsidian-950 hover:brightness-110 transition-all shadow-cyanGlow"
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
