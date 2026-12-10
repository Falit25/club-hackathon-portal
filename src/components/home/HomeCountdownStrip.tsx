"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { HackathonCountdown } from "@/components/HackathonCountdown";
import type { PortalSettings } from "@/types/team";

export function HomeCountdownStrip() {
  const [closedSettings, setClosedSettings] = useState<PortalSettings | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetch("/api/portal/state", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.settings) return;
        if (data.settings.registrationsOpen === false) {
          setClosedSettings(data.settings);
        }
      })
      .catch(() => {
        // Ignore network errors
      });
    return () => {
      active = false;
    };
  }, []);

  if (!closedSettings) {
    return null;
  }

  return (
    <section
      aria-label="Hackathon kickoff countdown"
      className="mx-auto w-full max-w-5xl px-4 pt-8 sm:px-6"
    >
      <div className="flex flex-col gap-5 rounded-2xl border border-[#F7931A]/30 bg-[#0B0B0F]/80 p-5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <p className="text-base font-medium text-white sm:text-lg">
            Registrations Closed — Countdown to Kickoff
          </p>
          <p className="text-xs text-zinc-400 sm:text-sm">
            Team submissions are locked.{" "}
            <Link
              href="/register"
              className="font-medium text-[#F7931A] hover:underline"
            >
              View registered teams &amp; round results →
            </Link>
          </p>
        </div>

        <HackathonCountdown targetIso={closedSettings.hackathonStartAt} compact />
      </div>
    </section>
  );
}
