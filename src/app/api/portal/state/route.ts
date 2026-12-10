import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSupabaseAdmin,
  getSupabaseConfigStatus,
} from "@/lib/supabaseAdmin";
import {
  fetchPortalSettings,
  mapPublicTeamRow,
  type RawTeamRow,
} from "@/lib/portalState";
import { DEFAULT_PORTAL_SETTINGS } from "@/types/team";

export async function GET() {
  await cookies();
  const status = getSupabaseConfigStatus();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json({
      settings: DEFAULT_PORTAL_SETTINGS,
      teams: [],
      supabaseConfigured: status.configured,
    });
  }

  try {
    const settings = await fetchPortalSettings(supabase);
    const { data, error } = await supabase
      .from("teams")
      .select(
        "id, team_name, leader_name, leader_email, team_size, problem_track, project_title, github_url, demo_url, stage1_status, stage2_status, stage3_status, winner_rank, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({
        settings,
        teams: [],
        supabaseConfigured: status.configured,
      });
    }

    const teams = (data ?? []).map((row) =>
      mapPublicTeamRow(row as RawTeamRow, settings)
    );

    return NextResponse.json({
      settings,
      teams,
      supabaseConfigured: status.configured,
    });
  } catch {
    return NextResponse.json({
      settings: DEFAULT_PORTAL_SETTINGS,
      teams: [],
      supabaseConfigured: status.configured,
    });
  }
}
