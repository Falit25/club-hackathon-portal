"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { Button, buttonVariants } from "@/components/ui/Button";

export function Navbar() {
  const portalStatus = process.env.NEXT_PUBLIC_PORTAL_STATUS;
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#040406]/80 backdrop-blur-md">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F7931A]/40 bg-[#F7931A]/15">
            <span className="font-mono text-xs font-semibold text-[#F7931A]">
              BC
            </span>
          </div>
          <span className="hidden text-sm font-semibold tracking-[-0.01em] text-white sm:inline">
            Blockchain Club
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          <a
            href="#why-join"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Why Join
          </a>
          <a
            href="#tracks"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Tracks
          </a>
          <a
            href="#schedule"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Schedule
          </a>
          <a
            href="#register"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Register
          </a>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            data-testid="portal-status-badge"
            className="inline-flex items-center gap-2 rounded-full border border-[#F7931A]/30 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-200"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F7931A] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F7931A]" />
            </span>
            <span className="max-w-[130px] truncate sm:max-w-none">
              {portalStatus}
            </span>
          </div>

          {!loading && user ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs sm:inline-flex">
                <span className="font-medium text-zinc-100">
                  {user.fullName || user.email}
                </span>
                <span className="font-mono text-xs text-[#F7931A]">
                  {user.role}
                </span>
              </div>
              <Button variant="secondary" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                Login
              </Link>
              <Link
                href="/signup"
                className={buttonVariants({ variant: "primary", size: "sm" })}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
