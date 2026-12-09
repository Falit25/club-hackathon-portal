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
  });

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setState((prev) => ({ ...prev, loading: false }));
        return;
      }
      const data = await res.json();
      setState({
        user: data.user ?? null,
        team: data.team ?? null,
        teammates: Array.isArray(data.teammates) ? data.teammates : [],
        loading: false,
        supabaseConfigured: Boolean(data.supabaseConfigured),
      });
    } catch {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (!data) {
          setState((prev) => ({ ...prev, loading: false }));
          return;
        }
        setState({
          user: data.user ?? null,
          team: data.team ?? null,
          teammates: Array.isArray(data.teammates) ? data.teammates : [],
          loading: false,
          supabaseConfigured: Boolean(data.supabaseConfigured),
        });
      })
      .catch(() => {
        if (active) {
          setState((prev) => ({ ...prev, loading: false }));
        }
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
