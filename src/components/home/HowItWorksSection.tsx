import React from "react";
import Link from "next/link";

const STEPS = [
  {
    title: "1. Pick a Track & Form a Team",
    flagship: true,
    bullets: [
      "Form a 2–4 member squad across any branch",
      "Choose from 5 focused Web3 problem tracks",
      "Access starter repositories before kickoff",
    ],
    ctaLabel: "View Tracks",
    ctaHref: "/tracks",
  },
  {
    title: "2. Build With Live Mentors",
    flagship: false,
    bullets: [
      "1-on-1 smart contract and architecture reviews",
      "Midnight checkpoint feedback to unblock teams",
      "RPC nodes, testnets, and API key support",
    ],
    ctaLabel: "View Schedule",
    ctaHref: "/schedule",
  },
  {
    title: "3. Ship & Pitch to Judges",
    flagship: false,
    bullets: [
      "Submit a public GitHub repository and live link",
      "Present a 2-minute live stage demo",
      "Scored on working code, UX, and utility",
    ],
    ctaLabel: "Register Team",
    ctaHref: "/register",
  },
];

export function HowItWorksSection() {
  return (
    <section aria-labelledby="how-it-works-heading" className="space-y-8">
      <div className="space-y-2">
        <h2
          id="how-it-works-heading"
          className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
        >
          How It Works
        </h2>
        <p className="text-sm text-zinc-400 sm:text-base">
          From forming a team to demoing a live product on stage.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {STEPS.map((step) => (
          <div
            key={step.title}
            className={`flex flex-col justify-between rounded-xl border p-5 backdrop-blur-md sm:p-6 ${
              step.flagship
                ? "border-[#F7931A]/30 bg-[#0B0B0F]/75"
                : "border-white/[0.08] bg-[#0B0B0F]/75"
            }`}
          >
            <div className="space-y-4">
              <h3 className="text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                {step.title}
              </h3>

              <ul className="space-y-2.5 text-sm text-zinc-400">
                {step.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F7931A]"
                    />
                    <span className="leading-relaxed">{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-4">
              <Link
                href={step.ctaHref}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F7931A] transition-colors hover:text-[#FF9F1C]"
              >
                <span>{step.ctaLabel}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
