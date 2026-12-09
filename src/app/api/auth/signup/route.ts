import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  getSupabaseAdmin,
  supabaseDbErrorResponse,
  supabaseNotConfiguredResponse,
} from "@/lib/supabaseAdmin";
import { fetchUserSessionData, setSessionCookie } from "@/lib/authSession";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SignupBody {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  createTeam?: boolean;
  teamName?: string;
  problemTrack?: string;
  memberEmails?: string[];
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
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const fullName = body.fullName?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const confirmPassword = body.confirmPassword ?? "";
  const createTeam = Boolean(body.createTeam);
  const teamName = body.teamName?.trim() ?? "";
  const problemTrack = body.problemTrack?.trim() || "Open Innovation";
  const rawMemberEmails = Array.isArray(body.memberEmails)
    ? body.memberEmails
    : [];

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

  if (password !== confirmPassword) {
    return NextResponse.json(
      { error: "Passwords do not match." },
      { status: 400 }
    );
  }

  if (createTeam && !teamName) {
    return NextResponse.json(
      { error: "Team name is required when creating a team." },
      { status: 400 }
    );
  }

  const cleanedMembers = Array.from(
    new Set(
      rawMemberEmails
        .map((m) => m.trim().toLowerCase())
        .filter((m) => m.length > 0 && m !== email)
    )
  );

  if (cleanedMembers.length > 5) {
    return NextResponse.json(
      { error: "You can pre-register up to 5 additional team members." },
      { status: 400 }
    );
  }

  for (const memberEmail of cleanedMembers) {
    if (!EMAIL_REGEX.test(memberEmail)) {
      return NextResponse.json(
        { error: `Invalid member email format: ${memberEmail}` },
        { status: 400 }
      );
    }
  }

  // 1. Check if email already exists
  const { data: existingUser, error: lookupError } = await supabase
    .from("portal_users")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (lookupError) {
    return supabaseDbErrorResponse(
      "Failed to check existing account",
      lookupError
    );
  }

  if (existingUser) {
    return NextResponse.json(
      {
        error:
          "An account with this email already exists. Please log in instead.",
      },
      { status: 409 }
    );
  }

  // 2. Hash password & insert leader
  const passwordHash = await bcrypt.hash(password, 10);

  let teamId: string | null = null;
  if (createTeam || cleanedMembers.length > 0) {
    const finalTeamName = teamName || `${fullName.split(" ")[0]}'s Squad`;
    const { data: teamData, error: teamError } = await supabase
      .from("teams")
      .insert({
        team_name: finalTeamName,
        problem_track: problemTrack,
        leader_email: email,
      })
      .select("id")
      .single();

    if (teamError || !teamData) {
      return supabaseDbErrorResponse("Failed to create team record", teamError);
    }
    teamId = teamData.id;
  }

  const { data: insertedLeader, error: leaderError } = await supabase
    .from("portal_users")
    .insert({
      email,
      full_name: fullName,
      role: "leader",
      team_id: teamId,
      password_hash: passwordHash,
      password_set: true,
    })
    .select("id")
    .single();

  if (leaderError || !insertedLeader) {
    return supabaseDbErrorResponse("Failed to create user account", leaderError);
  }

  // 3. Pre-provision unique team member emails (skip any that already exist)
  if (teamId && cleanedMembers.length > 0) {
    const { data: existingMembers } = await supabase
      .from("portal_users")
      .select("email")
      .in("email", cleanedMembers);

    const existingSet = new Set(
      (existingMembers ?? []).map((row) => row.email.toLowerCase())
    );

    const membersToInsert = cleanedMembers
      .filter((memberEmail) => !existingSet.has(memberEmail))
      .map((memberEmail) => ({
        email: memberEmail,
        full_name: null,
        role: "member" as const,
        team_id: teamId,
        password_hash: null,
        password_set: false,
      }));

    if (membersToInsert.length > 0) {
      const { error: membersError } = await supabase
        .from("portal_users")
        .insert(membersToInsert);

      if (membersError) {
        return supabaseDbErrorResponse(
          "Leader created, but failed to pre-register team members",
          membersError
        );
      }
    }
  }

  // 4. Set session cookie and return full session state
  await setSessionCookie(insertedLeader.id, email);
  const sessionData = await fetchUserSessionData(supabase, insertedLeader.id);

  return NextResponse.json(sessionData, { status: 201 });
}
