"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

interface StatItem {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

const IMPACT_STATS: StatItem[] = [
  { value: 24, suffix: " Hours", label: "Non-stop build sprint" },
  { value: 50, prefix: "₹", suffix: "K+", label: "Prize pool & bounties" },
  { value: 100, suffix: "+", label: "Campus builders" },
  { value: 5, suffix: " Tracks", label: "Web3 problem statements" },
  { value: 15, suffix: "+", label: "Industry & club mentors" },
];

function CountUpNumber({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let rafId = 0;
    const duration = 850;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return (
    <span ref={ref} className="font-mono">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function ImpactStatsStrip() {
  return (
    <section aria-label="Hackathon impact numbers">
      <div className="grid grid-cols-2 rounded-2xl border border-white/[0.08] bg-[#0B0B0F]/75 backdrop-blur-md sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-white/[0.08]">
        {IMPACT_STATS.map((stat, idx) => (
          <div
            key={stat.label}
            className={`p-4 sm:p-6 ${
              idx === IMPACT_STATS.length - 1
                ? "col-span-2 border-t border-white/[0.08] text-center sm:col-span-1 sm:border-t-0 sm:text-left"
                : ""
            }`}
          >
            <p className="text-2xl font-semibold tracking-[-0.02em] text-[#F7931A] sm:text-3xl">
              <CountUpNumber
                value={stat.value}
                prefix={stat.prefix}
                suffix={stat.suffix}
              />
            </p>
            <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
