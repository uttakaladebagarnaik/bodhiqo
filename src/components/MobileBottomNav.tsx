import React from 'react';
import { BookOpen, CalendarDays, Home, Sparkles, Target } from 'lucide-react';
import type { AppTab } from '../types';

interface MobileBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  mistakeCount: number;
}

const MOBILE_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'books', label: 'Books', icon: BookOpen },
  { id: 'ai', label: 'Ask AI', icon: Sparkles },
  { id: 'practice', label: 'Practice', icon: Target },
  { id: 'planner', label: 'Planner', icon: CalendarDays },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  mistakeCount,
}) => {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/[0.08] bg-obsidian-950/95 backdrop-blur-xl safe-bottom"
    >
      <div className="grid grid-cols-5 px-1.5 pt-1.5">
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isAI = item.id === 'ai';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 transition-colors ${
                isActive ? 'text-cyan-300' : 'text-slate-400 active:text-slate-200'
              }`}
            >
              <span
                className={`relative flex h-7 w-10 items-center justify-center rounded-full transition-all ${
                  isActive
                    ? isAI
                      ? 'bg-gradient-to-r from-cyan-500/25 to-blue-500/25 border border-cyan-400/40 shadow-cyanGlow'
                      : 'bg-cyan-400/15'
                    : ''
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {item.id === 'practice' && mistakeCount > 0 && (
                  <span className="absolute -top-0.5 right-1 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-obsidian-950" />
                )}
              </span>
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
