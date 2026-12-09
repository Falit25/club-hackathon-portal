"use client";

import dynamic from "next/dynamic";

const SpaceBackground3D = dynamic(
  () =>
    import("@/components/SpaceBackground3D").then(
      (mod) => mod.SpaceBackground3D
    ),
  { ssr: false }
);

export function SpaceSceneWrapper() {
  return <SpaceBackground3D />;
}
