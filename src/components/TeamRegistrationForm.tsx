"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  PROBLEM_TRACKS,
  type ProblemTrack,
  type TeamRegistration,
} from "@/types/team";

interface TeamRegistrationFormProps {
  onRegisterTeam: (team: TeamRegistration) => void;
}

interface FormErrors {
  teamName?: string;
  leaderName?: string;
  leaderEmail?: string;
  teamSize?: string;
  problemTrack?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function TeamRegistrationForm({
  onRegisterTeam,
}: TeamRegistrationFormProps) {
  const [teamName, setTeamName] = useState("");
  const [leaderName, setLeaderName] = useState("");
  const [leaderEmail, setLeaderEmail] = useState("");
  const [teamSize, setTeamSize] = useState("2");
  const [problemTrack, setProblemTrack] = useState<ProblemTrack>(
    PROBLEM_TRACKS[0]
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!teamName.trim()) {
      nextErrors.teamName = "Team name is required.";
    }

    if (!leaderName.trim()) {
      nextErrors.leaderName = "Leader name is required.";
    }

    if (!leaderEmail.trim()) {
      nextErrors.leaderEmail = "Leader email is required.";
    } else if (!EMAIL_REGEX.test(leaderEmail.trim())) {
      nextErrors.leaderEmail = "Please enter a valid email address.";
    }

    const parsedSize = Number(teamSize);
    if (!teamSize.trim() || Number.isNaN(parsedSize)) {
      nextErrors.teamSize = "Team size is required.";
    } else if (!Number.isInteger(parsedSize) || parsedSize < 2 || parsedSize > 4) {
      nextErrors.teamSize = "Team size must be between 2 and 4 members.";
    }

    if (!problemTrack) {
      nextErrors.problemTrack = "Please select a problem track.";
    }

    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSuccessMessage(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const newTeam: TeamRegistration = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      teamName: teamName.trim(),
      leaderName: leaderName.trim(),
      leaderEmail: leaderEmail.trim(),
      teamSize: Number(teamSize),
      problemTrack,
      registeredAt: new Date().toISOString(),
    };

    onRegisterTeam(newTeam);

    setTeamName("");
    setLeaderName("");
    setLeaderEmail("");
    setTeamSize("2");
    setProblemTrack(PROBLEM_TRACKS[0]);
    setErrors({});
    setSuccessMessage(`Team "${newTeam.teamName}" has been registered!`);
  };

  return (
    <motion.section
      id="register"
      aria-labelledby="registration-heading"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF9F1C]">
          Squad Onboarding Console
        </p>
        <h2
          id="registration-heading"
          className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
        >
          Team Registration
        </h2>
        <p className="text-sm text-slate-400">
          Lock in your squad of 2 to 4 builders. All fields are required.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl"
      >
        {/* Console Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-6 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B00]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F7931A]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
          </div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
            bc-vitb // register-squad
          </span>
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Team Name */}
            <div className="space-y-2">
              <label
                htmlFor="teamName"
                className="block text-sm font-medium text-slate-200"
              >
                Team Name <span className="text-[#FF9F1C]">*</span>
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
                placeholder="e.g., ZeroKnowledge Wizards"
                className={`w-full rounded-xl border bg-black/50 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-all focus:outline-none focus:ring-2 ${
                  errors.teamName
                    ? "border-rose-500/80 focus:ring-rose-500/30"
                    : "border-white/10 focus:border-[#F7931A] focus:ring-[#F7931A]/25"
                }`}
              />
              {errors.teamName && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {errors.teamName}
                </p>
              )}
            </div>

            {/* Leader Name */}
            <div className="space-y-2">
              <label
                htmlFor="leaderName"
                className="block text-sm font-medium text-slate-200"
              >
                Leader Name <span className="text-[#FF9F1C]">*</span>
              </label>
              <input
                id="leaderName"
                name="leaderName"
                type="text"
                value={leaderName}
                onChange={(e) => {
                  setLeaderName(e.target.value);
                  if (errors.leaderName) {
                    setErrors((prev) => ({ ...prev, leaderName: undefined }));
                  }
                }}
                placeholder="e.g., Aarav Sharma"
                className={`w-full rounded-xl border bg-black/50 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-all focus:outline-none focus:ring-2 ${
                  errors.leaderName
                    ? "border-rose-500/80 focus:ring-rose-500/30"
                    : "border-white/10 focus:border-[#F7931A] focus:ring-[#F7931A]/25"
                }`}
              />
              {errors.leaderName && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {errors.leaderName}
                </p>
              )}
            </div>

            {/* Leader Email */}
            <div className="space-y-2">
              <label
                htmlFor="leaderEmail"
                className="block text-sm font-medium text-slate-200"
              >
                Leader Email <span className="text-[#FF9F1C]">*</span>
              </label>
              <input
                id="leaderEmail"
                name="leaderEmail"
                type="email"
                value={leaderEmail}
                onChange={(e) => {
                  setLeaderEmail(e.target.value);
                  if (errors.leaderEmail) {
                    setErrors((prev) => ({ ...prev, leaderEmail: undefined }));
                  }
                }}
                placeholder="aarav@vitbhopal.ac.in"
                className={`w-full rounded-xl border bg-black/50 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-all focus:outline-none focus:ring-2 ${
                  errors.leaderEmail
                    ? "border-rose-500/80 focus:ring-rose-500/30"
                    : "border-white/10 focus:border-[#F7931A] focus:ring-[#F7931A]/25"
                }`}
              />
              {errors.leaderEmail && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {errors.leaderEmail}
                </p>
              )}
            </div>

            {/* Team Size */}
            <div className="space-y-2">
              <label
                htmlFor="teamSize"
                className="block text-sm font-medium text-slate-200"
              >
                Team Size (2–4 members) <span className="text-[#FF9F1C]">*</span>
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
                  if (errors.teamSize) {
                    setErrors((prev) => ({ ...prev, teamSize: undefined }));
                  }
                }}
                className={`w-full rounded-xl border bg-black/50 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-all focus:outline-none focus:ring-2 ${
                  errors.teamSize
                    ? "border-rose-500/80 focus:ring-rose-500/30"
                    : "border-white/10 focus:border-[#F7931A] focus:ring-[#F7931A]/25"
                }`}
              />
              {errors.teamSize && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {errors.teamSize}
                </p>
              )}
            </div>

            {/* Problem Track */}
            <div className="space-y-2 sm:col-span-2">
              <label
                htmlFor="problemTrack"
                className="block text-sm font-medium text-slate-200"
              >
                Problem Track <span className="text-[#FF9F1C]">*</span>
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
                className="w-full rounded-xl border border-white/10 bg-[#0a090d] px-4 py-3 text-sm text-white transition-all focus:border-[#F7931A] focus:outline-none focus:ring-2 focus:ring-[#F7931A]/25"
              >
                {PROBLEM_TRACKS.map((track) => (
                  <option key={track} value={track} className="bg-[#0a090d]">
                    {track}
                  </option>
                ))}
              </select>
              {errors.problemTrack && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {errors.problemTrack}
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              className="amber-glow-button group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF8C1A] to-[#F7931A] px-8 py-3.5 text-sm font-bold text-[#040406] transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#F7931A]/60"
            >
              <span>Register Team</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </button>

            {successMessage && (
              <p
                role="status"
                className="rounded-full border border-[#F7931A]/40 bg-[#F7931A]/10 px-5 py-2 text-sm font-medium text-[#FF9F1C]"
              >
                {successMessage}
              </p>
            )}
          </div>
        </div>
      </form>
    </motion.section>
  );
}
