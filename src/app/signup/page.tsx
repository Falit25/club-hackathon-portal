"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { AuthShell } from "@/components/AuthShell";
import { PROBLEM_TRACKS, type ProblemTrack } from "@/types/team";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage() {
  const router = useRouter();
  const { supabaseConfigured, setSessionData } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [leaderMode, setLeaderMode] = useState(true);
  const [teamName, setTeamName] = useState("");
  const [problemTrack, setProblemTrack] = useState<ProblemTrack>(
    PROBLEM_TRACKS[0]
  );
  const [memberEmails, setMemberEmails] = useState<string[]>([""]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

    if (!fullName.trim()) {
      setErrorMsg("Full name is required.");
      return;
    }
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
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
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          confirmPassword,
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
      router.push("/");
    } catch {
      setErrorMsg("Network error during sign up.");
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
          <h1 className="mt-1 text-2xl font-bold text-white">
            Create Builder Account
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Sign up as a builder or Team Leader and pre-register up to 5
            teammates.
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

          <form onSubmit={handleSignupSubmit} className="space-y-4">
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
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full rounded-xl border border-white/10 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
                />
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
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
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-slate-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#FF9F1C] hover:underline"
            >
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
