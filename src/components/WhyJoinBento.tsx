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
    const duration = 800;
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
  { label: "Build Sprint", target: 24, suffix: "h" },
  { label: "Prize Pool", target: 50, prefix: "₹", suffix: "K+" },
  { label: "Builders", target: 100, suffix: "+" },
  { label: "Tracks", target: 5, suffix: "" },
];

const BENTO_CARDS = [
  {
    title: "Ship a Working dApp",
    description:
      "Build and deploy a live Web3 product and repository in 24 hours.",
    span: "lg:col-span-2",
  },
  {
    title: "1-on-1 Mentorship",
    description:
      "Get direct architecture and smart contract reviews from Web3 engineers.",
    span: "lg:col-span-1",
  },
  {
    title: "Track Prizes & Bounties",
    description:
      "Compete for cash prizes, club merch, and technical interviews.",
    span: "lg:col-span-1",
  },
  {
    title: "Find Co-Founders",
    description:
      "Collaborate with campus developers, designers, and protocol researchers.",
    span: "lg:col-span-1",
  },
  {
    title: "Starter Kits & Workshops",
    description:
      "Use Hardhat, Foundry, and Next.js templates with live mentor support.",
    span: "lg:col-span-1",
  },
];

export function WhyJoinBento() {
  return (
    <section
      id="why-join"
      aria-labelledby="why-join-heading"
      className="space-y-8"
    >
      <h2
        id="why-join-heading"
        className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
      >
        Why Join
      </h2>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: idx * 0.05 }}
            className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:p-5"
          >
            <p className="text-2xl font-semibold tracking-[-0.02em] text-[#F7931A] sm:text-3xl">
              <AnimatedCounter
                target={stat.target}
                prefix={stat.prefix}
                suffix={stat.suffix}
              />
            </p>
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        style={{ perspective: 1000 }}
      >
        {BENTO_CARDS.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: idx * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={card.span}
          >
            <TiltCard className="p-5 sm:p-6">
              <div className="space-y-2">
                <h3 className="text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                  {card.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
                  {card.description}
                </p>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
