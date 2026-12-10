import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function cleanEnvValue(value: string | undefined): string {
  if (!value) return "";
  return value.trim().replace(/^(['"])(.*)\1$/, "$2").trim();
}

export interface SupabaseConfigStatus {
  configured: boolean;
  hasUrl: boolean;
  hasAnonKey: boolean;
  hasServiceRoleKey: boolean;
  resolvedUrl: string | null;
  urlDerivedFromPostgres: boolean;
  issue: string | null;
}

export function resolveSupabaseUrl(rawValue: string): {
  url: string | null;
  derivedFromPostgres: boolean;
  issue: string | null;
} {
  if (!rawValue) {
    return {
      url: null,
      derivedFromPostgres: false,
      issue: "NEXT_PUBLIC_SUPABASE_URL is missing.",
    };
  }

  try {
    const parsed = new URL(rawValue);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return { url: parsed.origin, derivedFromPostgres: false, issue: null };
    }

    if (
      parsed.protocol === "postgresql:" ||
      parsed.protocol === "postgres:"
    ) {
      const dbHostMatch = parsed.hostname.match(
        /^db\.([a-z0-9-]+)\.supabase\.co$/i
      );
      if (dbHostMatch) {
        return {
          url: `https://${dbHostMatch[1]}.supabase.co`,
          derivedFromPostgres: true,
          issue: null,
        };
      }

      const poolerUserMatch = (parsed.username || "").match(
        /^postgres\.([a-z0-9-]+)$/i
      );
      if (poolerUserMatch) {
        return {
          url: `https://${poolerUserMatch[1]}.supabase.co`,
          derivedFromPostgres: true,
          issue: null,
        };
      }

      return {
        url: null,
        derivedFromPostgres: false,
        issue:
          "NEXT_PUBLIC_SUPABASE_URL is set to a Postgres URI instead of the Supabase Project HTTPS URL (https://<project-ref>.supabase.co).",
      };
    }

    return {
      url: null,
      derivedFromPostgres: false,
      issue:
        "NEXT_PUBLIC_SUPABASE_URL must be a valid HTTP/HTTPS Supabase Project URL.",
    };
  } catch {
    return {
      url: null,
      derivedFromPostgres: false,
      issue:
        "NEXT_PUBLIC_SUPABASE_URL is not a valid URL (expected https://<project-ref>.supabase.co).",
    };
  }
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  const rawUrl = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const serviceRoleKey = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);

  const hasUrl = Boolean(rawUrl);
  const hasAnonKey = Boolean(anonKey);
  const hasServiceRoleKey = Boolean(serviceRoleKey);

  const {
    url: resolvedUrl,
    derivedFromPostgres,
    issue: urlIssue,
  } = resolveSupabaseUrl(rawUrl);

  let issue: string | null = null;
  if (!hasUrl || !hasServiceRoleKey || !hasAnonKey) {
    const missing: string[] = [];
    if (!hasUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!hasAnonKey) missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    if (!hasServiceRoleKey) missing.push("SUPABASE_SERVICE_ROLE_KEY");
    issue = `Missing environment variable${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}.`;
  } else if (urlIssue) {
    issue = urlIssue;
  }

  const configured = Boolean(resolvedUrl && hasServiceRoleKey);

  return {
    configured,
    hasUrl,
    hasAnonKey,
    hasServiceRoleKey,
    resolvedUrl,
    urlDerivedFromPostgres: derivedFromPostgres,
    issue: configured ? null : issue,
  };
}

export function isSupabaseConfiguredOnServer(): boolean {
  return getSupabaseConfigStatus().configured;
}

export function isSupabaseConfigured(): boolean {
  return isSupabaseConfiguredOnServer();
}

export function getSupabaseAdmin(): SupabaseClient | null {
  const status = getSupabaseConfigStatus();
  const serviceKey = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!status.configured || !status.resolvedUrl || !serviceKey) {
    return null;
  }

  return createClient(status.resolvedUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function supabaseNotConfiguredResponse() {
  const status = getSupabaseConfigStatus();
  return NextResponse.json(
    {
      error:
        status.issue ||
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.",
      supabaseMissing: true,
      configStatus: {
        hasUrl: status.hasUrl,
        hasAnonKey: status.hasAnonKey,
        hasServiceRoleKey: status.hasServiceRoleKey,
      },
    },
    { status: 503 }
  );
}

export function supabaseDbErrorResponse(
  action: string,
  error: { message?: string; code?: string } | null | undefined
) {
  const rawMessage = error?.message || "Unknown database error.";
  const code = error?.code;
  const missingTable =
    code === "42P01" ||
    code === "PGRST205" ||
    rawMessage.toLowerCase().includes("does not exist") ||
    rawMessage.toLowerCase().includes("schema cache");

  const message = missingTable
    ? `${action}: Database table missing (${rawMessage}). Run supabase/schema.sql in your Supabase SQL Editor.`
    : `${action}: ${rawMessage}`;

  return NextResponse.json(
    {
      error: message,
      dbError: true,
      code: code ?? null,
    },
    { status: 500 }
  );
}
