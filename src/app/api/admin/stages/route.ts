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

export async function PATCH(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return adminUnauthorizedResponse();
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  let body: {
    stage?: number;
    teamId?: string;
    status?: string;
  };
  try {
    body = (await request.json()) as {
      stage?: number;
      teamId?: string;
      status?: string;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const stage = body.stage;
  const teamId = body.teamId?.trim() ?? "";
  const status = body.status;

  if (stage !== 1 && stage !== 2 && stage !== 3) {
    return NextResponse.json(
      { error: "Stage must be 1, 2, or 3." },
      { status: 400 }
    );
  }
  if (!teamId) {
    return NextResponse.json(
      { error: "Team ID is required." },
      { status: 400 }
    );
  }
  if (status !== "passed" && status !== "failed") {
    return NextResponse.json(
      { error: "Status must be 'passed' or 'failed'." },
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
      { error: `Stage ${stage} is permanently locked and cannot be edited.` },
      { status: 403 }
    );
  }

  if (stage === 2 && !settings.stage1Locked) {
    return NextResponse.json(
      { error: "Stage 1 must be locked before evaluating Stage 2." },
      { status: 403 }
    );
  }

  if (stage === 3 && !settings.stage2Locked) {
    return NextResponse.json(
      { error: "Stage 2 must be locked before evaluating Stage 3." },
      { status: 403 }
    );
  }

  const { data: teamRow, error: teamErr } = await supabase
    .from("teams")
    .select("id, stage1_status, stage2_status")
    .eq("id", teamId)
    .maybeSingle();

  if (teamErr) {
    return supabaseDbErrorResponse("Failed to load team", teamErr);
  }
  if (!teamRow) {
    return NextResponse.json({ error: "Team not found." }, { status: 404 });
  }

  if (stage === 2 && teamRow.stage1_status !== "passed") {
    return NextResponse.json(
      { error: "Only teams that passed Stage 1 can be evaluated in Stage 2." },
      { status: 400 }
    );
  }

  if (stage === 3 && teamRow.stage2_status !== "passed") {
    return NextResponse.json(
      { error: "Only teams that passed Stage 2 can be evaluated in Stage 3." },
      { status: 400 }
    );
  }

  const columnName =
    stage === 1
      ? "stage1_status"
      : stage === 2
        ? "stage2_status"
        : "stage3_status";

  const { error: updateErr } = await supabase
    .from("teams")
    .update({ [columnName]: status })
    .eq("id", teamId);

  if (updateErr) {
    return supabaseDbErrorResponse(
      `Failed to update Stage ${stage} status`,
      updateErr
    );
  }

  return NextResponse.json({ ok: true, teamId, stage, status });
}
