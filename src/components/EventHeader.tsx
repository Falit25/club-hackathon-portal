"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/Button";

const QUICK_LINKS = [
  {
    href: "/why-join",
    title: "Why Join",
    description: "Prizes, mentorship, and starter kits.",
  },
  {
    href: "/tracks",
    title: "Tracks",
    description: "Five Web3 problem statements.",
  },
  {
    href: "/schedule",
    title: "Schedule",
    description: "24-hour milestone timeline.",
  },
  {
    href: "/register",
    title: "Register",
    description: "Submit your 2–4 member team.",
  },
];

export function EventHeader() {
  return (
    <section className="flex flex-1 flex-col justify-between">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-7"
          >
            <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
              Blockchain Club{" "}
              <span className="text-[#F7931A]">Hackathon</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Dec 19–20, 2026 • Teams of 2–4 builders • On-campus
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/register"
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                Register Team
              </Link>
              <Link
                href="/schedule"
                className={buttonVariants({ variant: "secondary", size: "md" })}
              >
                View Schedule
              </Link>
            </div>
          </motion.div>

          <div
            aria-hidden="true"
            className="hidden h-[320px] lg:col-span-5 lg:block"
          />
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl px-4 pb-10 sm:px-6 sm:pb-14">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-white/[0.08] bg-[#0B0B0F]/80 p-4 backdrop-blur-md transition-colors hover:border-white/20"
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-medium tracking-[-0.01em] text-white">
                  {item.title}
                </span>
                <span
                  aria-hidden="true"
                  className="text-sm text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-[#F7931A]"
                >
                  →
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
