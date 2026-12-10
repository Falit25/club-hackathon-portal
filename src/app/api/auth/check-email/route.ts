import { NextResponse } from "next/server";
import {
  getSupabaseAdmin,
  supabaseDbErrorResponse,
  supabaseNotConfiguredResponse,
} from "@/lib/supabaseAdmin";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const { data: user, error } = await supabase
    .from("portal_users")
    .select(
      "id, email, full_name, role, team_id, password_set, teams(team_name, problem_track)"
    )
    .eq("email", email)
    .maybeSingle();

  if (error) {
    return supabaseDbErrorResponse("Failed to check account email", error);
  }

  if (!user) {
    return NextResponse.json({ exists: false });
  }

  const joinedTeam = Array.isArray(user.teams) ? user.teams[0] : user.teams;

  return NextResponse.json({
    exists: true,
    passwordSet: Boolean(user.password_set),
    fullName: user.full_name,
    role: user.role,
    teamName: joinedTeam?.team_name ?? null,
    problemTrack: joinedTeam?.problem_track ?? null,
  });
}
