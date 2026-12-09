"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TiltCard } from "@/components/TiltCard";
import type { TeamRegistration } from "@/types/team";

interface RegisteredTeamsDirectoryProps {
  teams: TeamRegistration[];
  isHydrated: boolean;
}

export function RegisteredTeamsDirectory({
  teams,
  isHydrated,
}: RegisteredTeamsDirectoryProps) {
  return (
    <section aria-labelledby="directory-heading" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FF9F1C]">
            On-Chain Roster
          </p>
          <h2
            id="directory-heading"
            className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
          >
            Registered Teams
          </h2>
          <p className="text-sm text-slate-400">
            Live directory of squads competing in the 24-hour sprint.
          </p>
        </div>

        <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-[#F7931A]/40 bg-white/[0.03] px-5 py-2 text-sm font-semibold text-[#FF9F1C] backdrop-blur-xl shadow-[0_0_20px_rgba(247,147,26,0.18)] sm:self-auto">
          <span>Total Teams Registered:</span>
          <span className="font-mono text-base font-bold text-white">
            {isHydrated ? teams.length : 0}
          </span>
        </div>
      </div>

      {!isHydrated ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-slate-400 backdrop-blur-xl">
          Loading registered teams...
        </div>
      ) : teams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-12 text-center backdrop-blur-xl">
          <p className="text-base font-semibold text-slate-200">
            No teams registered yet.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Be the first squad to register using the console above!
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {teams.map((team) => (
              <motion.div
                key={team.id}
                layout
                initial={{ opacity: 0, scale: 0.92, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 24,
                }}
              >
                <TiltCard className="p-5">
                  <div className="flex h-full flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-bold text-white transition-colors group-hover:text-[#FF9F1C]">
                          {team.teamName}
                        </h3>
                        <span className="shrink-0 rounded-full border border-[#F7931A]/35 bg-[#F7931A]/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#FF9F1C]">
                          {team.teamSize} members
                        </span>
                      </div>

                      <div className="inline-block rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-200">
                        {team.problemTrack}
                      </div>
                    </div>

                    <dl className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-slate-400">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-500">Leader</dt>
                        <dd className="font-medium text-slate-200">
                          {team.leaderName}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-500">Email</dt>
                        <dd className="truncate font-mono text-slate-300">
                          {team.leaderEmail}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
