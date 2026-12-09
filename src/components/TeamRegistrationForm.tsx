"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Button,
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
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function TeamRegistrationForm({
  onRegisterTeam,
  initialTrack,
}: TeamRegistrationFormProps) {
  const [teamName, setTeamName] = useState("");
  const [leaderName, setLeaderName] = useState("");
  const [leaderEmail, setLeaderEmail] = useState("");
  const [teamSize, setTeamSize] = useState("2");
  const [problemTrack, setProblemTrack] = useState<ProblemTrack>(
    initialTrack ?? PROBLEM_TRACKS[0]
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
    setSuccessMessage(`Team "${newTeam.teamName}" registered.`);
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
                setLeaderName(e.target.value);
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
                setLeaderEmail(e.target.value);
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
                if (errors.teamSize) {
                  setErrors((prev) => ({ ...prev, teamSize: undefined }));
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
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full sm:w-auto"
          >
            Register Team
          </Button>

          {successMessage && (
            <p
              role="status"
              className="rounded-lg border border-[#F7931A]/30 bg-[#F7931A]/10 px-4 py-2 text-sm font-medium text-[#FF9F1C]"
            >
              {successMessage}
            </p>
          )}
        </div>
      </form>
    </motion.section>
  );
}
