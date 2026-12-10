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
      aria-label="Hackathon Tracks"
      className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0B0F]/80 py-4 backdrop-blur-md"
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
          duration: 24,
        }}
        className="flex w-max items-center gap-8 whitespace-nowrap px-4"
      >
        {repeated.map((theme, idx) => (
          <div key={`${theme}-${idx}`} className="flex items-center gap-8">
            <span className="text-sm font-medium text-zinc-300">{theme}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#F7931A]" />
          </div>
        ))}
      </motion.div>
    </section>
  );
}
