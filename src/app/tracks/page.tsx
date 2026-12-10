import Link from "next/link";
import { TechMarquee } from "@/components/TechMarquee";
import { TiltCard } from "@/components/TiltCard";
import { PageTransition } from "@/components/ui/PageTransition";
import { PROBLEM_TRACKS, type ProblemTrack } from "@/types/team";

const TRACK_DESCRIPTIONS: Record<ProblemTrack, string> = {
  "DeFi & Payments":
    "Build decentralized exchanges, lending protocols, or instant stablecoin payment rails.",
  "ZK & Privacy":
    "Create zero-knowledge proofs for private identity, voting, or confidential transfers.",
  "Web3 Gaming":
    "Ship on-chain game mechanics, verifiable randomness, or player-owned asset economies.",
  "AI x Blockchain":
    "Combine autonomous agents, verifiable inference, or decentralized compute with smart contracts.",
  "Open Innovation":
    "Tackle DePIN, tooling, governance, or any original Web3 problem statement.",
};

export default function TracksPage() {
  return (
    <PageTransition className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 sm:space-y-10 sm:px-6 sm:py-16 lg:py-24">
      <h1 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
        Problem Tracks
      </h1>

      <TechMarquee />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROBLEM_TRACKS.map((track) => (
          <TiltCard key={track} className="p-5 sm:p-6">
            <div className="flex h-full flex-col justify-between space-y-5">
              <div className="space-y-2">
                <h2 className="truncate text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                  {track}
                </h2>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {TRACK_DESCRIPTIONS[track]}
                </p>
              </div>

              <Link
                href={`/register?track=${encodeURIComponent(track)}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[#F7931A] transition-colors hover:text-[#FF9F1C]"
              >
                <span>Select Track</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </TiltCard>
        ))}
      </div>
    </PageTransition>
  );
}
