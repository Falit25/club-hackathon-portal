import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabaseAdmin";
import {
  fetchUserSessionData,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/authSession";

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json({
      user: null,
      team: null,
      teammates: [],
      supabaseConfigured,
    });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({
      user: null,
      team: null,
      teammates: [],
      supabaseConfigured,
    });
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    return NextResponse.json({
      user: null,
      team: null,
      teammates: [],
      supabaseConfigured,
    });
  }

  const sessionData = await fetchUserSessionData(supabase, payload.userId);
  return NextResponse.json({
    ...sessionData,
    supabaseConfigured,
  });
}
