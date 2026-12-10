"use client";

import React, { useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import { INPUT_CLASSES } from "@/components/ui/Button";
import {
  PROBLEM_TRACKS,
  type PortalSettings,
  type StageStatus,
} from "@/types/team";

export interface AdminRosterMember {
  id: string;
  email: string;
  fullName: string | null;
  role: "leader" | "member";
  passwordSet: boolean;
}

export interface AdminTeamOverview {
  id: string;
  teamName: string;
  leaderName: string;
  leaderEmail: string;
  teamSize: number;
  problemTrack: string;
  projectTitle: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  stage1Status: StageStatus;
  stage2Status: StageStatus;
  stage3Status: StageStatus;
  winnerRank: number | null;
  createdAt: string;
  roster: AdminRosterMember[];
}

function getAdminTeamStageLabel(
  team: AdminTeamOverview,
  settings: PortalSettings
): { label: string; style: string } {
  if (settings.winnersLocked && team.winnerRank) {
    const rankMap: Record<number, string> = {
      1: "1st Place Winner",
      2: "2nd Place Winner",
      3: "3rd Place Winner",
    };
    return {
      label: rankMap[team.winnerRank] || `Winner #${team.winnerRank}`,
      style: "border-[#F7931A]/40 bg-[#F7931A]/15 text-[#FF9F1C]",
    };
  }
  if (team.stage3Status === "passed") {
    return {
      label: settings.stage3Locked ? "Finalist (Stage 3 Passed)" : "Stage 3 Draft: Pass",
      style: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    };
  }
  if (team.stage3Status === "failed") {
    return {
      label: settings.stage3Locked ? "Eliminated • Stage 3" : "Stage 3 Draft: Fail",
      style: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    };
  }
  if (team.stage2Status === "passed") {
    return {
      label: settings.stage2Locked ? "Stage 2 Cleared" : "Stage 2 Draft: Pass",
      style: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    };
  }
  if (team.stage2Status === "failed") {
    return {
      label: settings.stage2Locked ? "Eliminated • Stage 2" : "Stage 2 Draft: Fail",
      style: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    };
  }
  if (team.stage1Status === "passed") {
    return {
      label: settings.stage1Locked ? "Stage 1 Cleared" : "Stage 1 Draft: Pass",
      style: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    };
  }
  if (team.stage1Status === "failed") {
    return {
      label: settings.stage1Locked ? "Eliminated • Stage 1" : "Stage 1 Draft: Fail",
      style: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    };
  }
  return {
    label: "Registered",
    style: "border-white/15 bg-white/[0.04] text-zinc-300",
  };
}

export function AdminTeamsExplorer({
  teams,
  settings,
}: {
  teams: AdminTeamOverview[];
  settings: PortalSettings;
}) {
  const [search, setSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const normalizedQuery = search.trim().toLowerCase();
  const filteredTeams = teams.filter((team) => {
    const matchesTrack =
      trackFilter === "All" || team.problemTrack === trackFilter;
    if (!matchesTrack) return false;
    if (!normalizedQuery) return true;
    return (
      team.teamName.toLowerCase().includes(normalizedQuery) ||
      team.leaderName.toLowerCase().includes(normalizedQuery) ||
      team.leaderEmail.toLowerCase().includes(normalizedQuery) ||
      (team.projectTitle?.toLowerCase().includes(normalizedQuery) ?? false) ||
      team.roster.some(
        (m) =>
          m.email.toLowerCase().includes(normalizedQuery) ||
          (m.fullName?.toLowerCase().includes(normalizedQuery) ?? false)
      )
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Search teams or participants"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search team, leader, email, or project..."
          className={`${INPUT_CLASSES} sm:flex-1`}
        />
        <select
          aria-label="Filter by problem track"
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value)}
          className={`${INPUT_CLASSES} bg-[#0B0B0F] sm:w-56`}
        >
          <option value="All">All Tracks ({teams.length})</option>
          {PROBLEM_TRACKS.map((track) => (
            <option key={track} value={track}>
              {track}
            </option>
          ))}
        </select>
      </div>

      {filteredTeams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 bg-[#0B0B0F]/60 p-10 text-center text-sm text-zinc-400">
          No teams match your current search or filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTeams.map((team) => {
            const isOpen = expandedId === team.id;
            const stageBadge = getAdminTeamStageLabel(team, settings);

            return (
              <div
                key={team.id}
                className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 backdrop-blur-md"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : team.id)}
                  className="flex w-full flex-col gap-3 p-4 text-left transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-base font-medium text-white">
                        {team.teamName}
                      </span>
                      <span className="rounded-full border border-[#F7931A]/25 bg-[#F7931A]/10 px-2.5 py-0.5 text-xs font-medium text-[#FF9F1C]">
                        {team.problemTrack}
                      </span>
                    </div>
                    <p className="truncate text-xs text-zinc-400 sm:text-sm">
                      Leader: {team.leaderName || "—"} ({team.leaderEmail}) •{" "}
                      {team.roster.length} / {team.teamSize} members joined
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${stageBadge.style}`}
                    >
                      {stageBadge.label}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                        isOpen ? "rotate-180 text-[#F7931A]" : ""
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="space-y-5 border-t border-white/[0.08] bg-black/20 p-4 sm:p-5">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-zinc-500">Project Title</p>
                        <p className="mt-1 text-sm font-medium text-zinc-200">
                          {team.projectTitle || "Not submitted"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-500">GitHub Repo</p>
                        {team.githubUrl ? (
                          <a
                            href={team.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-sm text-[#F7931A] hover:underline"
                          >
                            <span className="truncate max-w-[200px]">
                              Repository
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        ) : (
                          <p className="mt-1 text-sm text-zinc-500">—</p>
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-zinc-500">Live Demo</p>
                        {team.demoUrl ? (
                          <a
                            href={team.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-sm text-[#F7931A] hover:underline"
                          >
                            <span className="truncate max-w-[200px]">Demo</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        ) : (
                          <p className="mt-1 text-sm text-zinc-500">—</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-white/[0.08] pt-4">
                      <p className="text-xs font-medium text-zinc-400">
                        Team Roster ({team.roster.length} / {team.teamSize})
                      </p>
                      {team.roster.length === 0 ? (
                        <p className="text-xs text-zinc-500">
                          No linked user records found.
                        </p>
                      ) : (
                        <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.06] bg-white/[0.02]">
                          {team.roster.map((member) => (
                            <div
                              key={member.id}
                              className="flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">
                                  {member.fullName || "Pending Member"}{" "}
                                  <span className="ml-1 font-mono text-xs text-zinc-400">
                                    ({member.role})
                                  </span>
                                </p>
                                <p className="truncate font-mono text-xs text-zinc-400">
                                  {member.email}
                                </p>
                              </div>
                              <span
                                className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                  member.passwordSet
                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                    : "border-[#F7931A]/30 bg-[#F7931A]/10 text-[#FF9F1C]"
                                }`}
                              >
                                {member.passwordSet
                                  ? "Active"
                                  : "Pending Password"}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
