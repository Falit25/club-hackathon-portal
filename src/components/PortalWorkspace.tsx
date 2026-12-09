"use client";

import React, { useCallback, useSyncExternalStore } from "react";
import { TeamRegistrationForm } from "@/components/TeamRegistrationForm";
import { RegisteredTeamsDirectory } from "@/components/RegisteredTeamsDirectory";
import {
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

  const handleRegisterTeam = useCallback((newTeam: TeamRegistration) => {
    const current = getTeamsSnapshot();
    const updated = [newTeam, ...current];
    try {
      const serialized = JSON.stringify(updated);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedTeams = updated;
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  return (
    <div className="space-y-16">
      <TeamRegistrationForm
        onRegisterTeam={handleRegisterTeam}
        initialTrack={initialTrack}
      />
      <RegisteredTeamsDirectory teams={teams} isHydrated={isHydrated} />
    </div>
  );
}
