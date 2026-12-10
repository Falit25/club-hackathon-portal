"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { SupabaseStatusBanner } from "@/components/SupabaseStatusBanner";
import {
  Button,
  buttonVariants,
  INPUT_CLASSES,
  INPUT_ERROR_CLASSES,
} from "@/components/ui/Button";
import {
  PROBLEM_TRACKS,
  type ProblemTrack,
  type TeamRegistration,
} from "@/types/team";

interface TeamRegistrationFormProps {
  onRegisterTeam: (team: TeamRegistration) => void;
  initialTrack?: ProblemTrack;
}

interface FormErrors {
  teamName?: string;
  leaderName?: string;
  leaderEmail?: string;
  teamSize?: string;
  problemTrack?: string;
  memberEmails?: string;
}

interface RegistrationSuccessState {
  teamName: string;
  leaderEmail: string;
  needsPasswordSetup: boolean;
  localOnly?: boolean;
  warnings?: string[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function TeamRegistrationForm({
  onRegisterTeam,
  initialTrack,
}: TeamRegistrationFormProps) {
  const { user, refreshSession } = useAuth();

  const [teamName, setTeamName] = useState("");
  const [editedLeaderName, setEditedLeaderName] = useState<string | null>(null);
  const [editedLeaderEmail, setEditedLeaderEmail] = useState<string | null>(
    null
  );
  const [teamSize, setTeamSize] = useState("2");
  const [problemTrack, setProblemTrack] = useState<ProblemTrack>(
    initialTrack ?? PROBLEM_TRACKS[0]
  );
  const [memberEmails, setMemberEmails] = useState<string[]>(["", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] =
    useState<RegistrationSuccessState | null>(null);

  const soloPrefillName =
    user && user.teamId === null ? user.fullName ?? "" : "";
  const soloPrefillEmail =
    user && user.teamId === null ? user.email ?? "" : "";

  const leaderName = editedLeaderName ?? soloPrefillName;
  const leaderEmail = editedLeaderEmail ?? soloPrefillEmail;

  const parsedSize = Number(teamSize);
  const validSizeCount =
    Number.isInteger(parsedSize) && parsedSize >= 2 && parsedSize <= 4
      ? parsedSize
      : 2;
  const maxOptionalMembers = validSizeCount - 1;

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!teamName.trim()) {
      nextErrors.teamName = "Team name is required.";
    }

    if (!leaderName.trim()) {
      nextErrors.leaderName = "Leader name is required.";
    }

    const trimmedEmail = leaderEmail.trim().toLowerCase();
    if (!trimmedEmail) {
      nextErrors.leaderEmail = "Leader email is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.leaderEmail = "Please enter a valid email address.";
    }

    if (!teamSize.trim() || Number.isNaN(parsedSize)) {
      nextErrors.teamSize = "Team size is required.";
    } else if (
      !Number.isInteger(parsedSize) ||
      parsedSize < 2 ||
      parsedSize > 4
    ) {
      nextErrors.teamSize = "Team size must be between 2 and 4 members.";
    }

    if (!problemTrack) {
      nextErrors.problemTrack = "Please select a problem track.";
    }

    const activeMembers = memberEmails
      .slice(0, maxOptionalMembers)
      .map((m) => m.trim().toLowerCase())
      .filter((m) => m.length > 0);

    for (const memberEmail of activeMembers) {
      if (!EMAIL_REGEX.test(memberEmail)) {
        nextErrors.memberEmails = `Invalid teammate email: ${memberEmail}`;
        break;
      }
      if (memberEmail === trimmedEmail) {
        nextErrors.memberEmails =
          "Teammate emails should not duplicate the team leader email.";
        break;
      }
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSuccessInfo(null);
    setSubmitError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const cleanedLeaderEmail = leaderEmail.trim().toLowerCase();
    const cleanedMemberEmails = Array.from(
      new Set(
        memberEmails
          .slice(0, maxOptionalMembers)
          .map((m) => m.trim().toLowerCase())
          .filter((m) => m.length > 0 && m !== cleanedLeaderEmail)
      )
    );

    setSubmitting(true);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamName: teamName.trim(),
          leaderName: leaderName.trim(),
          leaderEmail: cleanedLeaderEmail,
          teamSize: Number(teamSize),
          problemTrack,
          memberEmails: cleanedMemberEmails,
        }),
      });

      const data = await res.json();

      if (res.status === 503 && data.supabaseMissing) {
        // Offline / localStorage fallback mode when Supabase env vars are absent
        const localTeam: TeamRegistration = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          teamName: teamName.trim(),
          leaderName: leaderName.trim(),
          leaderEmail: cleanedLeaderEmail,
          teamSize: Number(teamSize),
          problemTrack,
          registeredAt: new Date().toISOString(),
        };
        onRegisterTeam(localTeam);
        setTeamName("");
        setEditedLeaderName("");
        setEditedLeaderEmail("");
        setTeamSize("2");
        setProblemTrack(initialTrack ?? PROBLEM_TRACKS[0]);
        setMemberEmails(["", "", ""]);
        setErrors({});
        setSuccessInfo({
          teamName: localTeam.teamName,
          leaderEmail: localTeam.leaderEmail,
          needsPasswordSetup: true,
          localOnly: true,
        });
        return;
      }

      if (!res.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setErrors(data.fieldErrors);
        }
        setSubmitError(data.error || "Failed to register team.");
        return;
      }

      const savedTeam = data.team as TeamRegistration;
      onRegisterTeam(savedTeam);

      if (user) {
        await refreshSession();
      }

      setTeamName("");
      setEditedLeaderName("");
      setEditedLeaderEmail("");
      setTeamSize("2");
      setProblemTrack(initialTrack ?? PROBLEM_TRACKS[0]);
      setMemberEmails(["", "", ""]);
      setErrors({});
      setSuccessInfo({
        teamName: savedTeam.teamName,
        leaderEmail: savedTeam.leaderEmail,
        needsPasswordSetup: Boolean(data.leaderNeedsPasswordSetup) || !user,
        warnings: Array.isArray(data.warnings) ? data.warnings : [],
      });
    } catch {
      setSubmitError("Network error while submitting registration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.section
      id="register"
      aria-labelledby="registration-heading"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <div className="space-y-1.5">
        <h2
          id="registration-heading"
          className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
        >
          Register Your Team
        </h2>
        <p className="text-sm text-zinc-400 sm:text-base">
          Teams of 2 to 4 builders.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md sm:p-8"
      >
        <SupabaseStatusBanner />

        {submitError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300 sm:text-sm"
          >
            {submitError}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="teamName"
              className="block text-sm font-medium text-zinc-200"
            >
              Team Name <span className="text-[#F7931A]">*</span>
            </label>
            <input
              id="teamName"
              name="teamName"
              type="text"
              value={teamName}
              onChange={(e) => {
                setTeamName(e.target.value);
                if (errors.teamName) {
                  setErrors((prev) => ({ ...prev, teamName: undefined }));
                }
              }}
              placeholder="ZeroKnowledge Wizards"
              className={errors.teamName ? INPUT_ERROR_CLASSES : INPUT_CLASSES}
            />
            {errors.teamName && (
              <p role="alert" className="text-xs text-rose-400 sm:text-sm">
                {errors.teamName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="leaderName"
              className="block text-sm font-medium text-zinc-200"
            >
              Leader Name <span className="text-[#F7931A]">*</span>
            </label>
            <input
              id="leaderName"
              name="leaderName"
              type="text"
              value={leaderName}
              onChange={(e) => {
                setEditedLeaderName(e.target.value);
                if (errors.leaderName) {
                  setErrors((prev) => ({ ...prev, leaderName: undefined }));
                }
              }}
              placeholder="Aarav Sharma"
              className={
                errors.leaderName ? INPUT_ERROR_CLASSES : INPUT_CLASSES
              }
            />
            {errors.leaderName && (
              <p role="alert" className="text-xs text-rose-400 sm:text-sm">
                {errors.leaderName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="leaderEmail"
              className="block text-sm font-medium text-zinc-200"
            >
              Leader Email <span className="text-[#F7931A]">*</span>
            </label>
            <input
              id="leaderEmail"
              name="leaderEmail"
              type="email"
              value={leaderEmail}
              onChange={(e) => {
                setEditedLeaderEmail(e.target.value);
                if (errors.leaderEmail) {
                  setErrors((prev) => ({ ...prev, leaderEmail: undefined }));
                }
              }}
              placeholder="aarav@vitbhopal.ac.in"
              className={
                errors.leaderEmail ? INPUT_ERROR_CLASSES : INPUT_CLASSES
              }
            />
            {errors.leaderEmail && (
              <p role="alert" className="text-xs text-rose-400 sm:text-sm">
                {errors.leaderEmail}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="teamSize"
              className="block text-sm font-medium text-zinc-200"
            >
              Team Size (2–4) <span className="text-[#F7931A]">*</span>
            </label>
            <input
              id="teamSize"
              name="teamSize"
              type="number"
              min={2}
              max={4}
              value={teamSize}
              onChange={(e) => {
                setTeamSize(e.target.value);
                if (errors.teamSize || errors.memberEmails) {
                  setErrors((prev) => ({
                    ...prev,
                    teamSize: undefined,
                    memberEmails: undefined,
                  }));
                }
              }}
              className={errors.teamSize ? INPUT_ERROR_CLASSES : INPUT_CLASSES}
            />
            {errors.teamSize && (
              <p role="alert" className="text-xs text-rose-400 sm:text-sm">
                {errors.teamSize}
              </p>
            )}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="problemTrack"
              className="block text-sm font-medium text-zinc-200"
            >
              Problem Track <span className="text-[#F7931A]">*</span>
            </label>
            <select
              id="problemTrack"
              name="problemTrack"
              value={problemTrack}
              onChange={(e) => {
                setProblemTrack(e.target.value as ProblemTrack);
                if (errors.problemTrack) {
                  setErrors((prev) => ({ ...prev, problemTrack: undefined }));
                }
              }}
              className={`${INPUT_CLASSES} bg-[#0B0B0F]`}
            >
              {PROBLEM_TRACKS.map((track) => (
                <option key={track} value={track} className="bg-[#0B0B0F]">
                  {track}
                </option>
              ))}
            </select>
            {errors.problemTrack && (
              <p role="alert" className="text-xs text-rose-400 sm:text-sm">
                {errors.problemTrack}
              </p>
            )}
          </div>

          {/* Optional Teammate Emails */}
          <div className="space-y-3 border-t border-white/[0.08] pt-5 sm:col-span-2">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-zinc-200">
                Teammate Emails (Optional — lets them log in directly)
              </span>
              <span className="text-xs text-zinc-500">
                Up to {maxOptionalMembers} teammate{maxOptionalMembers > 1 ? "s" : ""}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: maxOptionalMembers }).map((_, idx) => (
                <input
                  key={idx}
                  type="email"
                  aria-label={`Teammate ${idx + 1} email`}
                  value={memberEmails[idx] ?? ""}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setMemberEmails((prev) => {
                      const copy = [...prev];
                      copy[idx] = nextVal;
                      return copy;
                    });
                    if (errors.memberEmails) {
                      setErrors((prev) => ({
                        ...prev,
                        memberEmails: undefined,
                      }));
                    }
                  }}
                  placeholder={`member${idx + 1}@vitbhopal.ac.in`}
                  className={
                    errors.memberEmails ? INPUT_ERROR_CLASSES : INPUT_CLASSES
                  }
                />
              ))}
            </div>
            {errors.memberEmails && (
              <p role="alert" className="text-xs text-rose-400 sm:text-sm">
                {errors.memberEmails}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4">
          <div>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
              className="w-full sm:w-auto"
            >
              {submitting ? "Registering Team..." : "Register Team"}
            </Button>
          </div>

          {successInfo && (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-xl border border-[#F7931A]/30 bg-[#F7931A]/10 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#FF9F1C]">
                  {successInfo.localOnly
                    ? `Team "${successInfo.teamName}" registered locally.`
                    : successInfo.needsPasswordSetup
                      ? `Team "${successInfo.teamName}" registered! Set up your password to access your Team Dashboard.`
                      : `Team "${successInfo.teamName}" registered!`}
                </p>
                {successInfo.warnings && successInfo.warnings.length > 0 && (
                  <p className="text-xs text-zinc-300">
                    {successInfo.warnings.join(" ")}
                  </p>
                )}
              </div>

              {!successInfo.localOnly && (
                <Link
                  href={
                    successInfo.needsPasswordSetup
                      ? `/login?email=${encodeURIComponent(
                          successInfo.leaderEmail
                        )}`
                      : "/dashboard"
                  }
                  className={buttonVariants({
                    variant: "primary",
                    size: "sm",
                    className: "w-full shrink-0 sm:w-auto",
                  })}
                >
                  {successInfo.needsPasswordSetup
                    ? "Set Password & Open Dashboard →"
                    : "Open Team Dashboard →"}
                </Link>
              )}
            </div>
          )}
        </div>
      </form>
    </motion.section>
  );
}
