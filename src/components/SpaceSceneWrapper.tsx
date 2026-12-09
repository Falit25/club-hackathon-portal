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
  const pathname = usePathname();
  const isHome = pathname === "/";

  return <SpaceBackground3D showCoin={isHome} />;
}
