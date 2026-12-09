import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cleanEnvValue } from "@/lib/supabaseAdmin";

export const SESSION_COOKIE_NAME = "bc_portal_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface PortalUserPublic {
  id: string;
  email: string;
  fullName: string | null;
  role: "leader" | "member";
  teamId: string | null;
  passwordSet: boolean;
}

export interface PortalTeamPublic {
  id: string;
  teamName: string;
  problemTrack: string;
  leaderEmail: string;
}

export interface PortalTeammate {
  id: string;
  email: string;
  fullName: string | null;
  role: "leader" | "member";
  passwordSet: boolean;
}

interface SessionPayload {
  userId: string;
  email: string;
  exp: number;
}

function getSessionSecret(): string {
  return (
    cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY) ||
    cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    "bc-vitb-hackathon-dev-secret-2026"
  );
}

export function signSessionToken(userId: string, email: string): string {
  const payload: SessionPayload = {
    userId,
    email,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;

    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(encoded)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;

    if (!parsed.userId || !parsed.email || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string, email: string) {
  const token = signSessionToken(userId, email);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function fetchUserSessionData(
  supabase: SupabaseClient,
  userId: string
): Promise<{
  user: PortalUserPublic | null;
  team: PortalTeamPublic | null;
  teammates: PortalTeammate[];
}> {
  const { data: userRow, error: userErr } = await supabase
    .from("portal_users")
    .select("id, email, full_name, role, team_id, password_set")
    .eq("id", userId)
    .maybeSingle();

  if (userErr || !userRow) {
    return { user: null, team: null, teammates: [] };
  }

  const user: PortalUserPublic = {
    id: userRow.id,
    email: userRow.email,
    fullName: userRow.full_name,
    role: userRow.role,
    teamId: userRow.team_id,
    passwordSet: Boolean(userRow.password_set),
  };

  if (!userRow.team_id) {
    return { user, team: null, teammates: [] };
  }

  const [{ data: teamRow }, { data: teammateRows }] = await Promise.all([
    supabase
      .from("teams")
      .select("id, team_name, problem_track, leader_email")
      .eq("id", userRow.team_id)
      .maybeSingle(),
    supabase
      .from("portal_users")
      .select("id, email, full_name, role, password_set")
      .eq("team_id", userRow.team_id)
      .order("created_at", { ascending: true }),
  ]);

  const team: PortalTeamPublic | null = teamRow
    ? {
        id: teamRow.id,
        teamName: teamRow.team_name,
        problemTrack: teamRow.problem_track,
        leaderEmail: teamRow.leader_email,
      }
    : null;

  const teammates: PortalTeammate[] = (teammateRows ?? []).map((row) => ({
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    passwordSet: Boolean(row.password_set),
  }));

  return { user, team, teammates };
}
