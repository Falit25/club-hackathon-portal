"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth, type AuthTab } from "@/components/AuthProvider";
import { PROBLEM_TRACKS, type ProblemTrack } from "@/types/team";

type LoginStep = "email" | "password" | "setup-password";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AuthPanelProps {
  initialTab?: AuthTab;
  onSuccess?: () => void;
}

export function AuthPanel({ initialTab = "login", onSuccess }: AuthPanelProps) {
  const { supabaseConfigured, setSessionData } = useAuth();
  const [activeTab, setActiveTab] = useState<AuthTab>(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Login state
  const [loginStep, setLoginStep] = useState<LoginStep>("email");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [setupFullName, setSetupFullName] = useState("");
  const [setupNewPassword, setSetupNewPassword] = useState("");
  const [setupConfirmPassword, setSetupConfirmPassword] = useState("");
  const [checkedTeamName, setCheckedTeamName] = useState<string | null>(null);
  const [hasExistingName, setHasExistingName] = useState(false);

  // Signup state
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [leaderMode, setLeaderMode] = useState(true);
  const [teamName, setTeamName] = useState("");
  const [problemTrack, setProblemTrack] = useState<ProblemTrack>(
    PROBLEM_TRACKS[0]
  );
  const [memberEmails, setMemberEmails] = useState<string[]>([""]);

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setErrorMsg(null);
  };

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmed = loginEmail.trim().toLowerCase();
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

      if (data.passwordSet) {
        setLoginStep("password");
      } else {
        setLoginStep("setup-password");
      }
    } catch {
      setErrorMsg("Network error while checking email.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!loginPassword) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim().toLowerCase(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.needsPasswordSetup) {
          setLoginStep("setup-password");
        }
        setErrorMsg(data.error || "Login failed.");
        return;
      }

      setSessionData({
        user: data.user,
        team: data.team,
        teammates: data.teammates ?? [],
      });
      onSuccess?.();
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
          email: loginEmail.trim().toLowerCase(),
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
      onSuccess?.();
    } catch {
      setErrorMsg("Network error while setting up password.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddMemberField = () => {
    if (memberEmails.length < 5) {
      setMemberEmails((prev) => [...prev, ""]);
    }
  };

  const handleRemoveMemberField = (index: number) => {
    setMemberEmails((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleMemberChange = (index: number, value: string) => {
    setMemberEmails((prev) =>
      prev.map((item, idx) => (idx === index ? value : item))
    );
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!signupName.trim()) {
      setErrorMsg("Full name is required.");
      return;
    }
    if (!signupEmail.trim() || !EMAIL_REGEX.test(signupEmail.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (signupPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    const nonEmptyMembers = memberEmails
      .map((m) => m.trim().toLowerCase())
      .filter((m) => m.length > 0);

    for (const m of nonEmptyMembers) {
      if (!EMAIL_REGEX.test(m)) {
        setErrorMsg(`Invalid team member email: ${m}`);
        return;
      }
    }

    if (leaderMode && !teamName.trim()) {
      setErrorMsg("Please enter a team name for your squad.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: signupName.trim(),
          email: signupEmail.trim().toLowerCase(),
          password: signupPassword,
          confirmPassword: signupConfirmPassword,
          createTeam: leaderMode,
          teamName: leaderMode ? teamName.trim() : "",
          problemTrack,
          memberEmails: leaderMode ? nonEmptyMembers : [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Sign up failed.");
        return;
      }

      setSessionData({
        user: data.user,
        team: data.team,
        teammates: data.teammates ?? [],
      });
      onSuccess?.();
    } catch {
      setErrorMsg("Network error during sign up.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-white/15 bg-[#09090d]/95 shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
      {/* Header & Tabs */}
      <div className="border-b border-white/10 bg-white/[0.02] px-6 pb-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF9F1C]">
              Blockchain Club Portal
            </p>
            <h2 className="text-xl font-bold text-white">
              {activeTab === "login" ? "Builder Sign In" : "Create Builder Account"}
            </h2>
          </div>
        </div>

        <div
          role="tablist"
          className="grid grid-cols-2 gap-1.5 rounded-full border border-white/10 bg-black/50 p-1"
        >
          {(["login", "signup"] as const).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => switchTab(tab)}
                className={`relative rounded-full py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                  isActive ? "text-[#040406]" : "text-slate-300 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="authModalTabPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FF8C1A] to-[#F7931A]"
                  />
                )}
                <span className="relative z-10">
                  {tab === "login" ? "Login" : "Sign Up"}
                </span>
              </button>
            );
          })}
        </div>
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
            <code className="font-mono text-white">supabase/schema.sql</code> to
            enable authentication.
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
          {activeTab === "login" ? (
            <motion.div
              key={`login-${loginStep}`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.22 }}
            >
              {loginStep === "email" && (
                <form onSubmit={handleCheckEmail} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-login-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="auth-login-email"
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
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

              {loginStep === "password" && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs">
                    <span className="truncate font-mono text-slate-300">
                      {loginEmail.trim().toLowerCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginStep("email");
                        setLoginPassword("");
                        setErrorMsg(null);
                      }}
                      className="font-semibold text-[#FF9F1C] hover:underline"
                    >
                      Change
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-login-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Password
                    </label>
                    <input
                      id="auth-login-password"
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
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

              {loginStep === "setup-password" && (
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
                        htmlFor="auth-setup-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                      >
                        Full Name
                      </label>
                      <input
                        id="auth-setup-name"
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
                      htmlFor="auth-setup-pass"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      New Password
                    </label>
                    <input
                      id="auth-setup-pass"
                      type="password"
                      value={setupNewPassword}
                      onChange={(e) => setSetupNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-setup-confirm"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="auth-setup-confirm"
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
                        setLoginStep("email");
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
          ) : (
            <motion.form
              key="signup-form"
              onSubmit={handleSignupSubmit}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22 }}
              className="max-h-[68vh] space-y-4 overflow-y-auto pr-1"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full rounded-xl border border-white/10 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="signup-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Email
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="aarav@vitbhopal.ac.in"
                    className="w-full rounded-xl border border-white/10 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="signup-pass"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Password
                  </label>
                  <input
                    id="signup-pass"
                    type="password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Min 6 chars"
                    className="w-full rounded-xl border border-white/10 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="signup-confirm"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="signup-confirm"
                    type="password"
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full rounded-xl border border-white/10 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                  />
                </div>
              </div>

              {/* Leader Team Provisioning Toggle */}
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Team Leader Mode
                    </p>
                    <p className="text-xs text-slate-400">
                      Create your squad &amp; pre-register up to 5 teammates
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={leaderMode}
                    onChange={(e) => setLeaderMode(e.target.checked)}
                    className="h-4 w-4 accent-[#F7931A]"
                  />
                </label>

                {leaderMode && (
                  <div className="space-y-3 border-t border-white/10 pt-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label
                          htmlFor="signup-team-name"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Team Name
                        </label>
                        <input
                          id="signup-team-name"
                          type="text"
                          value={teamName}
                          onChange={(e) => setTeamName(e.target.value)}
                          placeholder="Satoshi Builders"
                          className="w-full rounded-xl border border-white/10 bg-black/60 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="signup-track"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Problem Track
                        </label>
                        <select
                          id="signup-track"
                          value={problemTrack}
                          onChange={(e) =>
                            setProblemTrack(e.target.value as ProblemTrack)
                          }
                          className="w-full rounded-xl border border-white/10 bg-[#09090d] px-3.5 py-2 text-sm text-white focus:border-[#F7931A] focus:outline-none"
                        >
                          {PROBLEM_TRACKS.map((track) => (
                            <option key={track} value={track}>
                              {track}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-300">
                          Teammate Emails ({memberEmails.length}/5)
                        </span>
                        {memberEmails.length < 5 && (
                          <button
                            type="button"
                            onClick={handleAddMemberField}
                            className="text-xs font-semibold text-[#FF9F1C] hover:underline"
                          >
                            + Add Member Email
                          </button>
                        )}
                      </div>

                      <div className="space-y-2">
                        {memberEmails.map((emailVal, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="email"
                              value={emailVal}
                              onChange={(e) =>
                                handleMemberChange(idx, e.target.value)
                              }
                              placeholder={`member${idx + 1}@vitbhopal.ac.in`}
                              className="flex-1 rounded-xl border border-white/10 bg-black/60 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none"
                            />
                            {memberEmails.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveMemberField(idx)}
                                className="rounded-lg border border-white/10 px-2.5 py-2 text-xs text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="amber-glow-button w-full rounded-full bg-gradient-to-r from-[#FF8C1A] to-[#F7931A] py-3 text-sm font-bold text-[#040406] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {submitting ? "Creating Account..." : "Sign Up & Launch →"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
