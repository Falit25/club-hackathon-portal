"use client";

import React, { useState } from "react";
import { ExternalLink, Lock, Trophy } from "lucide-react";
import { Button, INPUT_CLASSES } from "@/components/ui/Button";
import type { PortalSettings, StageStatus } from "@/types/team";
import type { AdminTeamOverview } from "@/components/admin/AdminTeamsExplorer";

type StageTabKey = 1 | 2 | 3 | "winners";

const STAGE_TABS: Array<{ key: StageTabKey; title: string }> = [
  { key: 1, title: "Stage 1: Mid-Evaluation" },
  { key: 2, title: "Stage 2: Code Freeze Shortlist" },
  { key: 3, title: "Stage 3: Final Pitch & Judging" },
  { key: "winners", title: "Declare Winners" },
];

export function AdminStageManager({
  teams,
  settings,
  onReload,
}: {
  teams: AdminTeamOverview[];
  settings: PortalSettings;
  onReload: () => Promise<void>;
}) {
  const [selectedTab, setSelectedTab] = useState<StageTabKey>(() => {
    if (settings.stage3Locked) return "winners";
    if (settings.stage2Locked) return 3;
    if (settings.stage1Locked) return 2;
    return 1;
  });

  const [mutatingTeamId, setMutatingTeamId] = useState<string | null>(null);
  const [lockingStage, setLockingStage] = useState<1 | 2 | 3 | null>(null);
  const [confirmLockStage, setConfirmLockStage] = useState<1 | 2 | 3 | null>(
    null
  );

  const [firstId, setFirstId] = useState<string>(
    () => teams.find((t) => t.winnerRank === 1)?.id ?? ""
  );
  const [secondId, setSecondId] = useState<string>(
    () => teams.find((t) => t.winnerRank === 2)?.id ?? ""
  );
  const [thirdId, setThirdId] = useState<string>(
    () => teams.find((t) => t.winnerRank === 3)?.id ?? ""
  );
  const [savingWinners, setSavingWinners] = useState(false);
  const [confirmLockWinners, setConfirmLockWinners] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<string | null>(null);

  const handleSetStageStatus = async (
    stage: 1 | 2 | 3,
    teamId: string,
    status: "passed" | "failed"
  ) => {
    setActionError(null);
    setActionStatus(null);
    setMutatingTeamId(teamId);

    try {
      const res = await fetch("/api/admin/stages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, teamId, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Failed to update evaluation status.");
        return;
      }
      await onReload();
    } catch {
      setActionError("Network error while saving stage evaluation.");
    } finally {
      setMutatingTeamId(null);
    }
  };

  const handleConfirmLockStage = async () => {
    if (!confirmLockStage) return;
    const targetStage = confirmLockStage;
    setActionError(null);
    setActionStatus(null);
    setLockingStage(targetStage);

    try {
      const res = await fetch("/api/admin/stages/lock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: targetStage }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || `Failed to lock Stage ${targetStage}.`);
        setConfirmLockStage(null);
        return;
      }
      setConfirmLockStage(null);
      await onReload();
      setActionStatus(`Stage ${targetStage} permanently locked and published.`);
      if (targetStage === 1) setSelectedTab(2);
      else if (targetStage === 2) setSelectedTab(3);
      else if (targetStage === 3) setSelectedTab("winners");
    } catch {
      setActionError("Network error while locking stage.");
    } finally {
      setLockingStage(null);
    }
  };

  const handleSaveWinners = async (lock: boolean) => {
    setActionError(null);
    setActionStatus(null);
    setSavingWinners(true);

    try {
      const res = await fetch("/api/admin/winners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          placements: {
            first: firstId || null,
            second: secondId || null,
            third: thirdId || null,
          },
          lock,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Failed to save winner placements.");
        setConfirmLockWinners(false);
        return;
      }
      setConfirmLockWinners(false);
      await onReload();
      setActionStatus(
        lock
          ? "Winners permanently locked and published."
          : "Winner placements saved as draft."
      );
    } catch {
      setActionError("Network error while saving winners.");
    } finally {
      setSavingWinners(false);
    }
  };

  const renderEvaluationStage = (stage: 1 | 2 | 3) => {
    const isUnlocked =
      stage === 1
        ? true
        : stage === 2
          ? settings.stage1Locked
          : settings.stage2Locked;

    const isLocked =
      stage === 1
        ? settings.stage1Locked
        : stage === 2
          ? settings.stage2Locked
          : settings.stage3Locked;

    if (!isUnlocked) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 px-6 py-14 text-center backdrop-blur-md">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-base font-medium text-white">
            Stage {stage} Locked
          </p>
          <p className="text-sm text-zinc-400">
            Lock Stage {stage - 1} to unlock Stage {stage}
          </p>
        </div>
      );
    }

    const eligibleTeams = teams.filter((team) => {
      if (stage === 1) return true;
      if (stage === 2) return team.stage1Status === "passed";
      return team.stage2Status === "passed";
    });

    const getStatus = (team: AdminTeamOverview): StageStatus =>
      stage === 1
        ? team.stage1Status
        : stage === 2
          ? team.stage2Status
          : team.stage3Status;

    const passedCount = eligibleTeams.filter(
      (t) => getStatus(t) === "passed"
    ).length;
    const failedCount = eligibleTeams.filter(
      (t) => getStatus(t) === "failed"
    ).length;
    const pendingCount = eligibleTeams.filter(
      (t) => getStatus(t) === "pending"
    ).length;

    return (
      <div className="space-y-5">
        <div className="flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 text-zinc-200">
              Eligible: <strong className="font-mono">{eligibleTeams.length}</strong>
            </span>
            <span className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-emerald-300">
              Passed: <strong className="font-mono">{passedCount}</strong>
            </span>
            <span className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1 text-rose-300">
              Failed: <strong className="font-mono">{failedCount}</strong>
            </span>
            {!isLocked && (
              <span className="rounded-lg border border-[#F7931A]/30 bg-[#F7931A]/10 px-3 py-1 text-[#FF9F1C]">
                Pending: <strong className="font-mono">{pendingCount}</strong>
              </span>
            )}
          </div>

          {isLocked && (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Locked
            </span>
          )}
        </div>

        {eligibleTeams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#0B0B0F]/60 p-10 text-center text-sm text-zinc-400">
            No eligible teams in Stage {stage}.
          </div>
        ) : (
          <div className="space-y-3">
            {eligibleTeams.map((team) => {
              const status = getStatus(team);
              const busy = mutatingTeamId === team.id;

              return (
                <div
                  key={team.id}
                  className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-base font-medium text-white">
                        {team.teamName}
                      </span>
                      <span className="rounded-full border border-[#F7931A]/25 bg-[#F7931A]/10 px-2.5 py-0.5 text-xs font-medium text-[#FF9F1C]">
                        {team.problemTrack}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                      <span>{team.projectTitle || "No project title"}</span>
                      {team.githubUrl && (
                        <a
                          href={team.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#F7931A] hover:underline"
                        >
                          <span>GitHub</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {team.demoUrl && (
                        <a
                          href={team.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#F7931A] hover:underline"
                        >
                          <span>Demo</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  {isLocked ? (
                    <span
                      className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-medium ${
                        status === "passed"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                      }`}
                    >
                      {status === "passed" ? "Passed" : "Not Selected"}
                    </span>
                  ) : (
                    <div className="inline-flex shrink-0 gap-1.5 rounded-lg border border-white/10 bg-black/40 p-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleSetStageStatus(stage, team.id, "passed")
                        }
                        className={`h-9 rounded-md px-4 text-xs font-medium transition-colors sm:text-sm ${
                          status === "passed"
                            ? "bg-emerald-500 text-[#040406]"
                            : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        Pass
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleSetStageStatus(stage, team.id, "failed")
                        }
                        className={`h-9 rounded-md px-4 text-xs font-medium transition-colors sm:text-sm ${
                          status === "failed"
                            ? "bg-rose-500 text-white"
                            : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        Fail
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!isLocked && (
          <div className="flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="text-xs text-zinc-400 sm:text-sm">
              {pendingCount > 0
                ? `${pendingCount} team(s) still pending evaluation before locking.`
                : `All ${eligibleTeams.length} eligible team(s) evaluated.`}
            </p>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={pendingCount > 0 || lockingStage !== null}
              onClick={() => setConfirmLockStage(stage)}
              className="w-full sm:w-auto"
            >
              Lock Stage {stage}
            </Button>
          </div>
        )}
      </div>
    );
  };

  const renderWinnersSection = () => {
    if (!settings.stage3Locked) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 px-6 py-14 text-center backdrop-blur-md">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-base font-medium text-white">
            Declare Winners Locked
          </p>
          <p className="text-sm text-zinc-400">
            Lock Stage 3 to unlock Declare Winners
          </p>
        </div>
      );
    }

    const stage3Finalists = teams.filter((t) => t.stage3Status === "passed");
    const published1 = teams.find((t) => t.winnerRank === 1);
    const published2 = teams.find((t) => t.winnerRank === 2);
    const published3 = teams.find((t) => t.winnerRank === 3);

    if (settings.winnersLocked) {
      const podium = [
        { rank: "1st Place Winner", team: published1 },
        { rank: "2nd Place", team: published2 },
        { rank: "3rd Place", team: published3 },
      ].filter((item) => Boolean(item.team));

      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:p-5">
            <div className="flex items-center gap-2.5 text-sm font-medium text-white">
              <Trophy className="h-4 w-4 text-[#F7931A]" />
              <span>Official Winners Published</span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Locked
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {podium.map((entry) => (
              <div
                key={entry.rank}
                className="space-y-2 rounded-xl border border-[#F7931A]/35 bg-[#0B0B0F]/80 p-5 backdrop-blur-md"
              >
                <p className="font-mono text-xs font-semibold text-[#F7931A]">
                  {entry.rank}
                </p>
                <p className="truncate text-base font-semibold text-white">
                  {entry.team?.teamName}
                </p>
                <p className="text-xs text-zinc-400">
                  {entry.team?.problemTrack}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-5 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md sm:p-6">
        <div className="space-y-1">
          <h3 className="text-base font-medium text-white sm:text-lg">
            Select Finalists for Podium
          </h3>
          <p className="text-xs text-zinc-400 sm:text-sm">
            Only teams that cleared Stage 3 ({stage3Finalists.length} finalists)
            can be selected.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="winner-first"
              className="block text-sm font-medium text-zinc-200"
            >
              1st Place (Winner)
            </label>
            <select
              id="winner-first"
              value={firstId}
              onChange={(e) => setFirstId(e.target.value)}
              className={`${INPUT_CLASSES} bg-[#0B0B0F]`}
            >
              <option value="">Select 1st Place</option>
              {stage3Finalists.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.teamName} ({t.problemTrack})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="winner-second"
              className="block text-sm font-medium text-zinc-200"
            >
              2nd Place
            </label>
            <select
              id="winner-second"
              value={secondId}
              onChange={(e) => setSecondId(e.target.value)}
              className={`${INPUT_CLASSES} bg-[#0B0B0F]`}
            >
              <option value="">Select 2nd Place (Optional)</option>
              {stage3Finalists.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.teamName} ({t.problemTrack})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="winner-third"
              className="block text-sm font-medium text-zinc-200"
            >
              3rd Place
            </label>
            <select
              id="winner-third"
              value={thirdId}
              onChange={(e) => setThirdId(e.target.value)}
              className={`${INPUT_CLASSES} bg-[#0B0B0F]`}
            >
              <option value="">Select 3rd Place (Optional)</option>
              {stage3Finalists.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.teamName} ({t.problemTrack})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={savingWinners}
            onClick={() => handleSaveWinners(false)}
            className="w-full sm:w-auto"
          >
            Save Draft
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!firstId || savingWinners}
            onClick={() => setConfirmLockWinners(true)}
            className="w-full sm:w-auto"
          >
            Lock &amp; Publish Winners
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {STAGE_TABS.map((tab) => {
          const isSelected = selectedTab === tab.key;
          const locked =
            (tab.key === 1 && settings.stage1Locked) ||
            (tab.key === 2 && settings.stage2Locked) ||
            (tab.key === 3 && settings.stage3Locked) ||
            (tab.key === "winners" && settings.winnersLocked);
          const gated =
            (tab.key === 2 && !settings.stage1Locked) ||
            (tab.key === 3 && !settings.stage2Locked) ||
            (tab.key === "winners" && !settings.stage3Locked);

          return (
            <button
              key={String(tab.key)}
              type="button"
              onClick={() => {
                setSelectedTab(tab.key);
                setActionError(null);
              }}
              className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors sm:text-sm ${
                isSelected
                  ? "border-[#F7931A] bg-[#F7931A]/15 text-white"
                  : "border-white/[0.08] bg-[#0B0B0F]/75 text-zinc-400 hover:border-white/20 hover:text-zinc-200"
              }`}
            >
              <span className="truncate">{tab.title}</span>
              {locked && (
                <span className="shrink-0 font-mono text-xs text-emerald-300">
                  Locked
                </span>
              )}
              {!locked && gated && (
                <Lock className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              )}
            </button>
          );
        })}
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300 sm:text-sm"
        >
          {actionError}
        </div>
      )}

      {actionStatus && (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300 sm:text-sm"
        >
          {actionStatus}
        </div>
      )}

      {selectedTab === "winners"
        ? renderWinnersSection()
        : renderEvaluationStage(selectedTab)}

      {/* Stage Permanent Lock Modal */}
      {confirmLockStage !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md space-y-4 rounded-xl border border-white/15 bg-[#0B0B0F] p-6">
            <h3 className="text-lg font-semibold text-white">
              Lock Stage {confirmLockStage}?
            </h3>
            <p className="text-sm leading-relaxed text-zinc-300">
              Locking Stage {confirmLockStage} is permanent and cannot be
              undone. Results will immediately become public and{" "}
              {confirmLockStage < 3
                ? `Stage ${confirmLockStage + 1} will unlock.`
                : "Declare Winners will unlock."}
            </p>
            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setConfirmLockStage(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                disabled={lockingStage !== null}
                onClick={handleConfirmLockStage}
              >
                {lockingStage !== null
                  ? "Locking..."
                  : `Lock Stage ${confirmLockStage}`}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Winners Permanent Lock Modal */}
      {confirmLockWinners && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md space-y-4 rounded-xl border border-white/15 bg-[#0B0B0F] p-6">
            <h3 className="text-lg font-semibold text-white">
              Lock &amp; Publish Winners?
            </h3>
            <p className="text-sm leading-relaxed text-zinc-300">
              Locking winners is permanent and cannot be undone. 1st, 2nd, and
              3rd Place placements will immediately become public on the portal.
            </p>
            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setConfirmLockWinners(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                disabled={savingWinners}
                onClick={() => handleSaveWinners(true)}
              >
                {savingWinners ? "Publishing..." : "Lock & Publish"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
