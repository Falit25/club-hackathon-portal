"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { AuthShell } from "@/components/AuthShell";
import { Button, INPUT_CLASSES } from "@/components/ui/Button";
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
      setErrorMsg("Please enter a team name.");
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
      <div className="w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0B0F]/90 backdrop-blur-md">
        <div className="border-b border-white/[0.08] px-6 py-5">
          <h1 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
            Create Account
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Register as a builder or team leader.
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

          <form onSubmit={handleSignupSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-name"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className={INPUT_CLASSES}
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav@vitbhopal.ac.in"
                  className={INPUT_CLASSES}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-pass"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Password
                </label>
                <input
                  id="signup-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className={INPUT_CLASSES}
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-confirm"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Confirm Password
                </label>
                <input
                  id="signup-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={INPUT_CLASSES}
                />
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-white">
                    Team Leader Mode
                  </p>
                  <p className="text-xs text-zinc-500">
                    Create your team and pre-register up to 5 members.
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
                <div className="space-y-3 border-t border-white/[0.08] pt-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="signup-team-name"
                        className="block text-sm font-medium text-zinc-200"
                      >
                        Team Name
                      </label>
                      <input
                        id="signup-team-name"
                        type="text"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="Satoshi Builders"
                        className={INPUT_CLASSES}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="signup-track"
                        className="block text-sm font-medium text-zinc-200"
                      >
                        Problem Track
                      </label>
                      <select
                        id="signup-track"
                        value={problemTrack}
                        onChange={(e) =>
                          setProblemTrack(e.target.value as ProblemTrack)
                        }
                        className={`${INPUT_CLASSES} bg-[#0B0B0F]`}
                      >
                        {PROBLEM_TRACKS.map((track) => (
                          <option
                            key={track}
                            value={track}
                            className="bg-[#0B0B0F]"
                          >
                            {track}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-zinc-200">
                        Teammate Emails ({memberEmails.length}/5)
                      </span>
                      {memberEmails.length < 5 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleAddMemberField}
                          className="text-[#F7931A] hover:text-[#FF9F1C]"
                        >
                          + Add Member
                        </Button>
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
                            className={INPUT_CLASSES}
                          />
                          {memberEmails.length > 1 && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => handleRemoveMemberField(idx)}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? "Creating Account..." : "Sign Up"}
            </Button>
          </form>

          <div className="mt-6 border-t border-white/[0.08] pt-4 text-center text-xs text-zinc-500 sm:text-sm">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[#F7931A] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
