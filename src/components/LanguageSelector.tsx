import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Globe2, Plus, Search, X } from 'lucide-react';
import {
  findLanguageOption,
  getLanguageDisplayName,
  getLanguageShortLabel,
  GLOBAL_LANGUAGES,
  isRtlLanguage,
} from '../data/languages';

interface LanguageSelectorProps {
  value: string;
  keepEnglishKeywords: boolean;
  onChangeLanguage: (language: string) => void;
  onChangeKeepEnglishKeywords: (keep: boolean) => void;
  variant?: 'popover' | 'inline';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  value,
  keepEnglishKeywords,
  onChangeLanguage,
  onChangeKeepEnglishKeywords,
  variant = 'popover',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [customInput, setCustomInput] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOBAL_LANGUAGES;
    return GLOBAL_LANGUAGES.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q)
    );
  }, [query]);

  const indianList = filtered.filter((l) => l.region === 'Indian');
  const intlList = filtered.filter((l) => l.region === 'International');
  const activeOption = findLanguageOption(value);
  const isCustomActive = !activeOption && Boolean(value.trim());
  const isRtl = isRtlLanguage(value);

  const selectLanguage = (codeOrName: string) => {
    onChangeLanguage(codeOrName);
    setQuery('');
    if (variant === 'popover') setOpen(false);
  };

  const handleApplyCustom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    onChangeLanguage(trimmed);
    setCustomInput('');
    setQuery('');
    if (variant === 'popover') setOpen(false);
  };

  const selectorBody = (
    <div className="space-y-3">
      {/* Search input */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 23+ Indian & global languages..."
          className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 pl-9 pr-8 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyanx-500/60 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear language search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Scrollable language groups */}
      <div className="max-h-56 overflow-y-auto space-y-3 pr-1">
        {indianList.length > 0 && (
          <div className="space-y-1.5">
            <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Indian Languages
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {indianList.map((lang) => {
                const selected =
                  value.toLowerCase() === lang.code.toLowerCase() ||
                  value.toLowerCase() === lang.label.toLowerCase();
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => selectLanguage(lang.code)}
                    className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                      selected
                        ? 'border-cyanx-500/45 bg-cyanx-500/12 text-white'
                        : 'border-white/[0.06] bg-obsidian-950/60 text-slate-300 hover:border-white/20 hover:text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate flex items-center gap-1">
                        <span>{lang.label}</span>
                        {lang.rtl && (
                          <span className="rounded bg-goldx-400/15 px-1 py-0 text-[9px] font-semibold text-goldx-300">
                            RTL
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{lang.nativeName}</div>
                    </div>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0 text-cyanx-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {intlList.length > 0 && (
          <div className="space-y-1.5">
            <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              International Languages
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {intlList.map((lang) => {
                const selected =
                  value.toLowerCase() === lang.code.toLowerCase() ||
                  value.toLowerCase() === lang.label.toLowerCase();
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => selectLanguage(lang.code)}
                    className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                      selected
                        ? 'border-cyanx-500/45 bg-cyanx-500/12 text-white'
                        : 'border-white/[0.06] bg-obsidian-950/60 text-slate-300 hover:border-white/20 hover:text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate flex items-center gap-1">
                        <span>{lang.label}</span>
                        {lang.rtl && (
                          <span className="rounded bg-goldx-400/15 px-1 py-0 text-[9px] font-semibold text-goldx-300">
                            RTL
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{lang.nativeName}</div>
                    </div>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0 text-cyanx-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {indianList.length === 0 && intlList.length === 0 && (
          <p className="px-2 py-3 text-center text-xs text-slate-500">
            No preset match — add “{query}” below as a custom language.
          </p>
        )}
      </div>

      {/* Custom language input */}
      <div className="flex items-center gap-2 pt-2 border-t border-white/[0.06]">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleApplyCustom();
            }
          }}
          placeholder="Other language (e.g. Nepali, Swahili)..."
          className="flex-1 rounded-lg border border-white/[0.08] bg-obsidian-950 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-cyanx-500/50 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleApplyCustom}
          disabled={!customInput.trim()}
          className="inline-flex items-center gap-1 rounded-lg border border-cyanx-500/30 bg-cyanx-500/10 px-2.5 py-1.5 text-xs font-medium text-cyanx-300 hover:bg-cyanx-500/20 disabled:opacity-40 transition-colors"
        >
          <Plus className="h-3 w-3" />
          Use
        </button>
      </div>

      {isCustomActive && (
        <div className="flex items-center justify-between rounded-lg border border-goldx-400/25 bg-goldx-400/[0.06] px-2.5 py-1.5 text-[11px] text-goldx-300">
          <span>Active custom language: {value}</span>
          {isRtl && <span className="font-mono text-[10px]">RTL</span>}
        </div>
      )}

      {/* Keep Exam Keywords in English toggle (ON by default) */}
      <label className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-obsidian-950/70 px-3 py-2.5 cursor-pointer">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-200">Keep Exam Keywords in English</p>
          <p className="text-[10px] text-slate-500">
            Preserves formulas, terms & technical nouns for exam scoring.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={keepEnglishKeywords}
          onClick={(e) => {
            e.preventDefault();
            onChangeKeepEnglishKeywords(!keepEnglishKeywords);
          }}
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
            keepEnglishKeywords
              ? 'border-cyanx-500/50 bg-cyanx-500/30'
              : 'border-white/15 bg-obsidian-800'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
              keepEnglishKeywords ? 'translate-x-4 bg-cyanx-300' : 'translate-x-0.5 bg-slate-400'
            }`}
          />
        </button>
      </label>
    </div>
  );

  if (variant === 'inline') {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-obsidian-900/70 p-3 space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400">
            Selected:{' '}
            <strong className="text-white">{getLanguageDisplayName(value)}</strong>
          </span>
          {isRtl && (
            <span className="rounded bg-goldx-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-goldx-300">
              RTL layout active
            </span>
          )}
        </div>
        {selectorBody}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={`Language: ${getLanguageDisplayName(value)}`}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-obsidian-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyanx-500/40 transition-colors"
      >
        <Globe2 className="h-3.5 w-3.5 text-cyanx-400 shrink-0" />
        <span className="max-w-[78px] truncate">{getLanguageShortLabel(value)}</span>
        {isRtl && (
          <span className="hidden sm:inline rounded bg-goldx-400/15 px-1 text-[9px] font-semibold text-goldx-300">
            RTL
          </span>
        )}
        <ChevronDown className="h-3 w-3 text-slate-500 shrink-0" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label="Global language selector"
            className="absolute right-0 mt-2 z-40 w-[300px] sm:w-[340px] rounded-2xl border border-white/[0.1] bg-obsidian-900 p-3.5 shadow-panel"
          >
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/[0.06]">
              <div className="flex items-center gap-1.5">
                <Globe2 className="h-4 w-4 text-cyanx-400" />
                <span className="font-display text-xs font-bold text-white">
                  Global Study Language
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close language picker"
                className="rounded p-0.5 text-slate-500 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {selectorBody}
          </div>
        </>
      )}
    </div>
  );
};
