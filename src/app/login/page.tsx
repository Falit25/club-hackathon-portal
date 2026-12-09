"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/components/AuthProvider";
import { AuthShell } from "@/components/AuthShell";
import { Button, INPUT_CLASSES } from "@/components/ui/Button";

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
      <div className="w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0B0F]/90 backdrop-blur-md">
        <div className="border-b border-white/[0.08] px-6 py-5">
          <h1 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
            Sign In
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Sign in or activate your teammate account.
          </p>
        </div>

        <div className="p-6">
          {!supabaseConfigured && (
            <div className="mb-5 rounded-lg border border-[#F7931A]/30 bg-[#F7931A]/10 p-3.5 text-xs leading-relaxed text-[#FF9F1C]">
              <strong>Supabase not configured:</strong> Add{" "}
              <code className="font-mono text-white">
                NEXT_PUBLIC_SUPABASE_URL
              </code>
              ,{" "}
              <code className="font-mono text-white">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>
              , and{" "}
              <code className="font-mono text-white">
                SUPABASE_SERVICE_ROLE_KEY
              </code>{" "}
              to <code className="font-mono text-white">.env.local</code> and
              run <code className="font-mono text-white">supabase/schema.sql</code>.
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300 sm:text-sm"
            >
              {errorMsg}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
            >
              {step === "email" && (
                <form onSubmit={handleCheckEmail} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-email"
                      className="block text-sm font-medium text-zinc-200"
                    >
                      Email
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@vitbhopal.ac.in"
                      className={INPUT_CLASSES}
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={submitting}
                    className="w-full"
                  >
                    {submitting ? "Checking..." : "Continue"}
                  </Button>
                </form>
              )}

              {step === "password" && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs sm:text-sm">
                    <span className="truncate font-mono text-zinc-300">
                      {email.trim().toLowerCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("email");
                        setPassword("");
                        setErrorMsg(null);
                      }}
                      className="font-medium text-[#F7931A] hover:underline"
                    >
                      Change
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-medium text-zinc-200"
                    >
                      Password
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={INPUT_CLASSES}
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={submitting}
                    className="w-full"
                  >
                    {submitting ? "Signing In..." : "Sign In"}
                  </Button>
                </form>
              )}

              {step === "setup-password" && (
                <form onSubmit={handleSetupPasswordSubmit} className="space-y-4">
                  <div className="rounded-lg border border-[#F7931A]/30 bg-[#F7931A]/10 p-3.5">
                    <p className="text-sm font-medium text-[#FF9F1C]">
                      Set Up Your Password
                    </p>
                    <p className="mt-1 text-xs text-zinc-300 sm:text-sm">
                      Your team leader pre-registered your email
                      {checkedTeamName ? (
                        <>
                          {" "}
                          for{" "}
                          <span className="font-medium text-white">
                            {checkedTeamName}
                          </span>
                        </>
                      ) : null}
                      .
                    </p>
                  </div>

                  {!hasExistingName && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="setup-name"
                        className="block text-sm font-medium text-zinc-200"
                      >
                        Full Name
                      </label>
                      <input
                        id="setup-name"
                        type="text"
                        value={setupFullName}
                        onChange={(e) => setSetupFullName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className={INPUT_CLASSES}
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="setup-pass"
                      className="block text-sm font-medium text-zinc-200"
                    >
                      New Password
                    </label>
                    <input
                      id="setup-pass"
                      type="password"
                      value={setupNewPassword}
                      onChange={(e) => setSetupNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className={INPUT_CLASSES}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="setup-confirm"
                      className="block text-sm font-medium text-zinc-200"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="setup-confirm"
                      type="password"
                      value={setupConfirmPassword}
                      onChange={(e) => setSetupConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className={INPUT_CLASSES}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      onClick={() => {
                        setStep("email");
                        setErrorMsg(null);
                      }}
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={submitting}
                      className="flex-1"
                    >
                      {submitting ? "Activating..." : "Set Password"}
                    </Button>
                  </div>
                </form>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 border-t border-white/[0.08] pt-4 text-center text-xs text-zinc-500 sm:text-sm">
            New to the hackathon?{" "}
            <Link
              href="/signup"
              className="font-medium text-[#F7931A] hover:underline"
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
