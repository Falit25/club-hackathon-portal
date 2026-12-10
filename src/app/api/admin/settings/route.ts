import { NextResponse } from "next/server";
import {
  adminUnauthorizedResponse,
  requireAdminSession,
} from "@/lib/adminAuth";
import {
  getSupabaseAdmin,
  supabaseDbErrorResponse,
  supabaseNotConfiguredResponse,
} from "@/lib/supabaseAdmin";
import { fetchPortalSettings } from "@/lib/portalState";

export async function PATCH(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return adminUnauthorizedResponse();
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return supabaseNotConfiguredResponse();
  }

  let body: {
    registrationsOpen?: boolean;
    hackathonStartAt?: string;
  };
  try {
    body = (await request.json()) as {
      registrationsOpen?: boolean;
      hackathonStartAt?: string;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const updates: {
    id: number;
    registrations_open?: boolean;
    hackathon_start_at?: string;
    updated_at: string;
  } = {
    id: 1,
    updated_at: new Date().toISOString(),
  };

  if (typeof body.registrationsOpen === "boolean") {
    updates.registrations_open = body.registrationsOpen;
  }

  if (typeof body.hackathonStartAt === "string") {
    const trimmed = body.hackathonStartAt.trim();
    const parsedDate = Date.parse(trimmed);
    if (!trimmed || Number.isNaN(parsedDate)) {
      return NextResponse.json(
        { error: "Please provide a valid hackathon start date and time." },
        { status: 400 }
      );
    }
    updates.hackathon_start_at = new Date(parsedDate).toISOString();
  }

  if (
    updates.registrations_open === undefined &&
    updates.hackathon_start_at === undefined
  ) {
    return NextResponse.json(
      { error: "No settings fields provided to update." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("portal_settings")
    .upsert(updates, { onConflict: "id" });

  if (error) {
    return supabaseDbErrorResponse("Failed to update portal settings", error);
  }

  const settings = await fetchPortalSettings(supabase);
  return NextResponse.json({ settings });
}
