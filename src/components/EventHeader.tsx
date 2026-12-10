"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/Button";

const HERO_SLIDES = [
  {
    pill: "Build. Ship. Pitch.",
    lead: "Blockchain Club",
    accent: "Hackathon",
    description:
      "A 24-hour on-campus buildathon at VIT Bhopal where teams of 2–4 build working dApps, smart contracts, and AI × Web3 tools from scratch.",
  },
  {
    pill: "24 Hours of Web3",
    lead: "24 Hours of",
    accent: "Web3 Code",
    description:
      "Start with curated Hardhat, Foundry, and Next.js templates, debug live with mentors, and ship a working prototype before Sunday noon.",
  },
  {
    pill: "Mentors & Real Prizes",
    lead: "Mentors &",
    accent: "Real Prizes",
    description:
      "Compete across 5 problem tracks for ₹50K+ in prizes, direct architecture reviews from engineers, and spots in club technical cohorts.",
  },
];

export function EventHeader() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const current = HERO_SLIDES[activeSlide];

  return (
    <section
      className="relative border-b border-white/[0.08]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:py-24">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-5 sm:space-y-6 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3 sm:space-y-4"
              >
                <h1 className="text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                  {current.lead}{" "}
                  <span className="text-[#F7931A]">{current.accent}</span>
                </h1>

                <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                  {current.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <p className="text-xs text-zinc-500 sm:text-sm">
              Dec 19–20, 2026 • Teams of 2–4 • Open to all branches
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1 sm:flex sm:flex-wrap sm:items-center">
              <Link
                href="/register"
                className={buttonVariants({
                  variant: "primary",
                  size: "md",
                  className: "w-full sm:w-auto",
                })}
              >
                Register Team
              </Link>
              <Link
                href="/tracks"
                className={buttonVariants({
                  variant: "secondary",
                  size: "md",
                  className: "w-full sm:w-auto",
                })}
              >
                Explore Tracks
              </Link>
            </div>

            <div
              role="tablist"
              aria-label="Hero highlights"
              className="flex flex-wrap items-center gap-2 pt-1 sm:pt-2"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeSlide;
                return (
                  <button
                    key={slide.pill}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveSlide(idx)}
                    className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-[#F7931A]/50 bg-[#F7931A]/15 text-[#FF9F1C]"
                        : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                    }`}
                  >
                    {slide.pill}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="hidden lg:col-span-5 lg:block lg:h-[340px]"
          />
        </div>
      </div>
    </section>
  );
}
