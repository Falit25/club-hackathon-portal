"use client";

import React from "react";
import { motion } from "framer-motion";

export function EventHeader() {
  const portalStatus = process.env.NEXT_PUBLIC_PORTAL_STATUS;

  return (
    <header className="relative z-10 overflow-hidden border-b border-white/10">
      {/* Top Navbar */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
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
        </div>

        {/* Dynamic Environment Status Badge */}
        <div
          data-testid="portal-status-badge"
          className="inline-flex items-center gap-2.5 rounded-full border border-[#F7931A]/40 bg-white/[0.04] px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-xl shadow-[0_0_24px_rgba(247,147,26,0.2)] sm:text-sm"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F7931A] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FF9F1C]" />
          </span>
          <span>{portalStatus}</span>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pb-28 sm:pt-16 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-7 lg:col-span-7"
          >
            {/* Branded Mantra */}
            <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-slate-200 backdrop-blur-xl">
              <span>Decentralise</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#F7931A] shadow-[0_0_8px_#F7931A]" />
              <span>Build</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#F7931A] shadow-[0_0_8px_#F7931A]" />
              <span>Ship</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#F7931A] shadow-[0_0_8px_#F7931A]" />
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-[4rem] lg:leading-[1.06]">
              Blockchain Club{" "}
              <span className="bg-gradient-to-r from-[#FF9F1C] via-[#F7931A] to-[#FF6B00] bg-clip-text text-transparent">
                24-Hour Hackathon
              </span>{" "}
              <span className="text-white/90">2026</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Twenty-four hours of high-velocity Web3 engineering at VIT Bhopal.
              Architect zero-knowledge protocols, DeFi primitives, and AI ×
              on-chain applications from zero to mainnet demo.
            </p>

            {/* Event Metadata Pills */}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 backdrop-blur-xl">
                <span className="font-mono text-xs uppercase tracking-wider text-[#FF9F1C]">
                  Dates
                </span>
                <span className="font-semibold text-white">
                  Dec 19 – Dec 20, 2026
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 backdrop-blur-xl">
                <span className="font-mono text-xs uppercase tracking-wider text-[#FF9F1C]">
                  Squad Size
                </span>
                <span className="font-semibold text-white">2–4 Builders</span>
              </div>
            </div>

            {/* Hero CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#register"
                className="amber-glow-button group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#FF8C1A] to-[#F7931A] px-7 py-3.5 text-sm font-bold text-[#040406] transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>Register Your Squad</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </a>
              <a
                href="#schedule"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xl transition-all duration-300 hover:border-[#F7931A]/50 hover:bg-white/[0.06]"
              >
                Explore Timeline
              </a>
            </div>
          </motion.div>

          {/* Right column reserved for the 3D WebGL Coin */}
          <div
            aria-hidden="true"
            className="hidden h-[340px] lg:col-span-5 lg:block"
          />
        </div>
      </div>
    </header>
  );
}
