"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const SpaceBackground3D = dynamic(
  () =>
    import("@/components/SpaceBackground3D").then(
      (mod) => mod.SpaceBackground3D
    ),
  { ssr: false }
);

export function SpaceSceneWrapper() {
  const pathname = usePathname() || "/";
  return <SpaceBackground3D pathname={pathname} />;
}
