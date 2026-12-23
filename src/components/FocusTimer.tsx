import React, { useEffect, useState } from 'react';
import { Coffee, Pause, Play, RotateCcw, Timer, X, Zap } from 'lucide-react';

type TimerPreset = 'focus' | 'sprint' | 'break';

const PRESET_CONFIG: Record<TimerPreset, { label: string; shortLabel: string; seconds: number; countsAsSession: boolean }> = {
  focus: { label: '25 min Focus', shortLabel: 'Focus', seconds: 25 * 60, countsAsSession: true },
  sprint: { label: '15 min Sprint', shortLabel: 'Sprint', seconds: 15 * 60, countsAsSession: true },
  break: { label: '5 min Break', shortLabel: 'Break', seconds: 5 * 60, countsAsSession: false },
};

const STORAGE_KEY = 'bodhiqo_focus_sessions_v1';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadSessionsToday(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    return parsed.date === getTodayKey() && typeof parsed.count === 'number' ? parsed.count : 0;
  } catch {
    return 0;
  }
}

function saveSessionsToday(count: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: getTodayKey(), count }));
  } catch {
    // Ignore storage errors
  }
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const FocusTimer: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<TimerPreset>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(PRESET_CONFIG.focus.seconds);
  const [running, setRunning] = useState(false);
  const [sessionsToday, setSessionsToday] = useState<number>(loadSessionsToday);
  const [completedBanner, setCompletedBanner] = useState<string | null>(null);

  const totalForPreset = PRESET_CONFIG[preset].seconds;
  const progressPct = Math.round(((totalForPreset - secondsLeft) / totalForPreset) * 100);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setRunning(false);
          if (PRESET_CONFIG[preset].countsAsSession) {
            setSessionsToday((count) => {
              const next = count + 1;
              saveSessionsToday(next);
              return next;
            });
            setCompletedBanner('Session done. Take a short 5 min break.');
          } else {
            setCompletedBanner('Break finished. Ready for your next session?');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [running, preset]);

  const switchPreset = (next: TimerPreset) => {
    setRunning(false);
    setPreset(next);
    setSecondsLeft(PRESET_CONFIG[next].seconds);
    setCompletedBanner(null);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(PRESET_CONFIG[preset].seconds);
    setCompletedBanner(null);
  };

  const handleToggleRun = () => {
    setCompletedBanner(null);
    if (secondsLeft === 0) {
      setSecondsLeft(PRESET_CONFIG[preset].seconds);
    }
    setRunning((r) => !r);
  };

  return (
    <div className="relative no-print">
      {/* Compact Header Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Pomodoro Focus Timer"
        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
          running
            ? 'border-cyanx-500/45 bg-cyanx-500/12 text-cyanx-200'
            : 'border-white/[0.08] bg-obsidian-900 text-slate-300 hover:border-cyanx-500/35 hover:text-white'
        }`}
      >
        <Timer className={`h-3.5 w-3.5 shrink-0 ${running ? 'text-cyanx-300' : 'text-goldx-400'}`} />
        <span className="font-mono tabular-nums">{formatClock(secondsLeft)}</span>
        {sessionsToday > 0 && (
          <span className="hidden lg:inline rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            {sessionsToday}
          </span>
        )}
      </button>

      {/* Non-intrusive Popover Panel */}
      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label="Focus Timer"
            className="absolute right-0 mt-2 z-40 w-[290px] rounded-2xl border border-white/[0.1] bg-obsidian-900 p-4 shadow-panel space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-bold text-white">Focus Timer</h3>
                <p className="text-[11px] text-slate-400">
                  {sessionsToday} {sessionsToday === 1 ? 'session' : 'sessions'} today
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close focus timer"
                className="rounded-lg p-1 text-slate-500 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Preset Switcher */}
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/[0.07] bg-obsidian-950 p-1">
              {(
                [
                  { id: 'focus', label: '25m', icon: Timer },
                  { id: 'sprint', label: '15m', icon: Zap },
                  { id: 'break', label: '5m', icon: Coffee },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = preset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => switchPreset(id)}
                    className={`flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-cyanx-500/15 text-cyanx-200 border border-cyanx-500/35'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Countdown Clock */}
            <div className="text-center space-y-2">
              <div className="font-mono text-4xl font-bold tracking-tight text-white tabular-nums">
                {formatClock(secondsLeft)}
              </div>
              <p className="text-[11px] text-slate-400">{PRESET_CONFIG[preset].label}</p>
              <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    preset === 'break' ? 'bg-goldx-400' : 'bg-cyanx-500'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {completedBanner && (
              <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.08] px-3 py-2 text-[11px] text-emerald-200 text-center">
                {completedBanner}
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleRun}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyanx-500 px-3.5 py-2 text-xs font-semibold text-obsidian-950 hover:bg-cyanx-400 transition-colors"
              >
                {running ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {secondsLeft < totalForPreset && secondsLeft > 0 ? 'Resume' : 'Start'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset timer"
                aria-label="Reset timer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-obsidian-850 text-slate-300 hover:border-white/25 hover:text-white transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
