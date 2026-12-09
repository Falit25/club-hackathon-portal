import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSupabaseConfigStatus } from "@/lib/supabaseAdmin";

export async function GET() {
  await cookies();
  const status = getSupabaseConfigStatus();

  return NextResponse.json({
    configured: status.configured,
    hasUrl: status.hasUrl,
    hasAnonKey: status.hasAnonKey,
    hasServiceRoleKey: status.hasServiceRoleKey,
    issue: status.issue,
  });
}
