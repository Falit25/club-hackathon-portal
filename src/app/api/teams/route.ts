import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSupabaseAdmin,
  supabaseDbErrorResponse,
  supabaseNotConfiguredResponse,
} from "@/lib/supabaseAdmin";
import {
  fetchPortalSettings,
  mapPublicTeamRow,
  type RawTeamRow,
} from "@/lib/portalState";
import { DEFAULT_PORTAL_SETTINGS, PROBLEM_TRACKS } from "@/types/team";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  await cookies();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json({
      teams: [],
      settings: DEFAULT_PORTAL_SETTINGS,
      source: "local",
    });
  }

  try {
    const settings = await fetchPortalSettings(supabase);
    const { data, error } = await supabase
      .from("teams")
      .select(
        "id, team_name, leader_name, leader_email, team_size, problem_track, project_title, github_url, demo_url, stage1_status, stage2_status, stage3_status, winner_rank, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({
        teams: [],
        settings,
        source: "local",
        dbIssue: error.message,
      });
    }

    const teams = (data ?? []).map((row) =>
      mapPublicTeamRow(row as RawTeamRow, settings)
    );

    return NextResponse.json({ teams, settings, source: "supabase" });
  } catch {
    return NextResponse.json({
      teams: [],
      settings: DEFAULT_PORTAL_SETTINGS,
      source: "local",
    });
  }
}

