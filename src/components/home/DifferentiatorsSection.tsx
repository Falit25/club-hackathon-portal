import React from "react";

const DIFFERENTIATORS = [
  {
    number: "01",
    title: "Learn by building, not lectures",
    description:
      "Starter kits and pre-sprint walkthroughs get first-timers deploying their first smart contract in under an hour.",
  },
  {
    number: "02",
    title: "Transparent judging rubric",
    description:
      "Every team sees exact scoring weights (Execution, On-Chain Utility, UX, Pitch) before writing a line of code.",
  },
  {
    number: "03",
    title: "Track-specific mentors",
    description:
      "Get unblocked quickly by mentors matched directly to DeFi, ZK, Gaming, and AI × Web3.",
  },
  {
    number: "04",
    title: "Post-hackathon path",
    description:
      "Top teams are featured in the club showcase and fast-tracked into Blockchain Club technical cohorts.",
  },
];

export function DifferentiatorsSection() {
  return (
    <section aria-labelledby="differentiators-heading" className="space-y-8">
      <div className="grid items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#F7931A] via-[#E07000] to-[#9A3412] p-6 text-white sm:p-8 lg:col-span-5">
          <div className="space-y-4">
            <h2
              id="differentiators-heading"
              className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-3xl"
            >
              24 Hours. Real Code.
            </h2>
            <p className="text-sm leading-relaxed text-white/90 sm:text-base">
              No slide-only pitches. Every team ships a deployable prototype
              alongside mentors who write Solidity contracts and production
              Web3 code.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/25 pt-5 text-xs font-medium text-white/95 sm:text-sm">
            <span>100% Open Source</span>
            <span>Zero Entry Fee</span>
            <span>Beginner Friendly</span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3.5 lg:col-span-7">
          {DIFFERENTIATORS.map((item) => (
            <div
              key={item.number}
              className="flex items-start gap-4 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:p-5"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#F7931A]/30 bg-[#F7931A]/10 font-mono text-xs font-semibold text-[#F7931A]">
                {item.number}
              </span>
              <div className="space-y-1">
                <h3 className="text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
