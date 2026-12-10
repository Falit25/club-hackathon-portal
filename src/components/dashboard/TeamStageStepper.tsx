"use client";

import React from "react";
import { Check, Trophy, X } from "lucide-react";
import type { PortalTeamPublic } from "@/lib/session";
import type { PortalSettings } from "@/types/team";

type StepVisualState = "completed" | "active" | "eliminated" | "upcoming";

interface StepItem {
  label: string;
  state: StepVisualState;
}

export interface EvaluatedTeamOutcome {
  kind:
    | "winner"
    | "finalist_completed"
    | "eliminated"
    | "stage3_completed_waiting"
    | "selected_stage3"
    | "selected_stage2"
    | "registered_active";
  eliminatedStage?: 1 | 2 | 3;
  eliminatedStageName?: string;
  isArchived: boolean;
  headerBadgeText: string;
  headerBadgeStyle: string;
  steps: StepItem[];
}

export function evaluateTeamOutcome(
  team: PortalTeamPublic,
  settings: PortalSettings
): EvaluatedTeamOutcome {
  const s1 = settings.stage1Locked ? team.stage1Status : "pending";
  const s2 = settings.stage2Locked ? team.stage2Status : "pending";
  const s3 = settings.stage3Locked ? team.stage3Status : "pending";
  const rank = settings.winnersLocked ? team.winnerRank : null;

  const eliminatedAt1 = settings.stage1Locked && s1 === "failed";
  const eliminatedAt2 = settings.stage2Locked && s2 === "failed";
  const eliminatedAt3 = settings.stage3Locked && s3 === "failed";

  const cleared1 = settings.stage1Locked && s1 === "passed";
  const cleared2 = settings.stage2Locked && s2 === "passed";
  const cleared3 = settings.stage3Locked && s3 === "passed";

  const steps: StepItem[] = [
    { label: "Registered", state: "completed" },
    {
      label: "Stage 1 (Mid-Eval)",
      state: cleared1
        ? "completed"
        : eliminatedAt1
          ? "eliminated"
          : "active",
    },
    {
      label: "Stage 2 (Code Freeze)",
      state: cleared2
        ? "completed"
        : eliminatedAt2
          ? "eliminated"
          : cleared1
            ? "active"
            : "upcoming",
    },
    {
      label: "Stage 3 (Final Pitch)",
      state: cleared3
        ? "completed"
        : eliminatedAt3
          ? "eliminated"
          : cleared2
            ? "active"
            : "upcoming",
    },
    {
      label: "Results",
      state:
        settings.winnersLocked && cleared3
          ? "completed"
          : cleared3
            ? "active"
            : "upcoming",
    },
  ];

  if (settings.winnersLocked && (rank === 1 || rank === 2 || rank === 3)) {
    const rankLabel =
      rank === 1 ? "1st Place Winner" : rank === 2 ? "2nd Place" : "3rd Place";
    return {
      kind: "winner",
      isArchived: true,
      headerBadgeText: rankLabel,
      headerBadgeStyle: "border-[#F7931A]/50 bg-[#F7931A]/15 text-[#FF9F1C]",
      steps,
    };
  }

  if (eliminatedAt1) {
    return {
      kind: "eliminated",
      eliminatedStage: 1,
      eliminatedStageName: "Mid-Evaluation",
      isArchived: true,
      headerBadgeText: "Eliminated • Stage 1",
      headerBadgeStyle: "border-rose-500/30 bg-rose-500/10 text-rose-300",
      steps,
    };
  }

  if (eliminatedAt2) {
    return {
      kind: "eliminated",
      eliminatedStage: 2,
      eliminatedStageName: "Code Freeze",
      isArchived: true,
      headerBadgeText: "Eliminated • Stage 2",
      headerBadgeStyle: "border-rose-500/30 bg-rose-500/10 text-rose-300",
      steps,
    };
  }

  if (eliminatedAt3) {
    return {
      kind: "eliminated",
      eliminatedStage: 3,
      eliminatedStageName: "Final Pitch & Judging",
      isArchived: true,
      headerBadgeText: "Eliminated • Stage 3",
      headerBadgeStyle: "border-rose-500/30 bg-rose-500/10 text-rose-300",
      steps,
    };
  }

  if (settings.winnersLocked && cleared3) {
    return {
      kind: "finalist_completed",
      isArchived: true,
      headerBadgeText: "Official Finalist",
      headerBadgeStyle:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      steps,
    };
  }

  if (cleared3) {
    return {
      kind: "stage3_completed_waiting",
      isArchived: true,
      headerBadgeText: "Final Pitch Completed",
      headerBadgeStyle:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      steps,
    };
  }

  if (cleared2) {
    return {
      kind: "selected_stage3",
      isArchived: false,
      headerBadgeText: "Selected for Final Pitch",
      headerBadgeStyle:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      steps,
    };
  }

  if (cleared1) {
    return {
      kind: "selected_stage2",
      isArchived: false,
      headerBadgeText: "Selected for Stage 2",
      headerBadgeStyle:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      steps,
    };
  }

  return {
    kind: "registered_active",
    isArchived: false,
    headerBadgeText: "Confirmed",
    headerBadgeStyle: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    steps,
  };
}

export function TeamStageStepper({ outcome }: { outcome: EvaluatedTeamOutcome }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-2">
        {outcome.steps.map((step, idx) => {
          const isLast = idx === outcome.steps.length - 1;
          return (
            <div key={step.label} className="relative flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
              <div className="flex items-center gap-2 sm:w-full">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium ${
                    step.state === "completed"
                      ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                      : step.state === "active"
                        ? "border-[#F7931A] bg-[#F7931A]/20 text-[#FF9F1C]"
                        : step.state === "eliminated"
                          ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                          : "border-white/10 bg-white/[0.03] text-zinc-500"
                  }`}
                >
                  {step.state === "completed" ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : step.state === "eliminated" ? (
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : isLast && outcome.kind === "winner" ? (
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </span>

                {!isLast && (
                  <div
                    aria-hidden="true"
                    className={`hidden h-[2px] flex-1 sm:block ${
                      step.state === "completed"
                        ? "bg-emerald-500/40"
                        : "bg-white/10"
                    }`}
                  />
                )}
              </div>

              <span
                className={`text-xs font-medium ${
                  step.state === "completed"
                    ? "text-zinc-200"
                    : step.state === "active"
                      ? "text-[#FF9F1C]"
                      : step.state === "eliminated"
                        ? "text-rose-300"
                        : "text-zinc-500"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
