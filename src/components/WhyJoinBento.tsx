"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { TiltCard } from "@/components/TiltCard";

function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frameId = 0;
    const duration = 900;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target]);

  return (
    <span ref={ref} className="font-mono">
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

const STATS = [
  { label: "Non-Stop Sprint", target: 24, suffix: " Hours" },
  { label: "Total Prize Pool", target: 50, prefix: "₹", suffix: "K+" },
  { label: "Student Builders", target: 100, suffix: "+" },
  { label: "Innovation Tracks", target: 5, suffix: " Tracks" },
];

const BENTO_CARDS = [
  {
    badge: "01 // SHIP FAST",
    title: "Ship Real Web3 Products in 24 Hours",
    description:
      "Leave with a deployed dApp, verified smart contracts, and a portfolio-grade GitHub repo—not just slide decks.",
    span: "lg:col-span-2",
  },
  {
    badge: "02 // MENTORSHIP",
    title: "1-on-1 Industry Mentorship",
    description:
      "Get direct architecture reviews, Solidity security audits, and pitch feedback from Web3 engineers and founders.",
    span: "lg:col-span-1",
  },
  {
    badge: "03 // REWARDS",
    title: "Bounties, Prizes & Swag",
    description:
      "Compete for track bounties, exclusive Blockchain Club VIT Bhopal merch, and fast-track technical team interviews.",
    span: "lg:col-span-1",
  },
  {
    badge: "04 // NETWORK",
    title: "Find Your Co-Founders & Network",
    description:
      "Collaborate with top builders, UI/UX designers, and protocol researchers across campus and partner Web3 clubs.",
    span: "lg:col-span-1",
  },
  {
    badge: "05 // INCLUSIVE",
    title: "Beginner to Pro Friendly",
    description:
      "Start with curated Hardhat/Foundry & Next.js starter kits, hands-on mini-workshops, and 24/7 live tech support.",
    span: "lg:col-span-1",
  },
];

export function WhyJoinBento() {
  return (
    <section
      id="why-join"
      aria-labelledby="why-join-heading"
      className="space-y-10"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF9F1C]">
            Why Join The Sprint
          </p>
          <h2
            id="why-join-heading"
            className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
          >
            How This Hackathon Helps You
          </h2>
          <p className="max-w-2xl text-sm text-slate-400">
            Designed to turn curious developers into confident Web3 builders in
            one unforgettable weekend.
          </p>
        </div>
      </div>

      {/* Animated Stats Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl"
          >
            <p className="text-2xl font-extrabold text-[#FF9F1C] sm:text-3xl">
              <AnimatedCounter
                target={stat.target}
                prefix={stat.prefix}
                suffix={stat.suffix}
              />
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Interactive Bento Grid */}
      <div
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        style={{ perspective: 1000 }}
      >
        {BENTO_CARDS.map((card, idx) => (
          <motion.div
            key={card.badge}
            initial={{ opacity: 0, y: 24, rotateX: 8 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.5,
              delay: idx * 0.07,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={card.span}
          >
            <TiltCard className="p-6">
              <div className="flex h-full flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <span className="inline-block rounded-full border border-[#F7931A]/35 bg-[#F7931A]/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#FF9F1C]">
                    {card.badge}
                  </span>
                  <h3 className="text-xl font-bold text-white transition-colors group-hover:text-[#FF9F1C]">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {card.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 font-mono text-xs text-slate-400 group-hover:text-[#FF9F1C]">
                  <span>Ready to build</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
