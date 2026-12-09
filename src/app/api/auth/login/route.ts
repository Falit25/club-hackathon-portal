import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  getSupabaseAdmin,
  supabaseDbErrorResponse,
  supabaseNotConfiguredResponse,
} from "@/lib/supabaseAdmin";
import { fetchUserSessionData, setSessionCookie } from "@/lib/authSession";

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const { data: user, error } = await supabase
    .from("portal_users")
    .select("id, email, password_hash, password_set")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    return supabaseDbErrorResponse("Failed to verify login credentials", error);
  }

  if (!user) {
    return NextResponse.json(
      { error: "No account found with this email. Please sign up first." },
      { status: 404 }
    );
  }

  if (!user.password_set || !user.password_hash) {
    return NextResponse.json(
      {
        error: "Please complete your first-time password setup.",
        needsPasswordSetup: true,
      },
      { status: 403 }
    );
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return NextResponse.json(
      { error: "Incorrect password. Please try again." },
      { status: 401 }
    );
  }

  await setSessionCookie(user.id, user.email);
  const sessionData = await fetchUserSessionData(supabase, user.id);

  return NextResponse.json(sessionData);
}
