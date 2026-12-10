import { NextResponse } from "next/server";
import {
  getAdminConfiguredStatus,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/adminAuth";

export async function POST(request: Request) {
  const adminStatus = getAdminConfiguredStatus();
  if (!adminStatus.configured) {
    return NextResponse.json(
      {
        error:
          "Admin credentials are not configured on the server. Set ADMIN_EMAILS and ADMIN_PASSWORD in environment variables.",
      },
      { status: 503 }
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Admin email and password are required." },
      { status: 400 }
    );
  }

  if (!verifyAdminCredentials(email, password)) {
    return NextResponse.json(
      { error: "Invalid admin email or password." },
      { status: 401 }
    );
  }

  await setAdminSessionCookie(email);
  return NextResponse.json({ authenticated: true, email });
}
