"use client";

import React from "react";
import { motion } from "framer-motion";

const THEMES = [
  "DeFi",
  "Zero-Knowledge",
  "Smart Contracts",
  "AI × Web3",
  "On-Chain Gaming",
  "DePIN",
];

export function TechMarquee() {
  const repeated = [...THEMES, ...THEMES, ...THEMES];

  return (
    <section
      id="tracks"
      aria-label="Hackathon Themes"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] py-5 backdrop-blur-xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#040406] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#040406] to-transparent"
      />

      <motion.div
        animate={{ x: ["0%", "-33.333%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 22,
        }}
        className="flex w-max items-center gap-8 whitespace-nowrap px-4"
      >
        {repeated.map((theme, idx) => (
          <div key={`${theme}-${idx}`} className="flex items-center gap-8">
            <span className="text-sm font-bold uppercase tracking-[0.22em] text-slate-200 sm:text-base">
              {theme}
            </span>
            <span className="h-2 w-2 rounded-full bg-[#F7931A] shadow-[0_0_10px_#F7931A]" />
          </div>
        ))}
      </motion.div>
    </section>
  );
}
