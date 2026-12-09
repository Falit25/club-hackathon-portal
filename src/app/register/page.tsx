"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PortalWorkspace } from "@/components/PortalWorkspace";
import { PageTransition } from "@/components/ui/PageTransition";
import { PROBLEM_TRACKS, type ProblemTrack } from "@/types/team";

function RegisterContent() {
  const searchParams = useSearchParams();
  const trackParam = searchParams.get("track");
  const matchedTrack = PROBLEM_TRACKS.find((t) => t === trackParam) as
    | ProblemTrack
    | undefined;

  return <PortalWorkspace initialTrack={matchedTrack} />;
}

export default function RegisterPage() {
  return (
    <PageTransition className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:py-24">
      <Suspense fallback={<PortalWorkspace />}>
        <RegisterContent />
      </Suspense>
    </PageTransition>
  );
}
