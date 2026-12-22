"use client";

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, AlertCircle, KeyRound } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const KEY_LENGTH = 4;

export default function AdminLoginPage() {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(Array(KEY_LENGTH).fill(''));
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const password = digits.join('');

  const submitKey = async (key: string) => {
    if (key.length < KEY_LENGTH) {
      setError('Please enter your 4-character team key.');
      setShakeTick((n) => n + 1);
      const firstEmpty = digits.findIndex((d) => !d);
      inputRefs.current[firstEmpty === -1 ? 0 : firstEmpty]?.focus();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: key }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      router.push('/team-portal/visual-editor');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid password');
      setShakeTick((n) => n + 1);
      setDigits(Array(KEY_LENGTH).fill(''));
      requestAnimationFrame(() => inputRefs.current[0]?.focus());
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitKey(password);
  };

  const applyChars = (startIndex: number, raw: string) => {
    const chars = raw.replace(/\s+/g, '').split('');
    if (chars.length === 0) return;

    const next = [...digits];
    let idx = startIndex;
    for (const ch of chars) {
      if (idx >= KEY_LENGTH) break;
      next[idx] = ch;
      idx += 1;
    }
    setDigits(next);
    setError(null);

    const focusIdx = Math.min(idx, KEY_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (!raw) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      setError(null);
      return;
    }

    const inputEvent = e.nativeEvent as InputEvent | undefined;
    const typedChar = inputEvent?.data;
    const isSingleKeyOverExisting =
      Boolean(digits[index]) &&
      raw.length === 2 &&
      typeof typedChar === 'string' &&
      typedChar.length === 1 &&
      inputEvent?.inputType !== 'insertFromPaste';

    if (raw.length > 1 && !isSingleKeyOverExisting) {
      const targetStart = raw.length >= KEY_LENGTH ? 0 : index;
      applyChars(targetStart, raw);
      return;
    }

    const ch = isSingleKeyOverExisting ? typedChar! : raw.slice(-1);
    const next = [...digits];
    next[index] = ch;
    setDigits(next);
    setError(null);

    if (index < KEY_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
        setError(null);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = '';
        setDigits(next);
        setError(null);
        inputRefs.current[index - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < KEY_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (!pasted) return;
    e.preventDefault();
    applyChars(pasted.length >= KEY_LENGTH ? 0 : index, pasted);
  };

  return (
    <div className="min-h-screen bg-[#f4f4f6] text-[#18181b] flex flex-col justify-between p-6 sm:p-10 font-sans">
      {/* Top Bar */}
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/nippon-toyota.png"
            alt="Nippon Toyota"
            width={28}
            height={22}
            className="h-5 w-auto object-contain"
          />
          <span className="font-display text-base font-semibold tracking-tight text-[#18181b]">
            Nippon Toyota
          </span>
        </Link>

        <Link
          href="/"
          className="text-sm font-medium text-zinc-600 hover:text-[#18181b] transition-colors inline-flex items-center gap-1.5"
        >
          <ArrowLeft size={15} />
          <span>Back to website</span>
        </Link>
      </div>

      {/* Centered Boxy Modern Card */}
      <div className="max-w-[400px] w-full mx-auto my-auto py-12">
        <motion.div
          key={shakeTick}
          animate={shakeTick > 0 ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
          transition={{ duration: 0.3 }}
          className="rounded-2xl border border-zinc-200/90 bg-white p-7 sm:p-8 shadow-[0_12px_36px_rgba(15,23,42,0.05)]"
        >
          <div className="mb-6">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200/80 bg-[#f6f6f8] text-[#18181b]">
              <KeyRound size={18} strokeWidth={1.9} />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[#18181b]">
              Team Portal
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Sign in to manage vehicles, pricing, branches, and leads.
            </p>
          </div>

          {error && (
            <div className="mb-5 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label
                  htmlFor="team-key-0"
                  className="text-xs font-semibold uppercase tracking-wider text-zinc-600"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-[#18181b] transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                  <span>{showPassword ? 'Hide' : 'Show'}</span>
                </button>
              </div>

              {/* 4 Boxy Modern Key Cells */}
              <div className="grid grid-cols-4 gap-3">
                {digits.map((digit, index) => (
                  <input
                    key={index}
                    id={`team-key-${index}`}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type={showPassword ? 'text' : 'password'}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={digit}
                    onChange={(e) => handleChange(index, e)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={(e) => handlePaste(index, e)}
                    onFocus={(e) => e.target.select()}
                    aria-label={`Password character ${index + 1}`}
                    autoFocus={index === 0}
                    className={`h-14 w-full rounded-xl border-2 text-center font-display text-xl font-semibold outline-none transition-all duration-150 tabular-nums ${
                      error
                        ? 'border-red-300 bg-red-50/40 text-red-700 focus:border-red-500 focus:ring-4 focus:ring-red-500/12'
                        : digit
                          ? 'border-zinc-900 bg-white text-[#18181b] shadow-2xs focus:border-[#e30a1e] focus:ring-4 focus:ring-[#e30a1e]/10'
                          : 'border-zinc-200 bg-[#f7f7f9] text-[#18181b] hover:border-zinc-300 focus:border-[#18181b] focus:bg-white focus:ring-4 focus:ring-zinc-900/8'
                    }`}
                  />
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
                <span>
                  Default team key:{' '}
                  <code className="font-mono font-semibold text-[#18181b] bg-zinc-100 border border-zinc-200/80 px-1.5 py-0.5 rounded-md">
                    9999
                  </code>
                </span>
                <span className="tabular-nums text-[11px] text-zinc-400">
                  {password.length}/{KEY_LENGTH}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 px-4 rounded-xl bg-[#18181b] hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-50 text-white text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <span>{loading ? 'Signing in...' : 'Sign in'}</span>
              {!loading && <ArrowRight size={15} />}
            </button>
          </form>
        </motion.div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-zinc-500">
        Nippon Toyota Kerala
      </div>
    </div>
  );
}
