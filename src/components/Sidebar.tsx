import React from 'react';
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Home,
  LogIn,
  LogOut,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import type { AppTab, CourseLevel, CustomCourse, UserRole } from '../types';
import { BrandLogo } from './BrandLogo';
import { CourseSwitcher } from './CourseSwitcher';

interface SidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  previewRole: UserRole;
  onOpenOnboarding: () => void;
  mistakeCount: number;
  isAuthenticated: boolean;
  userEmail?: string | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  selectedCourse: string;
  customCourses: CustomCourse[];
  onSelectCourse: (courseName: string, level: CourseLevel) => void;
  onAddCustomCourse: (course: CustomCourse) => void;
  onDeleteCustomCourse: (id: string) => void;
}

interface NavItem {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  previewRole,
  onOpenOnboarding,
  mistakeCount,
  isAuthenticated,
  userEmail,
  onOpenAuth,
  onSignOut,
  selectedCourse,
  customCourses,
  onSelectCourse,
  onAddCustomCourse,
  onDeleteCustomCourse,
}) => {
  const studentItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'books', label: 'Summary Books', icon: BookOpen },
    { id: 'ai', label: 'Bodhiqo AI', icon: Sparkles, badge: 'AI' },
    {
      id: 'practice',
      label: 'Practice & Vault',
      icon: Target,
      badge: mistakeCount > 0 ? String(mistakeCount) : undefined,
    },
    { id: 'planner', label: 'Exam Planner', icon: CalendarDays },
  ];

  const teacherItems: NavItem[] = [
    { id: 'teacher', label: 'Teacher Workspace', icon: GraduationCap, badge: 'Live' },
    { id: 'books', label: 'Curriculum Books', icon: BookOpen },
    { id: 'planner', label: 'Exam Schedule', icon: CalendarDays },
  ];

  const navItems = previewRole === 'teacher' ? teacherItems : studentItems;

  return (
    <aside
      aria-label="Primary sidebar navigation"
      className={`no-print hidden md:flex fixed inset-y-0 left-0 z-30 flex-col border-r border-white/[0.07] bg-obsidian-900/95 backdrop-blur-xl transition-[width] duration-200 ease-out ${
        collapsed ? 'w-[76px]' : 'w-[248px]'
      }`}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-white/[0.06]">
        <BrandLogo compact={collapsed} />
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-obsidian-800 text-slate-400 hover:border-cyan-400/40 hover:text-cyan-300 transition-colors ${
            collapsed ? 'mx-auto hidden' : ''
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {collapsed && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="flex h-7 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-obsidian-800 text-slate-400 hover:border-cyan-400/40 hover:text-cyan-300 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Compact Universal Course Switcher */}
      <div className="px-3 pt-3">
        <CourseSwitcher
          selectedCourse={selectedCourse}
          customCourses={customCourses}
          collapsed={collapsed}
          onSelectCourse={onSelectCourse}
          onAddCustomCourse={onAddCustomCourse}
          onDeleteCustomCourse={onDeleteCustomCourse}
        />
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto">
        {!collapsed && (
          <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {previewRole === 'teacher' ? 'Educator View' : 'Core Study Loop'}
          </p>
        )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                collapsed ? 'justify-center px-0' : ''
              } ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/15 to-blue-500/10 text-cyan-200 border border-cyan-400/30 shadow-cyanSubtle'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100 border border-transparent'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full bg-cyan-400" />
              )}
              <Icon
                className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                  isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />
              {!collapsed && (
                <>
                  <span className="truncate flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        item.id === 'ai'
                          ? 'bg-cyan-400/15 text-cyan-300 border border-cyan-400/25'
                          : item.id === 'teacher'
                          ? 'bg-blue-500/15 text-blue-300 border border-blue-400/25'
                          : 'bg-amber-400/15 text-amber-300 border border-amber-400/25'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}

        {previewRole === 'student' && (
          <div className={`pt-4 ${collapsed ? '' : 'px-0.5'}`}>
            {!collapsed && (
              <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Quick Preview
              </p>
            )}
            <button
              type="button"
              onClick={() => onSelectTab('teacher')}
              title={collapsed ? 'Teacher Workspace' : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                collapsed ? 'justify-center px-0' : ''
              } ${
                activeTab === 'teacher'
                  ? 'bg-blue-500/15 text-blue-200 border border-blue-400/30'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent'
              }`}
            >
              <GraduationCap className="h-[18px] w-[18px] shrink-0 text-blue-400" />
              {!collapsed && <span className="truncate">Teacher Mode</span>}
            </button>
          </div>
        )}
      </nav>

      <div className="border-t border-white/[0.06] p-3 space-y-2">
        {!collapsed && (
          <div className="flex items-center justify-between px-2 py-1 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]' : 'bg-slate-500'
                }`}
              />
              <span className={isSupabaseConfigured ? 'text-emerald-300 font-medium' : 'text-slate-400'}>
                {isSupabaseConfigured ? 'Live' : 'Demo Mode'}
              </span>
            </span>
            {userEmail && (
              <span className="truncate max-w-[115px] text-[10px] text-slate-500" title={userEmail}>
                {userEmail}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onOpenOnboarding}
          title={collapsed ? 'Study Profile Setup' : undefined}
          className={`flex w-full items-center gap-2.5 rounded-xl border border-white/[0.07] bg-obsidian-800/70 px-3 py-2.5 text-xs font-medium text-slate-300 hover:border-cyan-400/35 hover:text-cyan-200 transition-colors ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-cyan-400" />
          {!collapsed && <span className="truncate">Setup & Study Goals</span>}
        </button>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={onSignOut}
            title={collapsed ? 'Sign out' : undefined}
            className={`flex w-full items-center gap-2.5 rounded-xl border border-white/[0.07] bg-obsidian-950/60 px-3 py-2 text-xs font-medium text-slate-400 hover:border-rose-400/35 hover:text-rose-200 transition-colors ${
              collapsed ? 'justify-center px-0' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">Sign Out</span>}
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            title={collapsed ? 'Sign in' : undefined}
            className={`flex w-full items-center gap-2.5 rounded-xl border border-cyan-400/25 bg-cyan-500/[0.08] px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/15 transition-colors ${
              collapsed ? 'justify-center px-0' : ''
            }`}
          >
            <LogIn className="h-4 w-4 shrink-0 text-cyan-300" />
            {!collapsed && <span className="truncate">Sign In (OTP)</span>}
          </button>
        )}
      </div>
    </aside>
  );
};
