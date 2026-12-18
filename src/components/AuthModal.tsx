import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BrandLogo } from './BrandLogo';

interface AuthModalProps {
  initialIsUnder18?: boolean;
  initialGuardianEmail?: string;
  onConsentCaptured: (consent: { isUnder18: boolean; guardianEmail: string }) => void;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialIsUnder18 = false,
  initialGuardianEmail = '',
  onConsentCaptured,
  onClose,
}) => {
  const [email, setEmail] = useState('');
  const [isUnder18, setIsUnder18] = useState(initialIsUnder18);
  const [guardianEmail, setGuardianEmail] = useState(initialGuardianEmail);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedEmail = email.trim();
    const trimmedGuardian = guardianEmail.trim();

    if (!trimmedEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (isUnder18) {
      if (!trimmedGuardian || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedGuardian)) {
        setErrorMessage('Please enter a valid parent or guardian email address.');
        return;
      }
      if (trimmedGuardian.toLowerCase() === trimmedEmail.toLowerCase()) {
        setErrorMessage('Guardian email must be different from the student email.');
        return;
      }
    }

    // Store locally so once magic link completes we immediately persist consent fields to `profiles`
    onConsentCaptured({
      isUnder18,
      guardianEmail: isUnder18 ? trimmedGuardian : '',
    });

    if (!isSupabaseConfigured || !supabase) {
      setStatus('sent');
      return;
    }

    setStatus('sending');
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: trimmedEmail,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            is_under_18: isUnder18,
            guardian_email: isUnder18 ? trimmedGuardian : null,
          },
        },
      });

      if (error) {
        setStatus('error');
        setErrorMessage(error.message);
        return;
      }

      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to send magic link right now.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-cyan-400/20 bg-obsidian-900 shadow-panel overflow-hidden my-auto">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />

        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-white/[0.06]">
          <div className="space-y-2">
            <BrandLogo size="sm" />
            <div>
              <h2 id="auth-modal-title" className="font-display text-xl font-bold text-white">
                Sign in to Bodhiqo
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Passwordless Email Magic Link / OTP — fast and secure.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!isSupabaseConfigured && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/[0.08] p-3.5 text-xs text-amber-100">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
              <p className="leading-relaxed">
                Running in <strong>Demo Mode</strong>. Add{' '}
                <code className="font-mono text-amber-200">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono text-amber-200">VITE_SUPABASE_ANON_KEY</code> to enable
                live OTP emails.
              </p>
            </div>
          )}

          {status === 'sent' ? (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.08] p-5 text-center space-y-3">
              <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto" />
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-white">
                  {isSupabaseConfigured ? 'Check your inbox' : 'Demo flow simulated'}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isSupabaseConfigured
                    ? `We sent a sign-in link / OTP to ${email.trim()}.`
                    : `No real email was sent in Demo Mode. Consent settings were saved locally for ${email.trim()}.`}
                </p>
              </div>
              {isUnder18 && (
                <p className="rounded-lg border border-cyan-400/20 bg-obsidian-950/70 px-3 py-2 text-[11px] text-cyan-200">
                  Under-18 accounts require guardian verification ({guardianEmail.trim()}) before
                  full activation.
                </p>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-semibold text-obsidian-950 hover:brightness-110 transition-all"
              >
                Continue to Workspace
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="auth-email" className="text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/[0.1] bg-obsidian-950 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-1 focus:ring-cyan-400/40"
                  />
                </div>
              </div>

              {/* Under-18 Guardian Consent */}
              <div className="rounded-xl border border-white/[0.08] bg-obsidian-950/75 p-4 space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isUnder18}
                    onChange={(e) => setIsUnder18(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-white/20 bg-obsidian-900 accent-cyan-400"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-100 block">
                      I am under 18 years old
                    </span>
                    <span className="text-[11px] text-slate-400 leading-relaxed">
                      Enable parent/guardian consent details for safe student accounts.
                    </span>
                  </div>
                </label>

                {isUnder18 && (
                  <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="auth-guardian-email"
                        className="text-xs font-medium text-slate-300"
                      >
                        Parent / Guardian Email
                      </label>
                      <input
                        id="auth-guardian-email"
                        type="email"
                        required={isUnder18}
                        value={guardianEmail}
                        onChange={(e) => setGuardianEmail(e.target.value)}
                        placeholder="parent@example.com"
                        className="w-full rounded-xl border border-white/[0.1] bg-obsidian-900 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-start gap-2 rounded-lg border border-cyan-400/20 bg-cyan-500/[0.07] px-3 py-2 text-[11px] text-cyan-100">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-cyan-400 mt-0.5" />
                      <span>
                        Under-18 accounts require guardian email verification before full account
                        activation.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {errorMessage && (
                <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-sm font-semibold text-obsidian-950 hover:brightness-110 disabled:opacity-60 transition-all shadow-cyanGlow"
              >
                {status === 'sending' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Magic Link…
                  </>
                ) : (
                  'Send Magic Link / OTP'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
