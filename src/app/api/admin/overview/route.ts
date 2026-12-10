import { NextResponse } from "next/server";
import {
  adminUnauthorizedResponse,
  requireAdminSession,
} from "@/lib/adminAuth";
import {
  getSupabaseAdmin,
  supabaseDbErrorResponse,
  supabaseNotConfiguredResponse,
} from "@/lib/supabaseAdmin";
import {
  fetchPortalSettings,
  normalizeStageStatus,
} from "@/lib/portalState";

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) {
    return adminUnauthorizedResponse();
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  const [settings, teamsRes, usersRes] = await Promise.all([
    fetchPortalSettings(supabase),
    supabase
      .from("teams")
      .select(
        "id, team_name, leader_name, leader_email, team_size, problem_track, project_title, github_url, demo_url, stage1_status, stage2_status, stage3_status, winner_rank, created_at"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("portal_users")
      .select("id, email, full_name, role, team_id, password_set, created_at")
      .order("created_at", { ascending: true }),
  ]);

  if (teamsRes.error) {
    return supabaseDbErrorResponse("Failed to load teams", teamsRes.error);
  }
  if (usersRes.error) {
    return supabaseDbErrorResponse("Failed to load participants", usersRes.error);
  }

  const usersByTeam = new Map<
    string,
    Array<{
      id: string;
      email: string;
      fullName: string | null;
      role: "leader" | "member";
      passwordSet: boolean;
    }>
  >();

  for (const row of usersRes.data ?? []) {
    if (!row.team_id) continue;
    const list = usersByTeam.get(row.team_id) ?? [];
    list.push({
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      role: row.role === "leader" ? "leader" : "member",
      passwordSet: Boolean(row.password_set),
    });
    usersByTeam.set(row.team_id, list);
  }

  const teams = (teamsRes.data ?? []).map((row) => ({
    id: row.id,
    teamName: row.team_name,
    leaderName: row.leader_name || "",
    leaderEmail: row.leader_email,
    teamSize: Number(row.team_size) || 2,
    problemTrack: row.problem_track,
    projectTitle: row.project_title ?? null,
    githubUrl: row.github_url ?? null,
    demoUrl: row.demo_url ?? null,
    stage1Status: normalizeStageStatus(row.stage1_status),
    stage2Status: normalizeStageStatus(row.stage2_status),
    stage3Status: normalizeStageStatus(row.stage3_status),
    winnerRank: row.winner_rank ?? null,
    createdAt: row.created_at,
    roster: usersByTeam.get(row.id) ?? [],
  }));

  let currentStageLabel = "Stage 1: Mid-Evaluation";
  if (settings.winnersLocked) {
    currentStageLabel = "Winners Published";
  } else if (settings.stage3Locked) {
    currentStageLabel = "Winners Selection";
  } else if (settings.stage2Locked) {
    currentStageLabel = "Stage 3: Final Pitch";
  } else if (settings.stage1Locked) {
    currentStageLabel = "Stage 2: Code Freeze";
  }

  return NextResponse.json({
    adminEmail: admin.email,
    settings,
    teams,
    stats: {
      totalTeams: teams.length,
      totalParticipants: (usersRes.data ?? []).length,
      registrationsOpen: settings.registrationsOpen,
      currentStageLabel,
    },
  });
}
