"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Trash2, Trophy } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PageTransition } from "@/components/ui/PageTransition";
import {
  Button,
  buttonVariants,
  INPUT_CLASSES,
} from "@/components/ui/Button";
import { HackathonCountdown } from "@/components/HackathonCountdown";
import {
  evaluateTeamOutcome,
  TeamStageStepper,
  type EvaluatedTeamOutcome,
} from "@/components/dashboard/TeamStageStepper";
import { SCHEDULE_MILESTONES } from "@/data/schedule";
import type { PortalTeamPublic } from "@/lib/session";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function OutcomeBanner({
  team,
  outcome,
}: {
  team: PortalTeamPublic;
  outcome: EvaluatedTeamOutcome;
}) {
  if (outcome.kind === "winner") {
    const rankText =
      team.winnerRank === 1
        ? "1st Place Winner"
        : team.winnerRank === 2
          ? "2nd Place Winner"
          : "3rd Place Winner";
    return (
      <div className="flex items-start gap-3.5 rounded-xl border border-[#F7931A]/45 bg-gradient-to-r from-[#F7931A]/20 to-[#FF6B00]/10 p-5 backdrop-blur-md">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F7931A]/40 bg-[#F7931A]/20 text-[#FF9F1C]">
          <Trophy className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold text-white">
            Congratulations — Official {rankText}!
          </p>
          <p className="text-sm leading-relaxed text-zinc-200">
            Your team placed {rankText} in the Blockchain Club Hackathon 2026.
            Report to the Main Auditorium stage for prize felicitation and
            photo session.
          </p>
        </div>
      </div>
    );
  }

  if (outcome.kind === "finalist_completed") {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 backdrop-blur-md">
        <p className="text-base font-medium text-emerald-300">
          Official Finalist
        </p>
        <p className="mt-1 text-sm leading-relaxed text-zinc-200">
          Thank you for reaching the Final Pitch round. Your team&apos;s project
          is showcased in the public results directory.
        </p>
      </div>
    );
  }

  if (outcome.kind === "eliminated") {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 backdrop-blur-md">
        <p className="text-base font-medium text-rose-200">
          Thank you for building with us — Your team was not selected to advance
          past Stage {outcome.eliminatedStage} ({outcome.eliminatedStageName}).
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
          Your submitted project details remain archived below. Join us in the
          Main Auditorium for Final Pitches and networking.
        </p>
      </div>
    );
  }

  if (outcome.kind === "stage3_completed_waiting") {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 backdrop-blur-md">
        <p className="text-base font-medium text-emerald-300">
          Final Pitch Completed
        </p>
        <p className="mt-1 text-sm leading-relaxed text-zinc-200">
          Your team cleared Stage 3 Judging. Official winner announcements are
          coming up next.
        </p>
      </div>
    );
  }

  if (outcome.kind === "selected_stage3") {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 backdrop-blur-md">
        <p className="text-base font-medium text-[#FF9F1C]">
          Selected for Final Pitch (Stage 3)
        </p>
        <p className="mt-1 text-sm leading-relaxed text-zinc-200">
          Your team cleared Code Freeze Shortlisting. Prepare your 2-minute live
          demo for the judges.
        </p>
      </div>
    );
  }

  if (outcome.kind === "selected_stage2") {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 backdrop-blur-md">
        <p className="text-base font-medium text-emerald-300">
          Selected for Stage 2
        </p>
        <p className="mt-1 text-sm leading-relaxed text-zinc-200">
          Your team cleared Mid-Evaluation. Finalize your codebase and update
          your GitHub &amp; Demo links below before Code Freeze.
        </p>
      </div>
    );
  }

  return null;
}

