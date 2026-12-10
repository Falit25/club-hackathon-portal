"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { TiltCard } from "@/components/TiltCard";
import {
  DEFAULT_PORTAL_SETTINGS,
  type PortalSettings,
  type TeamRegistration,
} from "@/types/team";

type PublicFilter =
  | "All"
  | "Round 1 Cleared"
  | "Round 2 Cleared"
  | "Finalists"
  | "Not Selected";

interface RegisteredTeamsDirectoryProps {
  teams: TeamRegistration[];
  isHydrated: boolean;
  settings?: PortalSettings;
}

interface PublicBadgeInfo {
  label: string;
  className: string;
  eliminated: boolean;
  r1Cleared: boolean;
  r2Cleared: boolean;
  r3Finalist: boolean;
}

function getTeamPublicOutcome(
  team: TeamRegistration,
  settings: PortalSettings
): PublicBadgeInfo {
  const s1 = settings.stage1Locked ? team.stage1Status ?? "pending" : "pending";
  const s2 = settings.stage2Locked ? team.stage2Status ?? "pending" : "pending";
  const s3 = settings.stage3Locked ? team.stage3Status ?? "pending" : "pending";
  const rank = settings.winnersLocked ? (team.winnerRank ?? null) : null;

  const r1Cleared = settings.stage1Locked && s1 === "passed";
  const r2Cleared = settings.stage2Locked && s2 === "passed";
  const r3Finalist = settings.stage3Locked && s3 === "passed";

  if (rank === 1) {
    return {
      label: "1st Place Winner",
      className: "border-[#F7931A]/50 bg-[#F7931A]/15 text-[#FF9F1C]",
      eliminated: false,
      r1Cleared,
      r2Cleared,
      r3Finalist,
    };
  }
  if (rank === 2) {
    return {
      label: "2nd Place",
      className: "border-zinc-300/40 bg-white/10 text-zinc-100",
      eliminated: false,
      r1Cleared,
      r2Cleared,
      r3Finalist,
    };
  }
  if (rank === 3) {
    return {
      label: "3rd Place",
      className: "border-amber-500/40 bg-amber-500/10 text-amber-200",
      eliminated: false,
      r1Cleared,
      r2Cleared,
      r3Finalist,
    };
  }

  if (settings.stage1Locked && s1 === "failed") {
    return {
      label: "Eliminated • Round 1",
      className: "border-rose-500/30 bg-rose-500/10 text-rose-300",
      eliminated: true,
      r1Cleared: false,
      r2Cleared: false,
      r3Finalist: false,
    };
  }
  if (settings.stage2Locked && s2 === "failed") {
    return {
      label: "Eliminated • Round 2",
      className: "border-rose-500/30 bg-rose-500/10 text-rose-300",
      eliminated: true,
      r1Cleared,
      r2Cleared: false,
      r3Finalist: false,
    };
  }
  if (settings.stage3Locked && s3 === "failed") {
    return {
      label: "Eliminated • Round 3",
      className: "border-rose-500/30 bg-rose-500/10 text-rose-300",
      eliminated: true,
      r1Cleared,
      r2Cleared,
      r3Finalist: false,
    };
  }

  if (r3Finalist) {
    return {
      label: "Finalist",
      className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      eliminated: false,
      r1Cleared,
      r2Cleared,
      r3Finalist: true,
    };
  }
  if (r2Cleared) {
    return {
      label: "Round 2 Cleared",
      className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      eliminated: false,
      r1Cleared,
      r2Cleared: true,
      r3Finalist: false,
    };
  }
  if (r1Cleared) {
    return {
      label: "Round 1 Cleared",
      className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      eliminated: false,
      r1Cleared: true,
      r2Cleared: false,
      r3Finalist: false,
    };
  }

  return {
    label: "",
    className: "",
    eliminated: false,
    r1Cleared: false,
    r2Cleared: false,
    r3Finalist: false,
  };
}

