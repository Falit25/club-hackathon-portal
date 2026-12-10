import { NextResponse } from "next/server";
import {
  getSupabaseAdmin,
  supabaseDbErrorResponse,
  supabaseNotConfiguredResponse,
} from "@/lib/supabaseAdmin";
import { fetchTeamRoster, getAuthenticatedSessionUser } from "@/lib/session";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  const sessionUser = await getAuthenticatedSessionUser(supabase);
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (sessionUser.role !== "leader" || !sessionUser.teamId) {
    return NextResponse.json(
      { error: "Only team leaders can add team members." },
      { status: 403 }
    );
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
      { error: "Please enter a valid teammate email address." },
      { status: 400 }
    );
  }
  if (email === sessionUser.email.toLowerCase()) {
    return NextResponse.json(
      { error: "You are already the leader of this team." },
      { status: 400 }
    );
  }

  const [{ data: teamRow, error: teamErr }, currentRoster] = await Promise.all(
    [
      supabase
        .from("teams")
        .select("id, team_size")
        .eq("id", sessionUser.teamId)
        .maybeSingle(),
      fetchTeamRoster(supabase, sessionUser.teamId),
    ]
  );

  if (teamErr || !teamRow) {
    return supabaseDbErrorResponse("Failed to load team details", teamErr);
  }

  const maxSize = Number(teamRow.team_size) || 2;
  if (currentRoster.length >= maxSize) {
    return NextResponse.json(
      {
        error: `Your team roster is full (${currentRoster.length}/${maxSize} slots filled).`,
      },
      { status: 400 }
    );
  }

  const { data: existingUser, error: lookupErr } = await supabase
    .from("portal_users")
    .select("id, team_id")
    .eq("email", email)
    .maybeSingle();

  if (lookupErr) {
    return supabaseDbErrorResponse("Failed to verify teammate email", lookupErr);
  }

  if (existingUser) {
    if (existingUser.team_id === sessionUser.teamId) {
      return NextResponse.json(
        { error: "This email is already on your team roster." },
        { status: 409 }
      );
    }
    if (existingUser.team_id !== null) {
      return NextResponse.json(
        { error: "This email is already registered with another team." },
        { status: 409 }
      );
    }

    const { error: linkErr } = await supabase
      .from("portal_users")
      .update({ team_id: sessionUser.teamId, role: "member" })
      .eq("id", existingUser.id);

    if (linkErr) {
      return supabaseDbErrorResponse("Failed to add teammate to roster", linkErr);
    }
  } else {
    const { error: insertErr } = await supabase.from("portal_users").insert({
      email,
      full_name: null,
      role: "member",
      team_id: sessionUser.teamId,
      password_hash: null,
      password_set: false,
    });

    if (insertErr) {
      return supabaseDbErrorResponse(
        "Failed to pre-register teammate",
        insertErr
      );
    }
  }

  const roster = await fetchTeamRoster(supabase, sessionUser.teamId);
  return NextResponse.json({ roster }, { status: 201 });
}

export async function DELETE(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  const sessionUser = await getAuthenticatedSessionUser(supabase);
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (sessionUser.role !== "leader" || !sessionUser.teamId) {
    return NextResponse.json(
      { error: "Only team leaders can remove pending teammates." },
      { status: 403 }
    );
  }

  const url = new URL(request.url);
  let memberId = url.searchParams.get("memberId")?.trim() ?? "";

  if (!memberId) {
    try {
      const body = (await request.json()) as { memberId?: string };
      memberId = body.memberId?.trim() ?? "";
    } catch {
      // Ignore empty body
    }
  }

  if (!memberId) {
    return NextResponse.json(
      { error: "Member ID is required." },
      { status: 400 }
    );
  }

  const { data: target, error: targetErr } = await supabase
    .from("portal_users")
    .select("id, role, team_id, password_set, full_name")
    .eq("id", memberId)
    .maybeSingle();

  if (targetErr) {
    return supabaseDbErrorResponse("Failed to look up teammate", targetErr);
  }
  if (!target || target.team_id !== sessionUser.teamId) {
    return NextResponse.json(
      { error: "Teammate not found on your roster." },
      { status: 404 }
    );
  }
  if (target.role !== "member") {
    return NextResponse.json(
      { error: "Cannot remove the team leader." },
      { status: 400 }
    );
  }
  if (target.password_set) {
    return NextResponse.json(
      { error: "Only pending teammates without a password set can be removed." },
      { status: 400 }
    );
  }

  if (!target.full_name) {
    const { error: deleteErr } = await supabase
      .from("portal_users")
      .delete()
      .eq("id", target.id);
    if (deleteErr) {
      return supabaseDbErrorResponse("Failed to remove pending member", deleteErr);
    }
  } else {
    const { error: unlinkErr } = await supabase
      .from("portal_users")
      .update({ team_id: null })
      .eq("id", target.id);
    if (unlinkErr) {
      return supabaseDbErrorResponse("Failed to unlink pending member", unlinkErr);
    }
  }

  const roster = await fetchTeamRoster(supabase, sessionUser.teamId);
  return NextResponse.json({ roster });
}
