import React from "react";
import Link from "next/link";
import type { ProblemTrack } from "@/types/team";

interface Blueprint {
  title: string;
  track: ProblemTrack;
  description: string;
}

const BLUEPRINTS: Blueprint[] = [
  {
    title: "Campus Micro-Escrow",
    track: "DeFi & Payments",
    description:
      "Smart-contract escrow for freelance student gigs with milestone-based payouts.",
  },
  {
    title: "Anonymous Feedback Box",
    track: "ZK & Privacy",
    description:
      "Zero-knowledge proof voting so only verified VIT students can vote once privately.",
  },
  {
    title: "On-Chain Chess Wager",
    track: "Web3 Gaming",
    description:
      "Gasless move verification with automated prize payouts settled on an L2.",
  },
  {
    title: "Autonomous Bounty Bot",
    track: "AI x Blockchain",
    description:
      "AI agent that verifies merged GitHub pull requests and triggers token payouts.",
  },
  {
    title: "Verifiable Event Badges",
    track: "Open Innovation",
    description:
      "Soulbound attendance credentials verifiable by recruiters in one click.",
  },
  {
    title: "Peer-to-Peer Study Hub",
    track: "DeFi & Payments",
    description:
      "Token-gated course notes and tutoring sessions with instant settlement.",
  },
];

export function ProjectBlueprintsSection() {
  return (
    <section aria-labelledby="blueprints-heading" className="space-y-8">
      <div className="space-y-2">
        <h2
          id="blueprints-heading"
          className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
        >
          What You Can Build
        </h2>
        <p className="text-sm text-zinc-400 sm:text-base">
          Concrete examples of hackathon-scoped prototypes you can realistically
          ship in a weekend.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BLUEPRINTS.map((item) => (
          <div
            key={item.title}
            className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md transition-colors hover:border-white/20 sm:p-6"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="truncate text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                  {item.title}
                </h3>
              </div>

              <span className="inline-block rounded-full border border-[#F7931A]/25 bg-[#F7931A]/10 px-2.5 py-0.5 text-xs font-medium text-[#FF9F1C]">
                {item.track}
              </span>

              <p className="text-sm leading-relaxed text-zinc-400">
                {item.description}
              </p>
            </div>

            <div className="mt-5 border-t border-white/[0.08] pt-4">
              <Link
                href={`/register?track=${encodeURIComponent(item.track)}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F7931A] transition-colors hover:text-[#FF9F1C]"
              >
                <span>Build in this track</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
