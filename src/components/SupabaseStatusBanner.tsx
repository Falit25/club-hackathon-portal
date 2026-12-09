"use client";

import React from "react";
import { useAuth } from "@/components/AuthProvider";

export function SupabaseStatusBanner() {
  const { loading, supabaseConfigured, supabaseConfigIssue } = useAuth();

  if (loading || supabaseConfigured) {
    return null;
  }

  return (
    <div className="mb-5 rounded-lg border border-[#F7931A]/30 bg-[#F7931A]/10 p-3.5 text-xs leading-relaxed text-[#FF9F1C]">
      <strong>Supabase configuration issue:</strong>{" "}
      {supabaseConfigIssue ? (
        <span>{supabaseConfigIssue}</span>
      ) : (
        <>
          Add{" "}
          <code className="font-mono text-white">NEXT_PUBLIC_SUPABASE_URL</code>
          ,{" "}
          <code className="font-mono text-white">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>
          , and{" "}
          <code className="font-mono text-white">
            SUPABASE_SERVICE_ROLE_KEY
          </code>{" "}
          to <code className="font-mono text-white">.env.local</code> (and
          Vercel Environment Variables) and run{" "}
          <code className="font-mono text-white">supabase/schema.sql</code>.
        </>
      )}
    </div>
  );
}
