import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_PORTAL_SETTINGS,
  type PortalSettings,
  type ProblemTrack,
  type StageStatus,
  type TeamRegistration,
} from "@/types/team";

export interface RawTeamRow {
  id: string;
  team_name: string;
  leader_name: string | null;
  leader_email: string;
  team_size: number | null;
  problem_track: string;
  project_title?: string | null;
  github_url?: string | null;
  demo_url?: string | null;
  stage1_status?: string | null;
  stage2_status?: string | null;
  stage3_status?: string | null;
  winner_rank?: number | null;
  created_at: string;
}

export function normalizeStageStatus(value: string | null | undefined): StageStatus {
  if (value === "passed" || value === "failed") return value;
  return "pending";
}

export async function fetchPortalSettings(
  supabase: SupabaseClient | null
): Promise<PortalSettings> {
  if (!supabase) {
    return DEFAULT_PORTAL_SETTINGS;
  }

  try {
    const { data, error } = await supabase
      .from("portal_settings")
      .select(
        "id, registrations_open, hackathon_start_at, stage1_locked, stage2_locked, stage3_locked, winners_locked"
      )
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      return DEFAULT_PORTAL_SETTINGS;
    }

    if (!data) {
      await supabase
        .from("portal_settings")
        .insert({ id: 1 })
        .select("id")
        .maybeSingle();
      return DEFAULT_PORTAL_SETTINGS;
    }

    return {
      registrationsOpen: Boolean(data.registrations_open),
      hackathonStartAt:
        data.hackathon_start_at || DEFAULT_PORTAL_SETTINGS.hackathonStartAt,
      stage1Locked: Boolean(data.stage1_locked),
      stage2Locked: Boolean(data.stage2_locked),
      stage3Locked: Boolean(data.stage3_locked),
      winnersLocked: Boolean(data.winners_locked),
    };
  } catch {
    return DEFAULT_PORTAL_SETTINGS;
  }
}

/**
 * Masks any draft stage statuses/winner placements that have not been locked yet,
 * so unpublished admin edits never leak to public visitors or participant dashboards.
 */
export function mapPublicTeamRow(
  row: RawTeamRow,
  settings: PortalSettings
): TeamRegistration {
  return {
    id: row.id,
    teamName: row.team_name,
    leaderName: row.leader_name || "",
    leaderEmail: row.leader_email,
    teamSize: Number(row.team_size) || 2,
    problemTrack: row.problem_track as ProblemTrack,
    registeredAt: row.created_at,
    projectTitle: row.project_title ?? null,
    githubUrl: row.github_url ?? null,
    demoUrl: row.demo_url ?? null,
    stage1Status: settings.stage1Locked
      ? normalizeStageStatus(row.stage1_status)
      : "pending",
    stage2Status: settings.stage2Locked
      ? normalizeStageStatus(row.stage2_status)
      : "pending",
    stage3Status: settings.stage3Locked
      ? normalizeStageStatus(row.stage3_status)
      : "pending",
    winnerRank: settings.winnersLocked ? (row.winner_rank ?? null) : null,
  };
}
