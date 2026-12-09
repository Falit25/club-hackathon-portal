"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthPanel } from "@/components/AuthPanel";
import { SpaceSceneWrapper } from "@/components/SpaceSceneWrapper";

export default function AuthPage() {
  const router = useRouter();

  return (
    <div className="relative min-h-screen flex flex-col bg-[#040406] text-slate-100">
      <SpaceSceneWrapper />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-32 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#F7931A]/12 blur-[140px]" />
        <div className="absolute -bottom-48 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-[#FF6B00]/15 blur-[160px]" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-[#040406]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7931A]/40 bg-[#F7931A]/15 shadow-[0_0_20px_rgba(247,147,26,0.25)]">
              <span className="font-mono text-sm font-bold text-[#F7931A]">
                BC
              </span>
            </div>
            <div className="leading-tight">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white">
                Blockchain Club
              </p>
              <p className="text-[11px] font-medium tracking-wider text-[#FF9F1C]">
                VIT BHOPAL
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#F7931A]/50 hover:text-white"
          >
            ← Back to Portal
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          <AuthPanel onSuccess={() => router.push("/")} />
        </div>
      </main>
    </div>
  );
}
