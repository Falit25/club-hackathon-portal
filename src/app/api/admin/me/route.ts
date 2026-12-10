import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getAdminConfiguredStatus,
  requireAdminSession,
} from "@/lib/adminAuth";

export async function GET() {
  await cookies();
  const adminStatus = getAdminConfiguredStatus();
  const session = await requireAdminSession();

  if (!session) {
    return NextResponse.json({
      authenticated: false,
      email: null,
      adminConfigured: adminStatus.configured,
    });
  }

  return NextResponse.json({
    authenticated: true,
    email: session.email,
    adminConfigured: adminStatus.configured,
  });
}
