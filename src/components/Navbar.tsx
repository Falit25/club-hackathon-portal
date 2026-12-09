"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

export function Navbar() {
  const portalStatus = process.env.NEXT_PUBLIC_PORTAL_STATUS;
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#040406]/75 backdrop-blur-2xl">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8"
      >
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7931A]/40 bg-[#F7931A]/15 shadow-[0_0_20px_rgba(247,147,26,0.25)]">
            <span className="font-mono text-sm font-bold text-[#F7931A]">
              BC
            </span>
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white">
              Blockchain Club
            </p>
            <p className="text-[10px] font-semibold tracking-wider text-[#FF9F1C]">
              VIT BHOPAL
            </p>
          </div>
        </Link>

        {/* Quick Nav Links */}
        <div className="hidden items-center gap-6 text-xs font-semibold uppercase tracking-wider text-slate-300 md:flex">
          <a
            href="#why-join"
            className="transition-colors hover:text-[#FF9F1C]"
          >
            Why Join
          </a>
          <a
            href="#tracks"
            className="transition-colors hover:text-[#FF9F1C]"
          >
            Tracks
          </a>
          <a
            href="#schedule"
            className="transition-colors hover:text-[#FF9F1C]"
          >
            Schedule
          </a>
          <a
            href="#register"
            className="transition-colors hover:text-[#FF9F1C]"
          >
            Register
          </a>
        </div>

        {/* Right Actions: Live Status Pill + Auth */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div
            data-testid="portal-status-badge"
            className="inline-flex items-center gap-2 rounded-full border border-[#F7931A]/40 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold text-white shadow-[0_0_18px_rgba(247,147,26,0.18)] sm:px-3.5 sm:text-xs"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F7931A] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF9F1C]" />
            </span>
            <span className="max-w-[130px] truncate sm:max-w-none">
              {portalStatus}
            </span>
          </div>

          {!loading && user ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs sm:inline-flex">
                <span className="font-semibold text-white">
                  {user.fullName || user.email}
                </span>
                <span className="rounded-full border border-[#F7931A]/40 bg-[#F7931A]/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#FF9F1C]">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-400/50 hover:text-rose-200"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#F7931A]/50 hover:text-white"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-gradient-to-r from-[#FF8C1A] to-[#F7931A] px-3.5 py-1.5 text-xs font-bold text-[#040406] shadow-[0_0_16px_rgba(247,147,26,0.35)] transition-transform hover:-translate-y-0.5"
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
