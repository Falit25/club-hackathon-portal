"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Button, buttonVariants } from "@/components/ui/Button";

const NAV_LINKS = [
  { href: "/why-join", label: "Why Join" },
  { href: "/tracks", label: "Tracks" },
  { href: "/schedule", label: "Schedule" },
  { href: "/register", label: "Register" },
];

export function Navbar() {
  const portalStatus = process.env.NEXT_PUBLIC_PORTAL_STATUS;
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#040406]/80 backdrop-blur-md">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex shrink-0 items-center gap-2.5"
        >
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
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative inline-flex h-9 items-center px-3.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 -bottom-[15px] h-[2px] rounded-full bg-[#F7931A]"
                  />
                )}
              </Link>
            );
          })}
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
            <span className="max-w-[120px] truncate sm:max-w-none">
              {portalStatus}
            </span>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            {!loading && user ? (
              <>
                <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs">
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
              </>
            ) : (
              <>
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
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08] md:hidden"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {mobileOpen ? (
                <path d="M6 6l12 12M6 18L18 6" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#040406]/95 px-4 py-4 backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex h-10 items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-white/[0.06] text-white"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F7931A]" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 border-t border-white/[0.08] pt-4">
            {!loading && user ? (
              <div className="flex items-center justify-between gap-2">
                <div className="truncate text-xs">
                  <span className="font-medium text-zinc-100">
                    {user.fullName || user.email}
                  </span>{" "}
                  <span className="font-mono text-[#F7931A]">{user.role}</span>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={buttonVariants({ variant: "secondary", size: "sm" })}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
