"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AuthShell } from "@/components/AuthShell";
import { SupabaseStatusBanner } from "@/components/SupabaseStatusBanner";
import { Button, INPUT_CLASSES } from "@/components/ui/Button";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage() {
  const router = useRouter();
  const { setSessionData } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
        roster: data.roster ?? [],
      });
      router.push("/dashboard");
    } catch {
      setErrorMsg("Network error during sign up.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 backdrop-blur-md">
        <div className="border-b border-white/[0.08] px-5 py-4 sm:px-6 sm:py-5">
          <h1 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
            Create Account
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Create your builder account to join or manage a team.
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <SupabaseStatusBanner />

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300 sm:text-sm"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSignupSubmit} noValidate className="space-y-4">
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
            Already registered a team or have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[#F7931A] hover:underline"
            >
              Log in
            </Link>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
