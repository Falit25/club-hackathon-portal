"use client";

import React from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/components/AuthProvider";

export function MemberDashboardBanner() {
  const { user, team, teammates, logout } = useAuth();

  if (!user) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8"
    >
      <div className="overflow-hidden rounded-2xl border border-[#F7931A]/40 bg-white/[0.04] p-5 shadow-[0_0_32px_rgba(247,147,26,0.12)] backdrop-blur-xl sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-[#F7931A]/50 bg-[#F7931A]/15 px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FF9F1C]">
                {user.role === "leader" ? "Team Leader" : "Team Member"}
              </span>
              <span className="text-xs font-mono text-slate-400">
                {user.email}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Welcome back, {user.fullName || user.email}
            </h2>
            {team ? (
              <p className="text-sm text-slate-300">
                Squad:{" "}
                <span className="font-semibold text-[#FF9F1C]">
                  {team.teamName}
                </span>{" "}
                • Track:{" "}
                <span className="font-medium text-white">
                  {team.problemTrack}
                </span>
              </p>
            ) : (
              <p className="text-sm text-slate-400">
                Signed in as individual builder.
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-400/50 hover:text-rose-200"
            >
              Logout
            </button>
          </div>
        </div>

        {teammates.length > 0 && (
          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Squad Roster ({teammates.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {teammates.map((mate) => (
                <div
                  key={mate.id}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      mate.passwordSet ? "bg-emerald-400" : "bg-[#F7931A]"
                    }`}
                    title={
                      mate.passwordSet
                        ? "Account Activated"
                        : "Pending First-Time Password Setup"
                    }
                  />
                  <span className="font-medium text-white">
                    {mate.fullName || mate.email}
                  </span>
                  <span className="text-[10px] uppercase text-slate-400">
                    {mate.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}
