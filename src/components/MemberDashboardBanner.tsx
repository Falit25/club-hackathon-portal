"use client";

import React from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/Button";

export function MemberDashboardBanner() {
  const { user, team, teammates, logout } = useAuth();

  if (!user) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-10 mx-auto w-full max-w-5xl px-4 pt-4 sm:px-6 sm:pt-6"
    >
      <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 sm:text-sm">
              <span className="font-medium text-[#F7931A]">
                {user.role === "leader" ? "Team Leader" : "Team Member"}
              </span>
              <span>•</span>
              <span className="min-w-0 truncate font-mono">{user.email}</span>
            </div>
            <h2 className="truncate text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
              {user.fullName || user.email}
            </h2>
            {team ? (
              <p className="text-sm text-zinc-400">
                {team.teamName} • {team.problemTrack}
              </p>
            ) : (
              <p className="text-sm text-zinc-400">Individual builder</p>
            )}
          </div>

          <Button variant="secondary" size="sm" onClick={logout}>
            Logout
          </Button>
        </div>

        {teammates.length > 0 && (
          <div className="mt-4 border-t border-white/[0.08] pt-4">
            <p className="mb-2 text-xs text-zinc-500 sm:text-sm">
              Teammates ({teammates.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {teammates.map((mate) => (
                <div
                  key={mate.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 text-xs"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      mate.passwordSet ? "bg-emerald-400" : "bg-[#F7931A]"
                    }`}
                    title={
                      mate.passwordSet
                        ? "Account Activated"
                        : "Pending Password Setup"
                    }
                  />
                  <span className="font-medium text-zinc-200">
                    {mate.fullName || mate.email}
                  </span>
                  <span className="text-zinc-500">{mate.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}
