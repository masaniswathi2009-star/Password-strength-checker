/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { Check, Copy, Eye, EyeOff, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { evaluatePassword, generateStrongPassword, type StrengthLevel } from './utils/passwordStrength';

const LEVEL_STYLES: Record<
  StrengthLevel,
  {
    text: string;
    bar: string;
  }
> = {
  empty: {
    text: 'text-slate-500',
    bar: 'bg-slate-200',
  },
  weak: {
    text: 'text-red-700',
    bar: 'bg-red-600',
  },
  medium: {
    text: 'text-amber-700',
    bar: 'bg-amber-500',
  },
  strong: {
    text: 'text-emerald-700',
    bar: 'bg-emerald-600',
  },
};

export default function App() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const evaluation = useMemo(() => evaluatePassword(password), [password]);
  const levelStyle = LEVEL_STYLES[evaluation.level];

  const handleClear = () => {
    setPassword('');
    setCopied(false);
  };

  const handleGenerate = () => {
    setPassword(generateStrongPassword(12));
    setShowPassword(true);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-lg">
        {/* Header */}
        <header className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-900 text-white mb-5">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-balance text-3xl sm:text-[2.125rem] font-bold tracking-tight text-slate-900 leading-tight">
            Password Strength Checker
          </h1>
          <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed max-w-md mx-auto">
            Type a password below to check its strength across five simple rules.
          </p>
        </header>

        {/* Main Card — single elevation with crisp hairline border */}
        <section
          aria-label="Password checker"
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          {/* Input field */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="password-input"
                className="text-sm font-medium text-slate-800"
              >
                Password
              </label>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {password.length} {password.length === 1 ? 'char' : 'chars'}
              </span>
            </div>

            <div className="relative flex items-center">
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (copied) setCopied(false);
                }}
                placeholder="Type or paste a password..."
                autoComplete="new-password"
                spellCheck={false}
                className={`w-full rounded-xl border border-slate-300 bg-white pl-4 pr-24 py-3.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 ${
                  showPassword ? 'font-mono tracking-normal' : 'tracking-widest'
                }`}
              />

              <div className="absolute right-2 flex items-center gap-0.5">
                {password.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear password"
                    title="Clear password"
                    className="flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/20"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/20"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Strength meter (3 discrete segments: Weak / Medium / Strong) */}
          <div className="mt-5" aria-live="polite">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-sm text-slate-600">
                Strength:{' '}
                <strong className={`font-semibold ${levelStyle.text}`}>
                  {evaluation.label}
                </strong>
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {evaluation.score} of {evaluation.total} rules met
              </span>
            </div>

            <div
              className="grid grid-cols-3 gap-2"
              role="meter"
              aria-label="Password strength"
              aria-valuemin={0}
              aria-valuemax={3}
              aria-valuenow={evaluation.segmentsFilled}
              aria-valuetext={evaluation.label}
            >
              {[1, 2, 3].map((segment) => {
                const isFilled = segment <= evaluation.segmentsFilled;
                return (
                  <div
                    key={segment}
                    className={`h-2 rounded-full transition-colors duration-200 ${
                      isFilled ? levelStyle.bar : 'bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>

            {/* Scale labels underneath */}
            <div className="grid grid-cols-3 gap-2 mt-1.5 text-xs text-slate-500">
              <span className={evaluation.level === 'weak' ? 'text-red-700 font-semibold' : ''}>
                Weak
              </span>
              <span
                className={`text-center ${
                  evaluation.level === 'medium' ? 'text-amber-700 font-semibold' : ''
                }`}
              >
                Medium
              </span>
              <span
                className={`text-right ${
                  evaluation.level === 'strong' ? 'text-emerald-700 font-semibold' : ''
                }`}
              >
                Strong
              </span>
            </div>
          </div>

          {/* Checklist */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900 mb-3.5">
              Requirements
            </h2>
            <ul className="space-y-3">
              {evaluation.rules.map((rule) => (
                <li
                  key={rule.id}
                  className="flex items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex items-center justify-center w-5 h-5 rounded-full shrink-0 transition-colors duration-150 ${
                        rule.met
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-300 bg-white text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                    <span
                      className={`transition-colors duration-150 ${
                        rule.met ? 'text-slate-900 font-medium' : 'text-slate-600'
                      }`}
                    >
                      {rule.label}
                    </span>
                    <span className="sr-only">{rule.met ? '(met)' : '(not met)'}</span>
                  </div>
                  <span
                    className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
                      rule.met ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {rule.example}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Helpful tip + actions */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {evaluation.tip}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-xl hover:bg-slate-800 active:scale-[0.99] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/30"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Generate strong password
              </button>

              {password.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 hover:text-slate-900 active:scale-[0.99] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/20"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Quiet privacy note */}
        <footer className="mt-6 text-center text-xs text-slate-500">
          Checked locally in your browser · Nothing is saved or sent anywhere
        </footer>
      </div>
    </main>
  );
}