interface RegisterTeamBody {
  teamName?: string;
  leaderName?: string;
  leaderEmail?: string;
  teamSize?: number | string;
  problemTrack?: string;
  memberEmails?: string[];
}

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  const settings = await fetchPortalSettings(supabase);
  if (!settings.registrationsOpen) {
    return NextResponse.json(
      {
        error: "Registrations are currently closed.",
        registrationsClosed: true,
      },
      { status: 403 }
    );
  }

  let body: RegisterTeamBody;
  try {
    body = (await request.json()) as RegisterTeamBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const teamName = body.teamName?.trim() ?? "";
  const leaderName = body.leaderName?.trim() ?? "";
  const leaderEmail = body.leaderEmail?.trim().toLowerCase() ?? "";
  const parsedSize = Number(body.teamSize);
  const problemTrack = body.problemTrack?.trim() ?? "";
  const rawMembers = Array.isArray(body.memberEmails) ? body.memberEmails : [];

  const fieldErrors: Record<string, string> = {};

  if (!teamName) {
    fieldErrors.teamName = "Team name is required.";
  }
  if (!leaderName) {
    fieldErrors.leaderName = "Leader name is required.";
  }
  if (!leaderEmail) {
    fieldErrors.leaderEmail = "Leader email is required.";
  } else if (!EMAIL_REGEX.test(leaderEmail)) {
    fieldErrors.leaderEmail = "Please enter a valid email address.";
  }
  if (!Number.isInteger(parsedSize) || parsedSize < 2 || parsedSize > 4) {
    fieldErrors.teamSize = "Team size must be between 2 and 4 members.";
  }
  if (
    !problemTrack ||
    !PROBLEM_TRACKS.includes(problemTrack as (typeof PROBLEM_TRACKS)[number])
  ) {
    fieldErrors.problemTrack = "Please select a valid problem track.";
  }

  const cleanedMembers = Array.from(
    new Set(
      rawMembers
        .map((m) => (typeof m === "string" ? m.trim().toLowerCase() : ""))
        .filter((m) => m.length > 0 && m !== leaderEmail)
    )
  );

  for (const m of cleanedMembers) {
    if (!EMAIL_REGEX.test(m)) {
      fieldErrors.memberEmails = `Invalid teammate email format: ${m}`;
      break;
    }
  }

  if (
    Number.isInteger(parsedSize) &&
    parsedSize >= 2 &&
    parsedSize <= 4 &&
    cleanedMembers.length > parsedSize - 1
  ) {
    fieldErrors.memberEmails = `You can add at most ${
      parsedSize - 1
    } teammate email(s) for a team of ${parsedSize}.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstError = Object.values(fieldErrors)[0];
    return NextResponse.json(
      { error: firstError, fieldErrors },
      { status: 400 }
    );
  }

  const { data: existingLeader, error: leaderLookupError } = await supabase
    .from("portal_users")
    .select("id, full_name, team_id, password_set")
    .eq("email", leaderEmail)
    .maybeSingle();

  if (leaderLookupError) {
    return supabaseDbErrorResponse(
      "Failed to check existing leader registration",
      leaderLookupError
    );
  }

  if (existingLeader && existingLeader.team_id !== null) {
    return NextResponse.json(
      {
        error: "This leader email is already registered with a team.",
        fieldErrors: {
          leaderEmail: "This leader email is already registered with a team.",
        },
      },
      { status: 409 }
    );
  }

  const { data: teamRow, error: teamInsertError } = await supabase
    .from("teams")
    .insert({
      team_name: teamName,
      leader_name: leaderName,
      leader_email: leaderEmail,
      team_size: parsedSize,
      problem_track: problemTrack,
    })
    .select(
      "id, team_name, leader_name, leader_email, team_size, problem_track, project_title, github_url, demo_url, stage1_status, stage2_status, stage3_status, winner_rank, created_at"
    )
    .single();

  if (teamInsertError || !teamRow) {
    return supabaseDbErrorResponse(
      "Failed to save team registration",
      teamInsertError
    );
  }

  let leaderNeedsPasswordSetup = true;
  if (existingLeader) {
    leaderNeedsPasswordSetup = !Boolean(existingLeader.password_set);
    const { error: leaderUpdateError } = await supabase
      .from("portal_users")
      .update({
        team_id: teamRow.id,
        role: "leader",
        full_name: existingLeader.full_name || leaderName,
      })
      .eq("id", existingLeader.id);

    if (leaderUpdateError) {
      return supabaseDbErrorResponse(
        "Team created, but failed to link leader account",
        leaderUpdateError
      );
    }
  } else {
    const { error: leaderInsertError } = await supabase
      .from("portal_users")
      .insert({
        email: leaderEmail,
        full_name: leaderName,
        role: "leader",
        team_id: teamRow.id,
        password_hash: null,
        password_set: false,
      });

    if (leaderInsertError) {
      return supabaseDbErrorResponse(
        "Team created, but failed to provision leader account",
        leaderInsertError
      );
    }
  }

  let provisionedMembersCount = 0;
  const warnings: string[] = [];

  if (cleanedMembers.length > 0) {
    const { data: existingUsers, error: membersLookupErr } = await supabase
      .from("portal_users")
      .select("id, email, team_id")
      .in("email", cleanedMembers);

    if (membersLookupErr) {
      return supabaseDbErrorResponse(
        "Team registered, but failed while looking up teammates",
        membersLookupErr
      );
    }

    const existingMap = new Map(
      (existingUsers ?? []).map((u) => [u.email.toLowerCase(), u])
    );

    const newMemberInserts: Array<{
      email: string;
      full_name: null;
      role: "member";
      team_id: string;
      password_hash: null;
      password_set: false;
    }> = [];

    for (const memberEmail of cleanedMembers) {
      const existing = existingMap.get(memberEmail);
      if (!existing) {
        newMemberInserts.push({
          email: memberEmail,
          full_name: null,
          role: "member",
          team_id: teamRow.id,
          password_hash: null,
          password_set: false,
        });
      } else if (existing.team_id === null) {
        const { error: linkErr } = await supabase
          .from("portal_users")
          .update({ team_id: teamRow.id, role: "member" })
          .eq("id", existing.id);

        if (!linkErr) {
          provisionedMembersCount += 1;
        }
      } else {
        warnings.push(
          `${memberEmail} is already assigned to another team and was skipped.`
        );
      }
    }

    if (newMemberInserts.length > 0) {
      const { error: insertMembersErr } = await supabase
        .from("portal_users")
        .insert(newMemberInserts);

      if (insertMembersErr) {
        return supabaseDbErrorResponse(
          "Team registered, but failed to pre-register teammate emails",
          insertMembersErr
        );
      }
      provisionedMembersCount += newMemberInserts.length;
    }
  }

  const team = mapPublicTeamRow(teamRow as RawTeamRow, settings);

  return NextResponse.json(
    {
      team,
      leaderNeedsPasswordSetup,
      provisionedMembersCount,
      warnings,
    },
    { status: 201 }
  );
}
