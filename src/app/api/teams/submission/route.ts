import { NextResponse } from "next/server";
import {
  getSupabaseAdmin,
  supabaseDbErrorResponse,
  supabaseNotConfiguredResponse,
} from "@/lib/supabaseAdmin";
import { getAuthenticatedSessionUser } from "@/lib/session";
import { fetchPortalSettings, normalizeStageStatus } from "@/lib/portalState";

function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function PATCH(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  const sessionUser = await getAuthenticatedSessionUser(supabase);
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!sessionUser.teamId) {
    return NextResponse.json(
      { error: "You must belong to a team to submit project links." },
      { status: 400 }
    );
  }

  const [settings, { data: existingTeam, error: teamFetchErr }] =
    await Promise.all([
      fetchPortalSettings(supabase),
      supabase
        .from("teams")
        .select("id, stage1_status, stage2_status, stage3_status")
        .eq("id", sessionUser.teamId)
        .maybeSingle(),
    ]);

  if (teamFetchErr || !existingTeam) {
    return supabaseDbErrorResponse("Failed to load team details", teamFetchErr);
  }

  const eliminatedInLockedStage =
    (settings.stage1Locked && existingTeam.stage1_status === "failed") ||
    (settings.stage2Locked && existingTeam.stage2_status === "failed") ||
    (settings.stage3Locked && existingTeam.stage3_status === "failed");

  if (eliminatedInLockedStage || settings.stage3Locked || settings.winnersLocked) {
    return NextResponse.json(
      { error: "Project submissions are archived and read-only." },
      { status: 403 }
    );
  }

  let body: {
    projectTitle?: string;
    githubUrl?: string;
    demoUrl?: string;
  };
  try {
    body = (await request.json()) as {
      projectTitle?: string;
      githubUrl?: string;
      demoUrl?: string;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const projectTitle = body.projectTitle?.trim() ?? "";
  const githubUrl = body.githubUrl?.trim() ?? "";
  const demoUrl = body.demoUrl?.trim() ?? "";

  if (githubUrl && !isValidHttpsUrl(githubUrl)) {
    return NextResponse.json(
      { error: "GitHub Repository URL must start with https://" },
      { status: 400 }
    );
  }
  if (demoUrl && !isValidHttpsUrl(demoUrl)) {
    return NextResponse.json(
      { error: "Live Demo URL must start with https://" },
      { status: 400 }
    );
  }

  const { data: updatedTeam, error: updateErr } = await supabase
    .from("teams")
    .update({
      project_title: projectTitle || null,
      github_url: githubUrl || null,
      demo_url: demoUrl || null,
    })
    .eq("id", sessionUser.teamId)
    .select(
      "id, team_name, leader_name, leader_email, team_size, problem_track, project_title, github_url, demo_url, stage1_status, stage2_status, stage3_status, winner_rank"
    )
    .single();

  if (updateErr || !updatedTeam) {
    return supabaseDbErrorResponse(
      "Failed to save project submission",
      updateErr
    );
  }

  return NextResponse.json({
    team: {
      id: updatedTeam.id,
      teamName: updatedTeam.team_name,
      leaderName: updatedTeam.leader_name || "",
      leaderEmail: updatedTeam.leader_email,
      teamSize: Number(updatedTeam.team_size) || 2,
      problemTrack: updatedTeam.problem_track,
      projectTitle: updatedTeam.project_title ?? null,
      githubUrl: updatedTeam.github_url ?? null,
      demoUrl: updatedTeam.demo_url ?? null,
      stage1Status: settings.stage1Locked
        ? normalizeStageStatus(updatedTeam.stage1_status)
        : "pending",
      stage2Status: settings.stage2Locked
        ? normalizeStageStatus(updatedTeam.stage2_status)
        : "pending",
      stage3Status: settings.stage3Locked
        ? normalizeStageStatus(updatedTeam.stage3_status)
        : "pending",
      winnerRank: settings.winnersLocked
        ? (updatedTeam.winner_rank ?? null)
        : null,
    },
  });
}
