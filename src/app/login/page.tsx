"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/components/AuthProvider";
import { AuthShell } from "@/components/AuthShell";

type LoginStep = "email" | "password" | "setup-password";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const { supabaseConfigured, setSessionData } = useAuth();

  const [step, setStep] = useState<LoginStep>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupFullName, setSetupFullName] = useState("");
  const [setupNewPassword, setSetupNewPassword] = useState("");
  const [setupConfirmPassword, setSetupConfirmPassword] = useState("");
  const [checkedTeamName, setCheckedTeamName] = useState<string | null>(null);
  const [hasExistingName, setHasExistingName] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to verify email.");
        return;
      }

      setCheckedTeamName(data.teamName ?? null);
      setHasExistingName(Boolean(data.fullName));
      if (data.fullName) {
        setSetupFullName(data.fullName);
      }

      setStep(data.passwordSet ? "password" : "setup-password");
    } catch {
      setErrorMsg("Network error while checking email.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.needsPasswordSetup) {
          setStep("setup-password");
        }
        setErrorMsg(data.error || "Login failed.");
        return;
      }

      setSessionData({
        user: data.user,
        team: data.team,
        teammates: data.teammates ?? [],
      });
      router.push("/");
    } catch {
      setErrorMsg("Network error during login.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetupPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!hasExistingName && !setupFullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (setupNewPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }
    if (setupNewPassword !== setupConfirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/setup-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          fullName: setupFullName.trim(),
          newPassword: setupNewPassword,
          confirmPassword: setupConfirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to set up password.");
        return;
      }

      setSessionData({
        user: data.user,
        team: data.team,
        teammates: data.teammates ?? [],
      });
      router.push("/");
    } catch {
      setErrorMsg("Network error while setting up password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="w-full overflow-hidden rounded-2xl border border-white/15 bg-[#09090d]/95 shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
        <div className="border-b border-white/10 bg-white/[0.02] px-6 py-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF9F1C]">
            Blockchain Club Portal
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">Builder Sign In</h1>
          <p className="mt-1 text-xs text-slate-400">
            Enter your email to sign in or activate your pre-registered teammate
            account.
          </p>
        </div>

        <div className="p-6">
          {!supabaseConfigured && (
            <div className="mb-5 rounded-xl border border-[#F7931A]/40 bg-[#F7931A]/10 p-3.5 text-xs leading-relaxed text-[#FF9F1C]">
              <strong>Supabase not configured yet:</strong> Add{" "}
              <code className="font-mono text-white">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="font-mono text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
              and{" "}
              <code className="font-mono text-white">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
              to <code className="font-mono text-white">.env.local</code> and run{" "}
              <code className="font-mono text-white">supabase/schema.sql</code>.
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300"
            >
              {errorMsg}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.22 }}
            >
              {step === "email" && (
                <form onSubmit={handleCheckEmail} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@vitbhopal.ac.in"
                      className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="amber-glow-button w-full rounded-full bg-gradient-to-r from-[#FF8C1A] to-[#F7931A] py-3 text-sm font-bold text-[#040406] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {submitting ? "Checking..." : "Continue →"}
                  </button>
                </form>
              )}

              {step === "password" && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs">
                    <span className="truncate font-mono text-slate-300">
                      {email.trim().toLowerCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("email");
                        setPassword("");
                        setErrorMsg(null);
                      }}
                      className="font-semibold text-[#FF9F1C] hover:underline"
                    >
                      Change
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Password
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="amber-glow-button w-full rounded-full bg-gradient-to-r from-[#FF8C1A] to-[#F7931A] py-3 text-sm font-bold text-[#040406] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {submitting ? "Signing In..." : "Sign In →"}
                  </button>
                </form>
              )}

              {step === "setup-password" && (
                <form onSubmit={handleSetupPasswordSubmit} className="space-y-4">
                  <div className="rounded-xl border border-[#F7931A]/40 bg-[#F7931A]/10 p-3.5">
                    <p className="text-sm font-bold text-[#FF9F1C]">
                      Welcome, Teammate! Set Up Your Password
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      Your team leader pre-registered your email
                      {checkedTeamName ? (
                        <>
                          {" "}
                          for{" "}
                          <span className="font-semibold text-white">
                            {checkedTeamName}
                          </span>
                        </>
                      ) : null}
                      . Create a password to activate your account.
                    </p>
                  </div>

                  {!hasExistingName && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="setup-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                      >
                        Full Name
                      </label>
                      <input
                        id="setup-name"
                        type="text"
                        value={setupFullName}
                        onChange={(e) => setSetupFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="setup-pass"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      New Password
                    </label>
                    <input
                      id="setup-pass"
                      type="password"
                      value={setupNewPassword}
                      onChange={(e) => setSetupNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="setup-confirm"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="setup-confirm"
                      type="password"
                      value={setupConfirmPassword}
                      onChange={(e) => setSetupConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("email");
                        setErrorMsg(null);
                      }}
                      className="rounded-full border border-white/15 px-4 py-3 text-xs font-semibold text-slate-300 hover:text-white"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="amber-glow-button flex-1 rounded-full bg-gradient-to-r from-[#FF8C1A] to-[#F7931A] py-3 text-sm font-bold text-[#040406] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                    >
                      {submitting ? "Activating..." : "Set Password & Enter →"}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-slate-400">
            New to the hackathon?{" "}
            <Link
              href="/signup"
              className="font-semibold text-[#FF9F1C] hover:underline"
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
