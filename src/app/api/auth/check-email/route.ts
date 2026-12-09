import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local.",
        supabaseMissing: true,
      },
      { status: 503 }
    );
  }

  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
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
    .select("id, email, full_name, role, team_id, password_set")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Database error while checking email." },
      { status: 500 }
    );
  }

  if (!user) {
    return NextResponse.json(
      { error: "No account found with this email. Please sign up first." },
      { status: 404 }
    );
  }

  let teamName: string | null = null;
  if (user.team_id) {
    const { data: team } = await supabase
      .from("teams")
      .select("team_name")
      .eq("id", user.team_id)
      .maybeSingle();
    teamName = team?.team_name ?? null;
  }

  return NextResponse.json({
    exists: true,
    passwordSet: Boolean(user.password_set),
    fullName: user.full_name,
    teamName,
  });
}
