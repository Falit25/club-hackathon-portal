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

interface WinnersBody {
  placements?: {
    first?: string | null;
    second?: string | null;
    third?: string | null;
  };
  lock?: boolean;
}

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return adminUnauthorizedResponse();
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  let body: WinnersBody;
  try {
    body = (await request.json()) as WinnersBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const settings = await fetchPortalSettings(supabase);
  if (!settings.stage3Locked) {
    return NextResponse.json(
      { error: "Stage 3 must be locked before declaring winners." },
      { status: 403 }
    );
  }
  if (settings.winnersLocked) {
    return NextResponse.json(
      { error: "Winners are permanently locked and cannot be modified." },
      { status: 403 }
    );
  }

  const first = body.placements?.first?.trim() || null;
  const second = body.placements?.second?.trim() || null;
  const third = body.placements?.third?.trim() || null;
  const shouldLock = Boolean(body.lock);

  const selectedIds = [first, second, third].filter(
    (id): id is string => Boolean(id)
  );

  if (shouldLock && !first) {
    return NextResponse.json(
      { error: "1st Place (Winner) must be selected before locking winners." },
      { status: 400 }
    );
  }

  if (new Set(selectedIds).size !== selectedIds.length) {
    return NextResponse.json(
      { error: "Each placement (1st, 2nd, 3rd) must be a different team." },
      { status: 400 }
    );
  }

  if (selectedIds.length > 0) {
    const { data: candidateTeams, error: checkErr } = await supabase
      .from("teams")
      .select("id, stage3_status")
      .in("id", selectedIds);

    if (checkErr) {
      return supabaseDbErrorResponse("Failed to verify winner finalists", checkErr);
    }

    const qualifiedMap = new Map(
      (candidateTeams ?? []).map((row) => [row.id, row.stage3_status])
    );

    for (const teamId of selectedIds) {
      const status = qualifiedMap.get(teamId);
      if (!status || status !== "passed") {
        return NextResponse.json(
          {
            error:
              "All selected winners must have passed Stage 3 (Final Pitch & Judging).",
          },
          { status: 400 }
        );
      }
    }
  }

  // Clear previous winner_rank assignments cleanly
  const { error: clearErr } = await supabase
    .from("teams")
    .update({ winner_rank: null })
    .not("winner_rank", "is", null);

  if (clearErr) {
    return supabaseDbErrorResponse("Failed to reset previous winner placements", clearErr);
  }

  const rankEntries: Array<{ id: string; rank: number }> = [];
  if (first) rankEntries.push({ id: first, rank: 1 });
  if (second) rankEntries.push({ id: second, rank: 2 });
  if (third) rankEntries.push({ id: third, rank: 3 });

  for (const entry of rankEntries) {
    const { error: assignErr } = await supabase
      .from("teams")
      .update({ winner_rank: entry.rank })
      .eq("id", entry.id);

    if (assignErr) {
      return supabaseDbErrorResponse(
        `Failed to assign Rank #${entry.rank}`,
        assignErr
      );
    }
  }

  if (shouldLock) {
    const { error: lockErr } = await supabase
      .from("portal_settings")
      .upsert(
        {
          id: 1,
          winners_locked: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (lockErr) {
      return supabaseDbErrorResponse("Failed to lock winners", lockErr);
    }
  }

  const updatedSettings = await fetchPortalSettings(supabase);
  return NextResponse.json({ settings: updatedSettings });
}
