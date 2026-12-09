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

  let body: {
    email?: string;
    fullName?: string;
    newPassword?: string;
    confirmPassword?: string;
  };
  try {
    body = (await request.json()) as {
      email?: string;
      fullName?: string;
      newPassword?: string;
      confirmPassword?: string;
    };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const fullName = body.fullName?.trim() ?? "";
  const newPassword = body.newPassword ?? "";
  const confirmPassword = body.confirmPassword ?? "";

  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  if (newPassword.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters long." },
      { status: 400 }
    );
  }

  if (newPassword !== confirmPassword) {
    return NextResponse.json(
      { error: "Passwords do not match." },
      { status: 400 }
    );
  }

  const { data: user, error: lookupError } = await supabase
    .from("portal_users")
    .select("id, email, full_name, password_set")
    .eq("email", email)
    .maybeSingle();

  if (lookupError) {
    return supabaseDbErrorResponse("Failed to look up user", lookupError);
  }

  if (!user) {
    return NextResponse.json(
      { error: "No account found with this email. Please sign up first." },
      { status: 404 }
    );
  }

  if (user.password_set) {
    return NextResponse.json(
      { error: "Password is already set. Please log in normally." },
      { status: 409 }
    );
  }

  const resolvedName = fullName || user.full_name;
  if (!resolvedName) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  const { error: updateError } = await supabase
    .from("portal_users")
    .update({
      full_name: resolvedName,
      password_hash: passwordHash,
      password_set: true,
    })
    .eq("id", user.id);

  if (updateError) {
    return supabaseDbErrorResponse("Failed to save your password", updateError);
  }

  await setSessionCookie(user.id, user.email);
  const sessionData = await fetchUserSessionData(supabase, user.id);

  return NextResponse.json(sessionData);
}
