"use client";

import React, { useSyncExternalStore } from "react";

function subscribeTick(callback: () => void): () => void {
  const id = setInterval(callback, 1000);
  return () => clearInterval(id);
}

function getNowSnapshot(): number {
  return Math.floor(Date.now() / 1000) * 1000;
}

function getServerNowSnapshot(): number {
  return 0;
}

function pad(n: number): string {
  return String(Math.max(0, n)).padStart(2, "0");
}

export function HackathonCountdown({
  targetIso,
  compact = false,
}: {
  targetIso: string;
  compact?: boolean;
}) {
  const now = useSyncExternalStore(
    subscribeTick,
    getNowSnapshot,
    getServerNowSnapshot
  );

  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return null;
  }

  if (now === 0) {
    const placeholders = [
      { label: "Days", val: "--" },
      { label: "Hours", val: "--" },
      { label: "Mins", val: "--" },
      { label: "Secs", val: "--" },
    ];
    return (
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {placeholders.map((unit) => (
          <div
            key={unit.label}
            className={`rounded-lg border border-white/10 bg-white/[0.04] text-center ${
              compact ? "min-w-[54px] px-2.5 py-1.5" : "min-w-[68px] px-3 py-2.5"
            }`}
          >
            <p
              className={`font-mono font-semibold text-white ${
                compact ? "text-base" : "text-xl sm:text-2xl"
              }`}
            >
              {unit.val}
            </p>
            <p className="text-xs text-zinc-500">{unit.label}</p>
          </div>
        ))}
      </div>
    );
  }

  const diffMs = targetMs - now;
  if (diffMs <= 0) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300 sm:text-sm">
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        <span>Hackathon Live</span>
      </div>
    );
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const units = [
    { label: "Days", val: pad(days) },
    { label: "Hours", val: pad(hours) },
    { label: "Mins", val: pad(minutes) },
    { label: "Secs", val: pad(seconds) },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      {units.map((unit) => (
        <div
          key={unit.label}
          className={`rounded-lg border border-white/10 bg-white/[0.04] text-center ${
            compact ? "min-w-[54px] px-2.5 py-1.5" : "min-w-[68px] px-3 py-2.5"
          }`}
        >
          <p
            className={`font-mono font-semibold text-[#F7931A] ${
              compact ? "text-base" : "text-xl sm:text-2xl"
            }`}
          >
            {unit.val}
          </p>
          <p className="text-xs text-zinc-500">{unit.label}</p>
        </div>
      ))}
    </div>
  );
}