export default function DashboardPage() {
  const router = useRouter();
  const {
    user,
    team,
    roster,
    portalSettings,
    loading,
    setRosterData,
    setTeamData,
  } = useAuth();

  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [addingMember, setAddingMember] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [rosterError, setRosterError] = useState<string | null>(null);
  const [rosterSuccess, setRosterSuccess] = useState<string | null>(null);

  const [editedTitle, setEditedTitle] = useState<string | null>(null);
  const [editedGithub, setEditedGithub] = useState<string | null>(null);
  const [editedDemo, setEditedDemo] = useState<string | null>(null);
  const [savingSubmission, setSavingSubmission] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [submissionSaved, setSubmissionSaved] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <PageTransition className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-8 text-center text-sm text-zinc-400 backdrop-blur-md">
          Loading dashboard...
        </div>
      </PageTransition>
    );
  }

  const projectTitle = editedTitle ?? team?.projectTitle ?? "";
  const githubUrl = editedGithub ?? team?.githubUrl ?? "";
  const demoUrl = editedDemo ?? team?.demoUrl ?? "";

  const nextMilestone = portalSettings.stage2Locked
    ? SCHEDULE_MILESTONES[5]
    : portalSettings.stage1Locked
      ? SCHEDULE_MILESTONES[4]
      : SCHEDULE_MILESTONES[3];

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setRosterError(null);
    setRosterSuccess(null);

    const normalized = newMemberEmail.trim().toLowerCase();
    if (!normalized || !EMAIL_REGEX.test(normalized)) {
      setRosterError("Please enter a valid teammate email address.");
      return;
    }

    setAddingMember(true);
    try {
      const res = await fetch("/api/teams/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalized }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRosterError(data.error || "Failed to add teammate.");
        return;
      }

      setRosterData(data.roster ?? []);
      setNewMemberEmail("");
      setRosterSuccess(`Added ${normalized} to your team roster.`);
    } catch {
      setRosterError("Network error while adding teammate.");
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemovePendingMember = async (memberId: string) => {
    setRosterError(null);
    setRosterSuccess(null);
    setRemovingId(memberId);

    try {
      const res = await fetch("/api/teams/members", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRosterError(data.error || "Failed to remove teammate.");
        return;
      }

      setRosterData(data.roster ?? []);
    } catch {
      setRosterError("Network error while removing teammate.");
    } finally {
      setRemovingId(null);
    }
  };

  const handleSaveSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError(null);
    setSubmissionSaved(false);

    const trimmedGithub = githubUrl.trim();
    const trimmedDemo = demoUrl.trim();

    if (trimmedGithub && !isValidHttpsUrl(trimmedGithub)) {
      setSubmissionError("GitHub Repository URL must start with https://");
      return;
    }
    if (trimmedDemo && !isValidHttpsUrl(trimmedDemo)) {
      setSubmissionError("Live Demo URL must start with https://");
      return;
    }

    setSavingSubmission(true);
    try {
      const res = await fetch("/api/teams/submission", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectTitle: projectTitle.trim(),
          githubUrl: trimmedGithub,
          demoUrl: trimmedDemo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmissionError(data.error || "Failed to save submission.");
        return;
      }

      setTeamData(data.team);
      setEditedTitle(null);
      setEditedGithub(null);
      setEditedDemo(null);
      setSubmissionSaved(true);
    } catch {
      setSubmissionError("Network error while saving submission.");
    } finally {
      setSavingSubmission(false);
    }
  };

  if (!team) {
    return (
      <PageTransition className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10 sm:px-6 sm:py-16 lg:py-24">
        <h1 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
          Welcome, {user.fullName || user.email}
        </h1>

        <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-6 backdrop-blur-md sm:p-8">
          <h2 className="text-lg font-medium tracking-[-0.01em] text-white sm:text-xl">
            You are not part of a team yet
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Register a new team as a leader or ask your team leader to add{" "}
            <span className="font-mono text-zinc-200">{user.email}</span> from
            their dashboard.
          </p>
          <div className="pt-1">
            <Link
              href="/register"
              className={buttonVariants({
                variant: "primary",
                size: "md",
                className: "w-full sm:w-auto",
              })}
            >
              Register a Team
            </Link>
          </div>
        </div>
      </PageTransition>
    );
  }

  const outcome = evaluateTeamOutcome(team, portalSettings);

  return (
    <PageTransition className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
      {/* Top Header */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-2">
            <h1 className="truncate text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
              {team.teamName}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="rounded-full border border-[#F7931A]/25 bg-[#F7931A]/10 px-2.5 py-0.5 font-medium text-[#FF9F1C]">
                {team.problemTrack}
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-medium text-zinc-200">
                {user.role === "leader" ? "Team Leader" : "Team Member"}
              </span>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 self-start rounded-full border px-3 py-1 text-xs font-medium sm:self-auto ${outcome.headerBadgeStyle}`}
          >
            <span>{outcome.headerBadgeText}</span>
          </div>
        </div>
      </div>

      {/* Stage Progress Stepper */}
      <TeamStageStepper outcome={outcome} />

      {/* Dynamic Outcome Banner */}
      <OutcomeBanner team={team} outcome={outcome} />

      {/* 2-Column Responsive Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Teammate Roster Card */}
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
            <h2 className="text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
              Team Roster
            </h2>
            <span className="font-mono text-xs text-zinc-400 sm:text-sm">
              {roster.length} / {team.teamSize} slots filled
            </span>
          </div>

          <div className="mt-4 divide-y divide-white/[0.08]">
            {roster.map((member) => (
              <div
                key={member.id}
                className="flex flex-col gap-2.5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-white">
                      {member.fullName || "Pending Member"}
                    </p>
                    <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-xs text-zinc-300">
                      {member.role === "leader" ? "Leader" : "Member"}
                    </span>
                  </div>
                  <p className="truncate font-mono text-xs text-zinc-400">
                    {member.email}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      member.passwordSet
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-[#F7931A]/30 bg-[#F7931A]/10 text-[#FF9F1C]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        member.passwordSet ? "bg-emerald-400" : "bg-[#F7931A]"
                      }`}
                    />
                    {member.passwordSet ? "Active" : "Pending Password Setup"}
                  </span>

                  {user.role === "leader" &&
                    member.role === "member" &&
                    !member.passwordSet &&
                    !outcome.isArchived && (
                      <button
                        type="button"
                        aria-label={`Remove ${member.email}`}
                        disabled={removingId === member.id}
                        onClick={() => handleRemovePendingMember(member.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>

          {rosterError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300 sm:text-sm"
            >
              {rosterError}
            </p>
          )}

          {rosterSuccess && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300 sm:text-sm"
            >
              {rosterSuccess}
            </p>
          )}

          {user.role === "leader" &&
            roster.length < team.teamSize &&
            !outcome.isArchived && (
              <form
                onSubmit={handleAddMember}
                noValidate
                className="mt-5 space-y-2 border-t border-white/[0.08] pt-4"
              >
                <label
                  htmlFor="add-member-email"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Add Teammate
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="add-member-email"
                    type="email"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    placeholder="teammate@vitbhopal.ac.in"
                    className={`${INPUT_CLASSES} min-w-0 flex-1`}
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={addingMember}
                    className="w-full shrink-0 sm:w-auto"
                  >
                    {addingMember ? "Adding..." : "Add Member"}
                  </Button>
                </div>
              </form>
            )}
        </div>

        {/* Right: Project Submission (Editable vs Archived) & Next Milestone / What's Next */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                Project Submission
              </h2>
              {outcome.isArchived && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-zinc-400">
                  Read-Only Archive
                </span>
              )}
            </div>

            {outcome.isArchived ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-zinc-500">Project Title</dt>
                  <dd className="mt-0.5 font-medium text-zinc-200">
                    {team.projectTitle || "Not submitted"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">
                    GitHub Repository URL
                  </dt>
                  <dd className="mt-0.5">
                    {team.githubUrl ? (
                      <a
                        href={team.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#F7931A] hover:underline"
                      >
                        <span className="truncate max-w-[240px]">
                          {team.githubUrl}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-zinc-500">Not submitted</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Live Demo URL</dt>
                  <dd className="mt-0.5">
                    {team.demoUrl ? (
                      <a
                        href={team.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#F7931A] hover:underline"
                      >
                        <span className="truncate max-w-[240px]">
                          {team.demoUrl}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-zinc-500">Not submitted</span>
                    )}
                  </dd>
                </div>
              </dl>
            ) : (
              <form
                onSubmit={handleSaveSubmission}
                noValidate
                className="mt-4 space-y-4"
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="project-title"
                    className="block text-sm font-medium text-zinc-200"
                  >
                    Project Title
                  </label>
                  <input
                    id="project-title"
                    type="text"
                    value={projectTitle}
                    onChange={(e) => {
                      setEditedTitle(e.target.value);
                      setSubmissionSaved(false);
                    }}
                    placeholder="Campus Micro-Escrow"
                    className={INPUT_CLASSES}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="github-url"
                    className="block text-sm font-medium text-zinc-200"
                  >
                    GitHub Repository URL
                  </label>
                  <input
                    id="github-url"
                    type="url"
                    value={githubUrl}
                    onChange={(e) => {
                      setEditedGithub(e.target.value);
                      setSubmissionSaved(false);
                    }}
                    placeholder="https://github.com/team/repo"
                    className={INPUT_CLASSES}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="demo-url"
                    className="block text-sm font-medium text-zinc-200"
                  >
                    Live Demo URL
                  </label>
                  <input
                    id="demo-url"
                    type="url"
                    value={demoUrl}
                    onChange={(e) => {
                      setEditedDemo(e.target.value);
                      setSubmissionSaved(false);
                    }}
                    placeholder="https://your-demo.vercel.app"
                    className={INPUT_CLASSES}
                  />
                </div>

                {submissionError && (
                  <p role="alert" className="text-xs text-rose-400 sm:text-sm">
                    {submissionError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={savingSubmission}
                    className="w-full sm:w-auto"
                  >
                    {savingSubmission ? "Saving..." : "Save Submission"}
                  </Button>

                  {submissionSaved && (
                    <span
                      role="status"
                      className="text-xs font-medium text-emerald-300 sm:text-sm"
                    >
                      Saved
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>

          {outcome.kind === "eliminated" ? (
            <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md sm:p-6">
              <h2 className="text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                What&apos;s Next
              </h2>
              <p className="text-sm leading-relaxed text-zinc-400">
                Join Final Pitches in the Main Auditorium, connect with Web3
                mentors, and follow live round results across teams.
              </p>
              <div className="flex flex-wrap gap-4 border-t border-white/[0.08] pt-3 text-sm font-medium">
                <Link
                  href="/register"
                  className="text-[#F7931A] hover:underline"
                >
                  Public Results →
                </Link>
                <Link
                  href="/schedule"
                  className="text-zinc-200 hover:text-white hover:underline"
                >
                  Remaining Schedule →
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md sm:p-6">
              <div className="space-y-2">
                <p className="font-mono text-xs text-[#F7931A] sm:text-sm">
                  {nextMilestone.time}
                </p>
                <h2 className="text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                  {nextMilestone.title}
                </h2>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {nextMilestone.description}
                </p>
              </div>

              {!portalSettings.registrationsOpen && (
                <div className="border-t border-white/[0.08] pt-3">
                  <HackathonCountdown
                    targetIso={portalSettings.hackathonStartAt}
                    compact
                  />
                </div>
              )}

              <div className="border-t border-white/[0.08] pt-3">
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F7931A] transition-colors hover:text-[#FF9F1C]"
                >
                  <span>View Full Schedule</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
