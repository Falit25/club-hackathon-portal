"use client";

import React, { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { TeamRegistrationForm } from "@/components/TeamRegistrationForm";
import { RegisteredTeamsDirectory } from "@/components/RegisteredTeamsDirectory";
import { HackathonCountdown } from "@/components/HackathonCountdown";
import {
  DEFAULT_PORTAL_SETTINGS,
  type PortalSettings,
  type ProblemTrack,
  type TeamRegistration,
} from "@/types/team";

const STORAGE_KEY = "club-hackathon-portal:teams";
const STORAGE_EVENT = "club-hackathon-portal:teams-updated";
const EMPTY_TEAMS: TeamRegistration[] = [];

let cachedRaw: string | null = null;
let cachedTeams: TeamRegistration[] = EMPTY_TEAMS;

function getTeamsSnapshot(): TeamRegistration[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedTeams;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedTeams = EMPTY_TEAMS;
      return cachedTeams;
    }
    const parsed = JSON.parse(raw);
    cachedTeams = Array.isArray(parsed) ? parsed : EMPTY_TEAMS;
    return cachedTeams;
  } catch {
    return EMPTY_TEAMS;
  }
}

function getServerSnapshot(): TeamRegistration[] {
  return EMPTY_TEAMS;
}

function writeTeamsToStorage(teams: TeamRegistration[]) {
  try {
    const serialized = JSON.stringify(teams);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedTeams = teams;
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function subscribeTeams(callback: () => void): () => void {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function subscribeHydration(): () => void {
  return () => {};
}

function teamDedupeKey(team: TeamRegistration): string {
  return `${team.teamName.trim().toLowerCase()}::${team.leaderEmail
    .trim()
    .toLowerCase()}`;
}

export function PortalWorkspace({
  initialTrack,
}: {
  initialTrack?: ProblemTrack;
}) {
  const teams = useSyncExternalStore(
    subscribeTeams,
    getTeamsSnapshot,
    getServerSnapshot
  );

  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const [portalSettings, setPortalSettings] = useState<PortalSettings>(
    DEFAULT_PORTAL_SETTINGS
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/portal/state", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      fetch("/api/teams", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
    ]).then(([stateData, teamsData]) => {
      if (!active) return;

      const resolvedSettings: PortalSettings | undefined =
        stateData?.settings ?? teamsData?.settings;
      if (resolvedSettings) {
        setPortalSettings(resolvedSettings);
      }

      const remoteTeams = Array.isArray(teamsData?.teams)
        ? (teamsData.teams as TeamRegistration[])
        : Array.isArray(stateData?.teams)
          ? (stateData.teams as TeamRegistration[])
          : null;

      if (!remoteTeams) return;
      if (remoteTeams.length === 0 && teamsData?.source === "local") {
        return;
      }

      const localTeams = getTeamsSnapshot();
      const seenIds = new Set(remoteTeams.map((t) => t.id));
      const seenKeys = new Set(remoteTeams.map(teamDedupeKey));

      const localOnly = localTeams.filter(
        (localItem) =>
          !seenIds.has(localItem.id) &&
          !seenKeys.has(teamDedupeKey(localItem))
      );

      writeTeamsToStorage([...remoteTeams, ...localOnly]);
    });

    return () => {
      active = false;
    };
  }, []);

  const handleRegisterTeam = useCallback((newTeam: TeamRegistration) => {
    const current = getTeamsSnapshot();
    const deduped = current.filter(
      (item) =>
        item.id !== newTeam.id && teamDedupeKey(item) !== teamDedupeKey(newTeam)
    );
    writeTeamsToStorage([newTeam, ...deduped]);
  }, []);

  return (
    <div className="space-y-16">
      {!portalSettings.registrationsOpen ? (
        <section
          id="register"
          aria-labelledby="registrations-closed-heading"
          className="space-y-6"
        >
          <div className="space-y-1.5">
            <h2
              id="registrations-closed-heading"
              className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
            >
              Registrations Closed
            </h2>
            <p className="text-sm text-zinc-400 sm:text-base">
              New team submissions are locked. Browse registered teams and
              round results below.
            </p>
          </div>

          <div className="space-y-4 rounded-xl border border-[#F7931A]/30 bg-[#0B0B0F]/75 p-6 backdrop-blur-md sm:p-8">
            <p className="text-sm font-medium text-zinc-200 sm:text-base">
              Hackathon Kickoff Countdown
            </p>
            <HackathonCountdown targetIso={portalSettings.hackathonStartAt} />
          </div>
        </section>
      ) : (
        <TeamRegistrationForm
          onRegisterTeam={handleRegisterTeam}
          initialTrack={initialTrack}
        />
      )}

      <RegisteredTeamsDirectory
        teams={teams}
        isHydrated={isHydrated}
        settings={portalSettings}
      />
    </div>
  );
}
