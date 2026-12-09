"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type {
  PortalTeamPublic,
  PortalTeammate,
  PortalUserPublic,
} from "@/lib/authSession";

interface AuthState {
  user: PortalUserPublic | null;
  team: PortalTeamPublic | null;
  teammates: PortalTeammate[];
  loading: boolean;
  supabaseConfigured: boolean;
  supabaseConfigIssue: string | null;
}

interface AuthContextValue extends AuthState {
  setSessionData: (data: {
    user: PortalUserPublic | null;
    team: PortalTeamPublic | null;
    teammates: PortalTeammate[];
  }) => void;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    team: null,
    teammates: [],
    loading: true,
    supabaseConfigured: true,
    supabaseConfigIssue: null,
  });

  const refreshSession = useCallback(async () => {
    try {
      const [meRes, statusRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/auth/status", { cache: "no-store" }),
      ]);

      const meData = meRes.ok ? await meRes.json() : null;
      const statusData = statusRes.ok ? await statusRes.json() : null;

      setState({
        user: meData?.user ?? null,
        team: meData?.team ?? null,
        teammates: Array.isArray(meData?.teammates) ? meData.teammates : [],
        loading: false,
        supabaseConfigured:
          statusData !== null
            ? Boolean(statusData.configured)
            : Boolean(meData?.supabaseConfigured ?? true),
        supabaseConfigIssue:
          statusData?.issue ?? meData?.supabaseConfigIssue ?? null,
      });
    } catch {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      fetch("/api/auth/status", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
    ]).then(([meData, statusData]) => {
      if (!active) return;
      if (!meData && !statusData) {
        setState((prev) => ({ ...prev, loading: false }));
        return;
      }
      setState({
        user: meData?.user ?? null,
        team: meData?.team ?? null,
        teammates: Array.isArray(meData?.teammates) ? meData.teammates : [],
        loading: false,
        supabaseConfigured:
          statusData !== null
            ? Boolean(statusData.configured)
            : Boolean(meData?.supabaseConfigured ?? true),
        supabaseConfigIssue:
          statusData?.issue ?? meData?.supabaseConfigIssue ?? null,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  const setSessionData = useCallback(
    (data: {
      user: PortalUserPublic | null;
      team: PortalTeamPublic | null;
      teammates: PortalTeammate[];
    }) => {
      setState((prev) => ({
        ...prev,
        user: data.user,
        team: data.team,
        teammates: data.teammates,
        loading: false,
      }));
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setState((prev) => ({
        ...prev,
        user: null,
        team: null,
        teammates: [],
      }));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        setSessionData,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
