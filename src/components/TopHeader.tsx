import React, { useState } from 'react';
import {
  GraduationCap,
  LogIn,
  LogOut,
  NotebookPen,
  PanelLeft,
  Settings2,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import type { AppTab, CourseLevel, CustomCourse, UserProfile, UserRole } from '../types';
import { BrandLogo } from './BrandLogo';
import { CourseSwitcher } from './CourseSwitcher';
import { FocusTimer } from './FocusTimer';
import { LanguageSelector } from './LanguageSelector';

interface TopHeaderProps {
  profile: UserProfile;
  activeTab: AppTab;
  previewRole: UserRole;
  onTogglePreviewRole: () => void;
  onChangeLanguage: (lang: string) => void;
  onChangeKeepEnglishKeywords: (keep: boolean) => void;
  onOpenOnboarding: () => void;
  showNotesPanel: boolean;
  onToggleNotesPanel: () => void;
  onToggleTabletSidebar: () => void;
  isAuthenticated: boolean;
  userEmail?: string | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  customCourses: CustomCourse[];
  onSelectCourse: (courseName: string, level: CourseLevel) => void;
  onAddCustomCourse: (course: CustomCourse) => void;
  onDeleteCustomCourse: (id: string) => void;
}

const TAB_TITLES: Record<AppTab, string> = {
  home: 'Student Dashboard',
  books: 'Summary Books',
  ai: 'Bodhiqo AI Tutor',
  practice: 'Practice & Mistake Vault',
  planner: 'Exam Planner',
  teacher: 'Teacher Workspace',
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  profile,
  activeTab,
  previewRole,
  onTogglePreviewRole,
  onChangeLanguage,
  onChangeKeepEnglishKeywords,
  onOpenOnboarding,
  showNotesPanel,
  onToggleNotesPanel,
  onToggleTabletSidebar,
  isAuthenticated,
  userEmail,
  onOpenAuth,
  onSignOut,
  customCourses,
  onSelectCourse,
  onAddCustomCourse,
  onDeleteCustomCourse,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] obsidian-surface px-4 md:px-6">
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile logo */}
        <div className="md:hidden shrink-0">
          <BrandLogo compact size="sm" />
        </div>

        {/* Tablet quick sidebar toggle */}
        <button
          type="button"
          onClick={onToggleTabletSidebar}
          aria-label="Toggle sidebar"
          className="hidden md:flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-obsidian-800 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300 transition-colors"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-sm sm:text-base font-bold text-white truncate">
              {TAB_TITLES[activeTab]}
            </h1>
            <span
              className={`hidden sm:inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium border ${
                previewRole === 'teacher'
                  ? 'border-blue-400/30 bg-blue-500/15 text-blue-300'
                  : 'border-cyan-400/25 bg-cyan-500/10 text-cyan-300'
              }`}
            >
              {previewRole === 'teacher' ? 'Teacher Preview' : 'Student'}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium border ${
                isSupabaseConfigured
                  ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300'
                  : 'border-white/[0.08] bg-obsidian-850 text-slate-400'
              }`}
              title={
                isSupabaseConfigured
                  ? 'Connected to Supabase backend'
                  : 'Running locally on mock data'
              }
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
              />
              {isSupabaseConfigured ? 'Live' : 'Demo Mode'}
            </span>
          </div>
          <p className="hidden sm:block text-xs text-slate-400 truncate max-w-[340px]">
            {profile.course}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Mobile Course Switcher */}
        <div className="md:hidden">
          <CourseSwitcher
            selectedCourse={profile.course}
            customCourses={customCourses}
            collapsed
            onSelectCourse={onSelectCourse}
            onAddCustomCourse={onAddCustomCourse}
            onDeleteCustomCourse={onDeleteCustomCourse}
          />
        </div>

        {/* Compact Pomodoro Focus Timer */}
        <FocusTimer />

        {/* Global Searchable Language Selector */}
        <LanguageSelector
          variant="popover"
          value={profile.language}
          keepEnglishKeywords={profile.keepEnglishKeywords ?? true}
          onChangeLanguage={onChangeLanguage}
          onChangeKeepEnglishKeywords={onChangeKeepEnglishKeywords}
        />

        {/* Tablet/Desktop Split Notes Toggle (active especially for lessons/books) */}
        <button
          type="button"
          onClick={onToggleNotesPanel}
          title="Toggle split study notes panel"
          aria-label="Toggle split study notes panel"
          className={`hidden md:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            showNotesPanel
              ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
              : 'border-white/[0.08] bg-obsidian-850 text-slate-300 hover:border-cyan-400/30 hover:text-white'
          }`}
        >
          <NotebookPen className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Notes Panel</span>
        </button>

        {/* Teacher Preview Toggle */}
        <button
          type="button"
          onClick={onTogglePreviewRole}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-all ${
            previewRole === 'teacher'
              ? 'border-blue-400/45 bg-blue-500/20 text-blue-200 shadow-sm'
              : 'border-white/[0.08] bg-obsidian-850 text-slate-300 hover:border-blue-400/35 hover:text-blue-200'
          }`}
        >
          {previewRole === 'teacher' ? (
            <>
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Student View</span>
            </>
          ) : (
            <>
              <GraduationCap className="h-3.5 w-3.5 text-blue-400" />
              <span className="hidden sm:inline">Teacher View</span>
            </>
          )}
        </button>

        {/* Profile Menu with Sign In / Sign Out */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            title="Account menu"
            aria-label="Account menu"
            aria-expanded={menuOpen}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-400/25 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 text-xs font-bold text-cyan-200 hover:border-cyan-400/60 transition-colors"
          >
            {initials || <Settings2 className="h-4 w-4" />}
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setMenuOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 mt-2 z-40 w-56 rounded-2xl border border-white/[0.1] bg-obsidian-900 p-2 shadow-panel space-y-1">
                <div className="px-3 py-2 border-b border-white/[0.06]">
                  <p className="text-xs font-semibold text-white truncate">{profile.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {userEmail ?? (isSupabaseConfigured ? 'Not signed in' : 'Local Demo Session')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenOnboarding();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] transition-colors"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
                  Profile & Study Goals
                </button>

                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAuth();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/10 transition-colors"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Sign In (Email OTP)
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
