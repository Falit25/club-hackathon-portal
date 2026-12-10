import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { cleanEnvValue } from "@/lib/supabaseAdmin";

export const ADMIN_SESSION_COOKIE_NAME = "hackathon_admin_session";
const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 hours

interface AdminSessionPayload {
  email: string;
  exp: number;
}

function getAdminSecret(): string {
  return (
    cleanEnvValue(process.env.SESSION_SECRET) ||
    cleanEnvValue(process.env.ADMIN_PASSWORD) ||
    cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY) ||
    "dev-local-admin-fallback-secret"
  );
}

export function getAuthorizedAdminEmails(): string[] {
  const raw = cleanEnvValue(process.env.ADMIN_EMAILS);
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function getAdminConfiguredStatus(): {
  configured: boolean;
  emailCount: number;
} {
  const emails = getAuthorizedAdminEmails();
  const hasPassword = Boolean(process.env.ADMIN_PASSWORD);
  return {
    configured: emails.length > 0 && hasPassword,
    emailCount: emails.length,
  };
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const authorizedEmails = getAuthorizedAdminEmails();
  const configuredPassword = cleanEnvValue(process.env.ADMIN_PASSWORD);

  if (!normalizedEmail || !password || !configuredPassword) {
    return false;
  }

  const emailMatched = authorizedEmails.some((allowed) =>
    constantTimeEquals(normalizedEmail, allowed)
  );
  if (!emailMatched) {
    return false;
  }

  return constantTimeEquals(password, configuredPassword);
}

export function signAdminSessionToken(email: string): string {
  const payload: AdminSessionPayload = {
    email: email.trim().toLowerCase(),
    exp: Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getAdminSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string
): AdminSessionPayload | null {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;

    const expectedSig = crypto
      .createHmac("sha256", getAdminSecret())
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
    ) as AdminSessionPayload;

    if (!parsed.email || Date.now() > parsed.exp) {
      return null;
    }

    const normalized = parsed.email.trim().toLowerCase();
    const stillAuthorized = getAuthorizedAdminEmails().includes(normalized);
    if (!stillAuthorized) {
      return null;
    }

    return { email: normalized, exp: parsed.exp };
  } catch {
    return null;
  }
}

export async function setAdminSessionCookie(email: string) {
  const token = signAdminSessionToken(email);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE_NAME);
}

export async function requireAdminSession(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verifyAdminSessionToken(token);
  if (!payload) return null;

  return { email: payload.email };
}

export function adminUnauthorizedResponse() {
  return NextResponse.json(
    { error: "Admin authentication required." },
    { status: 401 }
  );
}
