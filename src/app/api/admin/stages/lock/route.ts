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
import { fetchPortalSettings } from "@/lib/portalState";

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return adminUnauthorizedResponse();
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  let body: { stage?: number };
  try {
    body = (await request.json()) as { stage?: number };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const stage = body.stage;
  if (stage !== 1 && stage !== 2 && stage !== 3) {
    return NextResponse.json(
      { error: "Stage must be 1, 2, or 3." },
      { status: 400 }
    );
  }

  const settings = await fetchPortalSettings(supabase);

  if (
    (stage === 1 && settings.stage1Locked) ||
    (stage === 2 && settings.stage2Locked) ||
    (stage === 3 && settings.stage3Locked)
  ) {
    return NextResponse.json(
      { error: `Stage ${stage} is already locked.` },
      { status: 403 }
    );
  }

  if (stage === 2 && !settings.stage1Locked) {
    return NextResponse.json(
      { error: "Stage 1 must be locked before locking Stage 2." },
      { status: 403 }
    );
  }

  if (stage === 3 && !settings.stage2Locked) {
    return NextResponse.json(
      { error: "Stage 2 must be locked before locking Stage 3." },
      { status: 403 }
    );
  }

  let query = supabase
    .from("teams")
    .select("id, stage1_status, stage2_status, stage3_status");

  if (stage === 2) {
    query = query.eq("stage1_status", "passed");
  } else if (stage === 3) {
    query = query.eq("stage2_status", "passed");
  }

  const { data: eligibleTeams, error: teamsErr } = await query;
  if (teamsErr) {
    return supabaseDbErrorResponse("Failed to check eligible teams", teamsErr);
  }

  const pendingTeams = (eligibleTeams ?? []).filter((team) => {
    const val =
      stage === 1
        ? team.stage1_status
        : stage === 2
          ? team.stage2_status
          : team.stage3_status;
    return val !== "passed" && val !== "failed";
  });

  if (pendingTeams.length > 0) {
    return NextResponse.json(
      {
        error: `${pendingTeams.length} eligible team(s) are still pending evaluation in Stage ${stage}. Mark every team Passed or Failed before locking.`,
        pendingCount: pendingTeams.length,
      },
      { status: 400 }
    );
  }

  const lockColumn =
    stage === 1
      ? "stage1_locked"
      : stage === 2
        ? "stage2_locked"
        : "stage3_locked";

  const { error: lockErr } = await supabase
    .from("portal_settings")
    .upsert(
      {
        id: 1,
        [lockColumn]: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

  if (lockErr) {
    return supabaseDbErrorResponse(`Failed to lock Stage ${stage}`, lockErr);
  }

  const updatedSettings = await fetchPortalSettings(supabase);
  return NextResponse.json({ settings: updatedSettings });
}
