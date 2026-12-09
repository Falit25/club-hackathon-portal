"use client";

import React from "react";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/Button";

export function EventHeader() {
  return (
    <section className="relative z-10 border-b border-white/[0.08]">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-7"
          >
            <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
              Blockchain Club{" "}
              <span className="text-[#F7931A]">Hackathon</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              24-hour Web3 build sprint at VIT Bhopal — Dec 19–20, 2026.
            </p>

            <p className="text-xs text-zinc-500 sm:text-sm">
              Dec 19 – Dec 20, 2026 • Teams of 2–4 builders • On-campus
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#register"
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                Register Team
              </a>
              <a
                href="#schedule"
                className={buttonVariants({ variant: "secondary", size: "md" })}
              >
                View Schedule
              </a>
            </div>
          </motion.div>

          <div
            aria-hidden="true"
            className="hidden h-[320px] lg:col-span-5 lg:block"
          />
        </div>
      </div>
    </section>
  );
}
