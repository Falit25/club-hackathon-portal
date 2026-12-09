"use client";

import React from "react";
import Link from "next/link";
import { SpaceSceneWrapper } from "@/components/SpaceSceneWrapper";
import { buttonVariants } from "@/components/ui/Button";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#040406] text-zinc-100">
      <SpaceSceneWrapper />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-32 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#F7931A]/10 blur-[140px]" />
        <div className="absolute -bottom-48 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-[#FF6B00]/10 blur-[160px]" />
      </div>

      <header className="relative z-10 border-b border-white/[0.08] bg-[#040406]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F7931A]/40 bg-[#F7931A]/15">
              <span className="font-mono text-xs font-semibold text-[#F7931A]">
                BC
              </span>
            </div>
            <span className="text-sm font-semibold tracking-[-0.01em] text-white">
              Blockchain Club
            </span>
          </Link>

          <Link
            href="/"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Back to Portal
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">{children}</div>
      </main>
    </div>
  );
}
