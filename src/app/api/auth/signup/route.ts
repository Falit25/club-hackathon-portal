import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  getSupabaseAdmin,
  supabaseDbErrorResponse,
  supabaseNotConfiguredResponse,
} from "@/lib/supabaseAdmin";
import { fetchUserSessionData, setSessionCookie } from "@/lib/session";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SignupBody {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  let body: SignupBody;
  try {
    body = (await request.json()) as SignupBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const fullName = body.fullName?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const confirmPassword = body.confirmPassword;

  if (!fullName) {
    return NextResponse.json(
      { error: "Full name is required." },
      { status: 400 }
    );
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters long." },
      { status: 400 }
    );
  }
  if (typeof confirmPassword === "string" && password !== confirmPassword) {
    return NextResponse.json(
      { error: "Passwords do not match." },
      { status: 400 }
    );
  }

  const { data: existingUser, error: lookupError } = await supabase
    .from("portal_users")
    .select("id, role, team_id, password_set")
    .eq("email", email)
    .maybeSingle();

  if (lookupError) {
    return supabaseDbErrorResponse(
      "Failed to check existing account",
      lookupError
    );
  }

  if (existingUser && existingUser.password_set) {
    return NextResponse.json(
      {
        error: "An account with this email already exists. Please log in instead.",
      },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  let userId: string;

  if (existingUser && !existingUser.password_set) {
    // User was pre-registered via /register or by a leader — activate while preserving team_id and role
    const { error: activateErr } = await supabase
      .from("portal_users")
      .update({
        full_name: fullName,
        password_hash: passwordHash,
        password_set: true,
      })
      .eq("id", existingUser.id);

    if (activateErr) {
      return supabaseDbErrorResponse(
        "Failed to activate pre-registered account",
        activateErr
      );
    }
    userId = existingUser.id;
  } else {
    const { data: insertedUser, error: insertError } = await supabase
      .from("portal_users")
      .insert({
        email,
        full_name: fullName,
        role: "member",
        team_id: null,
        password_hash: passwordHash,
        password_set: true,
      })
      .select("id")
      .single();

    if (insertError || !insertedUser) {
      return supabaseDbErrorResponse("Failed to create account", insertError);
    }
    userId = insertedUser.id;
  }

  await setSessionCookie(userId, email);
  const sessionData = await fetchUserSessionData(supabase, userId);

  return NextResponse.json(sessionData, { status: 201 });
}
