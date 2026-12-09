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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="directory-heading"
          className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
        >
          Registered Teams
        </h2>

        <div className="inline-flex items-center gap-2 self-start rounded-lg border border-white/[0.08] bg-[#0B0B0F]/75 px-3.5 py-2 text-xs text-zinc-400 backdrop-blur-md sm:self-auto sm:text-sm">
          <span>Total Teams Registered:</span>
          <span className="font-mono font-semibold text-[#F7931A]">
            {isHydrated ? teams.length : 0}
          </span>
        </div>
      </div>

      {!isHydrated ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-8 text-center text-sm text-zinc-400 backdrop-blur-md">
          Loading registered teams...
        </div>
      ) : teams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 bg-[#0B0B0F]/60 p-10 text-center">
          <p className="text-sm font-medium text-zinc-200 sm:text-base">
            No teams registered yet.
          </p>
          <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
            Submit the form above to add your team.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {teams.map((team) => (
              <motion.div
                key={team.id}
                layout
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 26,
                }}
              >
                <TiltCard className="p-4 sm:p-5">
                  <div className="flex h-full min-w-0 flex-col justify-between space-y-4">
                    <div className="min-w-0 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="min-w-0 truncate break-words text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                          {team.teamName}
                        </h3>
                        <span className="shrink-0 font-mono text-xs text-[#F7931A]">
                          {team.teamSize} members
                        </span>
                      </div>

                      <p className="text-xs text-zinc-400 sm:text-sm">
                        {team.problemTrack}
                      </p>
                    </div>

                    <dl className="min-w-0 space-y-1.5 border-t border-white/[0.08] pt-3 text-xs text-zinc-500 sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="shrink-0">Leader</dt>
                        <dd className="min-w-0 truncate break-words font-medium text-zinc-200">
                          {team.leaderName}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="shrink-0">Email</dt>
                        <dd className="min-w-0 truncate break-all font-mono text-zinc-300">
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
