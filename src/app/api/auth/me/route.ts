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
} from "@/lib/authSession";

export async function GET() {
  const cookieStore = await cookies();
  const status = getSupabaseConfigStatus();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json({
      user: null,
      team: null,
      teammates: [],
      supabaseConfigured: status.configured,
      supabaseConfigIssue: status.issue,
    });
  }

  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({
      user: null,
      team: null,
      teammates: [],
      supabaseConfigured: status.configured,
      supabaseConfigIssue: status.issue,
    });
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    return NextResponse.json({
      user: null,
      team: null,
      teammates: [],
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
