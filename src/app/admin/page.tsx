"use client";

import React, { useCallback, useEffect, useState } from "react";
import { PageTransition } from "@/components/ui/PageTransition";
import { Button, INPUT_CLASSES } from "@/components/ui/Button";
import { HackathonCountdown } from "@/components/HackathonCountdown";
import {
  AdminTeamsExplorer,
  type AdminTeamOverview,
} from "@/components/admin/AdminTeamsExplorer";
import { AdminStageManager } from "@/components/admin/AdminStageManager";
import type { PortalSettings } from "@/types/team";

interface AdminOverviewData {
  adminEmail: string;
  settings: PortalSettings;
  teams: AdminTeamOverview[];
  stats: {
    totalTeams: number;
    totalParticipants: number;
    registrationsOpen: boolean;
    currentStageLabel: string;
  };
}

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [adminConfigured, setAdminConfigured] = useState(true);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"teams" | "stages">("teams");

  const [togglingReg, setTogglingReg] = useState(false);
  const [startAtDraft, setStartAtDraft] = useState<string | null>(null);
  const [savingStartAt, setSavingStartAt] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      setOverviewError(null);
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        setAdminEmail(null);
        setOverview(null);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setOverviewError(data.error || "Failed to load admin overview.");
        return;
      }
      setOverview(data);
    } catch {
      setOverviewError("Network error while loading admin dashboard.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (!active) return;
        setAdminConfigured(Boolean(data?.adminConfigured ?? true));
        if (data?.authenticated && data?.email) {
          setAdminEmail(data.email);
          await loadOverview();
        }
        setCheckingAuth(false);
      })
      .catch(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, [loadOverview]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginEmail.trim() || !loginPassword) {
      setLoginError("Admin email and password are required.");
      return;
    }

    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim().toLowerCase(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials.");
        return;
      }

      setAdminEmail(data.email);
      setLoginPassword("");
      await loadOverview();
    } catch {
      setLoginError("Network error during admin sign in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAdminEmail(null);
    setOverview(null);
  };

  const handleToggleRegistrations = async () => {
    if (!overview) return;
    setSettingsError(null);
    setSettingsMsg(null);
    setTogglingReg(true);

    try {
      const nextOpen = !overview.settings.registrationsOpen;
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationsOpen: nextOpen }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSettingsError(data.error || "Failed to update registrations toggle.");
        return;
      }
      await loadOverview();
      setSettingsMsg(
        nextOpen ? "Registrations are now open." : "Registrations are now closed."
      );
    } catch {
      setSettingsError("Network error while updating settings.");
    } finally {
      setTogglingReg(false);
    }
  };

  const handleSaveStartAt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overview) return;
    const rawValue =
      startAtDraft ?? toDatetimeLocalValue(overview.settings.hackathonStartAt);
    if (!rawValue) return;

    setSettingsError(null);
    setSettingsMsg(null);
    setSavingStartAt(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hackathonStartAt: new Date(rawValue).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSettingsError(data.error || "Failed to save hackathon start time.");
        return;
      }
      setStartAtDraft(null);
      await loadOverview();
      setSettingsMsg("Hackathon countdown timestamp updated.");
    } catch {
      setSettingsError("Network error while updating countdown time.");
    } finally {
      setSavingStartAt(false);
    }
  };

  if (checkingAuth) {
    return (
      <PageTransition className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-8 text-center text-sm text-zinc-400 backdrop-blur-md">
          Loading admin console...
        </div>
      </PageTransition>
    );
  }

  if (!adminEmail) {
    return (
      <PageTransition className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center px-4 py-10 sm:py-16">
        <div className="w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 backdrop-blur-md">
          <div className="border-b border-white/[0.08] px-5 py-4 sm:px-6 sm:py-5">
            <h1 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
              Admin Sign In
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Authorized club organizers only.
            </p>
          </div>

          <div className="p-5 sm:p-6">
            {!adminConfigured && (
              <div className="mb-5 rounded-lg border border-[#F7931A]/30 bg-[#F7931A]/10 p-3.5 text-xs leading-relaxed text-[#FF9F1C]">
                Add <code className="font-mono text-white">ADMIN_EMAILS</code>{" "}
                and <code className="font-mono text-white">ADMIN_PASSWORD</code>{" "}
                to server environment variables to enable admin login.
              </div>
            )}

            {loginError && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300 sm:text-sm"
              >
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@club.org"
                  className={INPUT_CLASSES}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Admin Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter shared admin password"
                  className={INPUT_CLASSES}
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={loggingIn}
                className="w-full"
              >
                {loggingIn ? "Signing In..." : "Sign In"}
              </Button>
            </form>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0 space-y-1">
          <h1 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
            Admin Console
          </h1>
          <p className="truncate font-mono text-xs text-zinc-400 sm:text-sm">
            Signed in as {adminEmail}
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleLogout}
          className="w-full sm:w-auto"
        >
          Logout
        </Button>
      </div>

      {overviewError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300 sm:text-sm"
        >
          {overviewError}
        </div>
      )}

      {overview && (
        <>
          {/* Overview Metrics */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:p-5">
              <p className="text-xs text-zinc-500 sm:text-sm">Total Teams</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#F7931A]">
                {overview.stats.totalTeams}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:p-5">
              <p className="text-xs text-zinc-500 sm:text-sm">
                Total Participants
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-white">
                {overview.stats.totalParticipants}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:p-5">
              <p className="text-xs text-zinc-500 sm:text-sm">Registrations</p>
              <p
                className={`mt-1 text-lg font-semibold sm:text-xl ${
                  overview.settings.registrationsOpen
                    ? "text-emerald-300"
                    : "text-[#FF9F1C]"
                }`}
              >
                {overview.settings.registrationsOpen ? "Open" : "Closed"}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-4 backdrop-blur-md sm:p-5">
              <p className="text-xs text-zinc-500 sm:text-sm">Current Stage</p>
              <p className="mt-1 truncate text-base font-semibold text-white sm:text-lg">
                {overview.stats.currentStageLabel}
              </p>
            </div>
          </div>

          {/* Portal Control Card */}
          <div className="space-y-5 rounded-xl border border-white/[0.08] bg-[#0B0B0F]/75 p-5 backdrop-blur-md sm:p-6">
            <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h2 className="text-base font-medium text-white sm:text-lg">
                  Portal Controls
                </h2>
                <p className="text-xs text-zinc-400 sm:text-sm">
                  {overview.settings.registrationsOpen
                    ? "Public team registrations on /register are currently open."
                    : "Public registrations are closed. /register and / display the hackathon countdown."}
                </p>
              </div>

              <Button
                type="button"
                variant={
                  overview.settings.registrationsOpen ? "secondary" : "primary"
                }
                size="md"
                disabled={togglingReg}
                onClick={handleToggleRegistrations}
                className="w-full shrink-0 sm:w-auto"
              >
                {togglingReg
                  ? "Updating..."
                  : overview.settings.registrationsOpen
                    ? "Close Registrations"
                    : "Open Registrations"}
              </Button>
            </div>

            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-2">
                <p className="text-xs text-zinc-400 sm:text-sm">
                  Live Countdown to Kickoff
                </p>
                <HackathonCountdown
                  targetIso={overview.settings.hackathonStartAt}
                  compact
                />
              </div>

              <form
                onSubmit={handleSaveStartAt}
                className="flex flex-col gap-2.5 sm:flex-row sm:items-end"
              >
                <div className="space-y-1">
                  <label
                    htmlFor="hackathon-start-input"
                    className="block text-xs text-zinc-400"
                  >
                    Hackathon Start Time
                  </label>
                  <input
                    id="hackathon-start-input"
                    type="datetime-local"
                    value={
                      startAtDraft ??
                      toDatetimeLocalValue(overview.settings.hackathonStartAt)
                    }
                    onChange={(e) => setStartAtDraft(e.target.value)}
                    className={INPUT_CLASSES}
                  />
                </div>
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  disabled={savingStartAt}
                  className="w-full shrink-0 sm:w-auto"
                >
                  {savingStartAt ? "Saving..." : "Update Time"}
                </Button>
              </form>
            </div>

            {settingsError && (
              <p
                role="alert"
                className="text-xs text-rose-400 sm:text-sm"
              >
                {settingsError}
              </p>
            )}
            {settingsMsg && (
              <p
                role="status"
                className="text-xs text-emerald-300 sm:text-sm"
              >
                {settingsMsg}
              </p>
            )}
          </div>

          {/* Primary Admin Section Tabs */}
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
              <Button
                type="button"
                variant={activeTab === "teams" ? "primary" : "secondary"}
                size="sm"
                onClick={() => setActiveTab("teams")}
              >
                All Teams ({overview.teams.length})
              </Button>
              <Button
                type="button"
                variant={activeTab === "stages" ? "primary" : "secondary"}
                size="sm"
                onClick={() => setActiveTab("stages")}
              >
                Stage Management
              </Button>
            </div>

            {activeTab === "teams" ? (
              <AdminTeamsExplorer
                teams={overview.teams}
                settings={overview.settings}
              />
            ) : (
              <AdminStageManager
                teams={overview.teams}
                settings={overview.settings}
                onReload={loadOverview}
              />
            )}
          </div>
        </>
      )}
    </PageTransition>
  );
}