export function RegisteredTeamsDirectory({
  teams,
  isHydrated,
  settings = DEFAULT_PORTAL_SETTINGS,
}: RegisteredTeamsDirectoryProps) {
  const [activeFilter, setActiveFilter] = useState<PublicFilter>("All");

  const anyStageLocked =
    settings.stage1Locked || settings.stage2Locked || settings.stage3Locked;

  const filterTabs: PublicFilter[] = ["All"];
  if (settings.stage1Locked) filterTabs.push("Round 1 Cleared");
  if (settings.stage2Locked) filterTabs.push("Round 2 Cleared");
  if (settings.stage3Locked) filterTabs.push("Finalists");
  if (anyStageLocked) filterTabs.push("Not Selected");

  const effectiveFilter = filterTabs.includes(activeFilter)
    ? activeFilter
    : "All";

  const teamsWithMeta = teams.map((team) => ({
    team,
    outcome: getTeamPublicOutcome(team, settings),
  }));

  const r1ClearedCount = teamsWithMeta.filter((x) => x.outcome.r1Cleared).length;
  const r2ClearedCount = teamsWithMeta.filter((x) => x.outcome.r2Cleared).length;
  const r3FinalistCount = teamsWithMeta.filter((x) => x.outcome.r3Finalist).length;

  const filteredTeams = teamsWithMeta.filter(({ outcome }) => {
    if (effectiveFilter === "All") return true;
    if (effectiveFilter === "Round 1 Cleared") return outcome.r1Cleared;
    if (effectiveFilter === "Round 2 Cleared") return outcome.r2Cleared;
    if (effectiveFilter === "Finalists") return outcome.r3Finalist;
    if (effectiveFilter === "Not Selected") return outcome.eliminated;
    return true;
  });

  const winnerTeams = settings.winnersLocked
    ? teams
        .filter(
          (t) =>
            t.winnerRank === 1 || t.winnerRank === 2 || t.winnerRank === 3
        )
        .sort((a, b) => (a.winnerRank ?? 99) - (b.winnerRank ?? 99))
    : [];

  return (
    <section aria-labelledby="directory-heading" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="directory-heading"
          className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
        >
          Registered Teams
        </h2>

        <div className="inline-flex items-center gap-2 self-start rounded-lg border border-white/[0.08] bg-[#0B0B0F]/75 px-3.5 py-2 text-xs text-zinc-400 backdrop-blur-md sm:self-auto sm:text-sm">
          <span>Total Teams Registered:</span>
          <span className="font-mono font-semibold text-[#F7931A]">
            {isHydrated ? teams.length : 0}
          </span>
        </div>
      </div>

      {/* Winners Podium */}
      {isHydrated && settings.winnersLocked && winnerTeams.length > 0 && (
        <div className="space-y-3 rounded-xl border border-[#F7931A]/30 bg-[#0B0B0F]/80 p-5 backdrop-blur-md sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#FF9F1C]">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Official Hackathon Winners</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {winnerTeams.map((winner) => {
              const rankText =
                winner.winnerRank === 1
                  ? "1st Place Winner"
                  : winner.winnerRank === 2
                    ? "2nd Place"
                    : "3rd Place";

              return (
                <div
                  key={winner.id}
                  className={`rounded-xl border p-4 ${
                    winner.winnerRank === 1
                      ? "border-[#F7931A]/50 bg-[#F7931A]/10"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <p className="font-mono text-xs font-semibold text-[#F7931A]">
                    {rankText}
                  </p>
                  <p className="mt-1 truncate text-base font-semibold text-white">
                    {winner.teamName}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {winner.problemTrack}
                  </p>
                  {winner.projectTitle && (
                    <p className="mt-2 truncate text-xs text-zinc-300">
                      Project: {winner.projectTitle}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Stage Summary Counters & Progressive Public Filter Tabs */}
      {isHydrated && anyStageLocked && (
        <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {settings.stage1Locked && (
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-300">
                Round 1 Cleared:{" "}
                <strong className="font-mono text-emerald-300">
                  {r1ClearedCount}
                </strong>
              </span>
            )}
            {settings.stage2Locked && (
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-300">
                Round 2 Cleared:{" "}
                <strong className="font-mono text-emerald-300">
                  {r2ClearedCount}
                </strong>
              </span>
            )}
            {settings.stage3Locked && (
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-300">
                Finalists:{" "}
                <strong className="font-mono text-[#FF9F1C]">
                  {r3FinalistCount}
                </strong>
              </span>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter registered teams by round outcome"
            className="flex flex-wrap gap-1 rounded-lg border border-white/10 bg-black/40 p-1"
          >
            {filterTabs.map((tab) => {
              const active = effectiveFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab)}
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#F7931A] text-[#040406]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!isHydrated ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-8 text-center text-sm text-zinc-400 backdrop-blur-md">
          Loading registered teams...
        </div>
      ) : filteredTeams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 bg-[#0B0B0F]/60 p-10 text-center">
          <p className="text-sm font-medium text-zinc-200 sm:text-base">
            {teams.length === 0
              ? "No teams registered yet."
              : "No teams match this filter."}
          </p>
          {teams.length === 0 && (
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              Submit the form above to add your team.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {filteredTeams.map(({ team, outcome }) => (
              <motion.div
                key={team.id}
                layout
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 26,
                }}
              >
                <TiltCard className="p-4 sm:p-5">
                  <div className="flex h-full min-w-0 flex-col justify-between space-y-4">
                    <div className="min-w-0 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="min-w-0 truncate break-words text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                          {team.teamName}
                        </h3>
                        <span className="shrink-0 font-mono text-xs text-[#F7931A]">
                          {team.teamSize} members
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-zinc-400 sm:text-sm">
                          {team.problemTrack}
                        </span>
                        {outcome.label && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-xs font-medium ${outcome.className}`}
                          >
                            {outcome.label}
                          </span>
                        )}
                      </div>
                    </div>

                    <dl className="min-w-0 space-y-1.5 border-t border-white/[0.08] pt-3 text-xs text-zinc-500 sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="shrink-0">Leader</dt>
                        <dd className="min-w-0 truncate break-words font-medium text-zinc-200">
                          {team.leaderName}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="shrink-0">Email</dt>
                        <dd className="min-w-0 truncate break-all font-mono text-zinc-300">
                          {team.leaderEmail}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
