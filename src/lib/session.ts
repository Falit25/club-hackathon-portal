import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cleanEnvValue } from "@/lib/supabaseAdmin";
import {
  fetchPortalSettings,
  normalizeStageStatus,
} from "@/lib/portalState";
import { DEFAULT_PORTAL_SETTINGS, type PortalSettings, type StageStatus } from "@/types/team";

export const SESSION_COOKIE_NAME = "hackathon_session";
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
  leaderName: string;
  leaderEmail: string;
  teamSize: number;
  problemTrack: string;
  projectTitle: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  stage1Status: StageStatus;
  stage2Status: StageStatus;
  stage3Status: StageStatus;
  winnerRank: number | null;
}

export interface PortalRosterMember {
  id: string;
  email: string;
  fullName: string | null;
  role: "leader" | "member";
  passwordSet: boolean;
}

export interface SessionData {
  user: PortalUserPublic | null;
  team: PortalTeamPublic | null;
  roster: PortalRosterMember[];
  portalSettings: PortalSettings;
}

interface SessionPayload {
  userId: string;
  email: string;
  exp: number;
}

function getSessionSecret(): string {
  return (
    cleanEnvValue(process.env.SESSION_SECRET) ||
    cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY) ||
    "dev-local-fallback-secret"
  );
}

export function signSessionToken(userId: string, email: string): string {
  const payload: SessionPayload = {
    userId,
    email: email.trim().toLowerCase(),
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

export async function getAuthenticatedSessionUser(
  supabase: SupabaseClient
): Promise<PortalUserPublic | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verifySessionToken(token);
  if (!payload) return null;

  const { data: userRow, error } = await supabase
    .from("portal_users")
    .select("id, email, full_name, role, team_id, password_set")
    .eq("id", payload.userId)
    .maybeSingle();

  if (error || !userRow) return null;

  return {
    id: userRow.id,
    email: userRow.email,
    fullName: userRow.full_name,
    role: userRow.role === "leader" ? "leader" : "member",
    teamId: userRow.team_id,
    passwordSet: Boolean(userRow.password_set),
  };
}

export async function fetchTeamRoster(
  supabase: SupabaseClient,
  teamId: string
): Promise<PortalRosterMember[]> {
  const { data: rows } = await supabase
    .from("portal_users")
    .select("id, email, full_name, role, password_set")
    .eq("team_id", teamId)
    .order("created_at", { ascending: true });

  return (rows ?? []).map((row) => ({
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role === "leader" ? "leader" : "member",
    passwordSet: Boolean(row.password_set),
  }));
}

export async function fetchUserSessionData(
  supabase: SupabaseClient,
  userId: string
): Promise<SessionData> {
  const portalSettings = await fetchPortalSettings(supabase);

  const { data: userRow, error: userErr } = await supabase
    .from("portal_users")
    .select("id, email, full_name, role, team_id, password_set")
    .eq("id", userId)
    .maybeSingle();

  if (userErr || !userRow) {
    return {
      user: null,
      team: null,
      roster: [],
      portalSettings: portalSettings ?? DEFAULT_PORTAL_SETTINGS,
    };
  }

  const user: PortalUserPublic = {
    id: userRow.id,
    email: userRow.email,
    fullName: userRow.full_name,
    role: userRow.role === "leader" ? "leader" : "member",
    teamId: userRow.team_id,
    passwordSet: Boolean(userRow.password_set),
  };

  if (!userRow.team_id) {
    return { user, team: null, roster: [], portalSettings };
  }

  const [{ data: teamRow }, roster] = await Promise.all([
    supabase
      .from("teams")
      .select(
        "id, team_name, leader_name, leader_email, team_size, problem_track, project_title, github_url, demo_url, stage1_status, stage2_status, stage3_status, winner_rank"
      )
      .eq("id", userRow.team_id)
      .maybeSingle(),
    fetchTeamRoster(supabase, userRow.team_id),
  ]);

  const team: PortalTeamPublic | null = teamRow
    ? {
        id: teamRow.id,
        teamName: teamRow.team_name,
        leaderName: teamRow.leader_name || "",
        leaderEmail: teamRow.leader_email,
        teamSize: Number(teamRow.team_size) || 2,
        problemTrack: teamRow.problem_track,
        projectTitle: teamRow.project_title ?? null,
        githubUrl: teamRow.github_url ?? null,
        demoUrl: teamRow.demo_url ?? null,
        stage1Status: portalSettings.stage1Locked
          ? normalizeStageStatus(teamRow.stage1_status)
          : "pending",
        stage2Status: portalSettings.stage2Locked
          ? normalizeStageStatus(teamRow.stage2_status)
          : "pending",
        stage3Status: portalSettings.stage3Locked
          ? normalizeStageStatus(teamRow.stage3_status)
          : "pending",
        winnerRank: portalSettings.winnersLocked
          ? (teamRow.winner_rank ?? null)
          : null,
      }
    : null;

  return { user, team, roster, portalSettings };
}
