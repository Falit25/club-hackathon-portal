import React from "react";
import {
  Bot,
  Coins,
  Database,
  FileCode2,
  Gamepad2,
  Hammer,
  HardDrive,
  KeyRound,
  Layers,
  SearchCheck,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";

interface TechTool {
  title: string;
  description: string;
  Icon: LucideIcon;
}

const ROW_ONE: TechTool[] = [
  {
    title: "Solidity",
    description: "Write and test EVM smart contracts.",
    Icon: FileCode2,
  },
  {
    title: "Foundry & Hardhat",
    description: "Compile, fuzz-test, and deploy contracts fast.",
    Icon: Hammer,
  },
  {
    title: "Wagmi & Viem",
    description: "Connect wallets and read on-chain state in React.",
    Icon: Wallet,
  },
  {
    title: "Layer 2 Rollups",
    description: "Deploy cheap, fast transactions on Base or Polygon.",
    Icon: Layers,
  },
  {
    title: "Zero-Knowledge",
    description: "Prove statements privately using Circom or Noir.",
    Icon: ShieldCheck,
  },
  {
    title: "IPFS & Pinata",
    description: "Store dApp assets and metadata without central servers.",
    Icon: HardDrive,
  },
];

const ROW_TWO: TechTool[] = [
  {
    title: "Account Abstraction",
    description: "Build gasless, email-friendly smart wallets.",
    Icon: KeyRound,
  },
  {
    title: "AI × Web3 Agents",
    description: "Pair LLMs with autonomous on-chain actions.",
    Icon: Bot,
  },
  {
    title: "DeFi Primitives",
    description: "Build swaps, escrows, lending pools, and payments.",
    Icon: Coins,
  },
  {
    title: "On-Chain Gaming",
    description: "Verifiable game logic, state, and digital assets.",
    Icon: Gamepad2,
  },
  {
    title: "Smart Contract Audits",
    description: "Catch reentrancy and access-control bugs early.",
    Icon: SearchCheck,
  },
  {
    title: "The Graph / Indexers",
    description: "Query live blockchain events in milliseconds.",
    Icon: Database,
  },
];

function MarqueeCard({ item }: { item: TechTool }) {
  const Icon = item.Icon;
  return (
    <div className="w-56 shrink-0 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-3.5 backdrop-blur-md sm:w-64 sm:p-4">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#F7931A]/25 bg-[#F7931A]/10 text-[#F7931A]">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <h3 className="truncate text-sm font-medium text-white">
          {item.title}
        </h3>
      </div>
      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
        {item.description}
      </p>
    </div>
  );
}

export function DualTechMarquee() {
  const rowOneItems = [...ROW_ONE, ...ROW_ONE];
  const rowTwoItems = [...ROW_TWO, ...ROW_TWO];

  return (
    <section aria-labelledby="tech-stack-heading" className="space-y-8">
      <div className="space-y-2">
        <h2
          id="tech-stack-heading"
          className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
        >
          Tech You&apos;ll Work With
        </h2>
        <p className="text-sm text-zinc-400 sm:text-base">
          Core Web3 tools, frameworks, and concepts supported by our mentors and
          starter kits.
        </p>
      </div>

      <div className="relative space-y-4 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#040406] to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#040406] to-transparent sm:w-20"
        />

        <div className="marquee-row overflow-hidden">
          <div className="marquee-track-left flex w-max gap-4">
            {rowOneItems.map((item, idx) => (
              <MarqueeCard key={`r1-${item.title}-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="marquee-row overflow-hidden">
          <div className="marquee-track-right flex w-max gap-4">
            {rowTwoItems.map((item, idx) => (
              <MarqueeCard key={`r2-${item.title}-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
