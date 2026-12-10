import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSupabaseAdmin,
  getSupabaseConfigStatus,
} from "@/lib/supabaseAdmin";
import {
  fetchUserSessionData,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/session";
import { fetchPortalSettings } from "@/lib/portalState";
import { DEFAULT_PORTAL_SETTINGS } from "@/types/team";

export async function GET() {
  const cookieStore = await cookies();
  const status = getSupabaseConfigStatus();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json({
      user: null,
      team: null,
      roster: [],
      portalSettings: DEFAULT_PORTAL_SETTINGS,
      supabaseConfigured: status.configured,
      supabaseConfigIssue: status.issue,
    });
  }

  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    const portalSettings = await fetchPortalSettings(supabase);
    return NextResponse.json({
      user: null,
      team: null,
      roster: [],
      portalSettings,
      supabaseConfigured: status.configured,
      supabaseConfigIssue: status.issue,
    });
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    const portalSettings = await fetchPortalSettings(supabase);
    return NextResponse.json({
      user: null,
      team: null,
      roster: [],
      portalSettings,
      supabaseConfigured: status.configured,
      supabaseConfigIssue: status.issue,
    });
  }

  const sessionData = await fetchUserSessionData(supabase, payload.userId);
  return NextResponse.json({
    ...sessionData,
    supabaseConfigured: status.configured,
    supabaseConfigIssue: status.issue,
  });
}
