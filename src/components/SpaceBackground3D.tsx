"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

interface PointerState {
  x: number;
  y: number;
}

interface Keyframe {
  t: number;
  x: number;
  y: number;
  z: number;
  scale: number;
}

function createSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function sampleKeyframes(frames: Keyframe[], progress: number): Keyframe {
  const clamped = Math.min(1, Math.max(0, progress));
  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (clamped >= a.t && clamped <= b.t) {
      const span = b.t - a.t || 1;
      const local = (clamped - a.t) / span;
      const eased = local * local * (3 - 2 * local);
      const curveArc = Math.sin(eased * Math.PI) * 0.24;
      return {
        t: clamped,
        x: THREE.MathUtils.lerp(a.x, b.x, eased),
        y: THREE.MathUtils.lerp(a.y, b.y, eased) + curveArc * 0.16,
        z: THREE.MathUtils.lerp(a.z, b.z, eased) - curveArc,
        scale: THREE.MathUtils.lerp(a.scale, b.scale, eased),
      };
    }
  }
  return frames[frames.length - 1];
}

function getRouteKeyframes(pathname: string, isMobile: boolean): Keyframe[] {
  if (pathname === "/") {
    if (isMobile) {
      return [
        { t: 0.0, x: 0.55, y: 1.1, z: -1.75, scale: 0.58 },
        { t: 0.25, x: -0.65, y: 0.25, z: -2.2, scale: 0.54 },
        { t: 0.55, x: 0.65, y: -0.1, z: -2.25, scale: 0.54 },
        { t: 0.8, x: -0.55, y: 0.2, z: -2.15, scale: 0.55 },
        { t: 1.0, x: 0.35, y: 0.35, z: -1.95, scale: 0.58 },
      ];
    }
    return [
      { t: 0.0, x: 2.38, y: 0.05, z: 0.0, scale: 0.9 },
      { t: 0.22, x: -2.25, y: -0.15, z: -1.85, scale: 0.72 },
      { t: 0.48, x: 2.15, y: 0.12, z: -2.1, scale: 0.68 },
      { t: 0.74, x: -2.1, y: -0.12, z: -1.95, scale: 0.7 },
      { t: 1.0, x: 1.95, y: 0.3, z: -1.65, scale: 0.75 },
    ];
  }

  if (
    pathname === "/why-join" ||
    pathname === "/tracks" ||
    pathname === "/schedule"
  ) {
    if (isMobile) {
      return [
        { t: 0.0, x: 0.65, y: 0.85, z: -2.25, scale: 0.55 },
        { t: 1.0, x: -0.65, y: -0.4, z: -2.3, scale: 0.55 },
      ];
    }
    return [
      { t: 0.0, x: 2.2, y: 0.2, z: -2.0, scale: 0.76 },
      { t: 0.5, x: 0.0, y: -0.15, z: -2.3, scale: 0.7 },
      { t: 1.0, x: -2.15, y: 0.15, z: -2.0, scale: 0.76 },
    ];
  }

  if (isMobile) {
    return [
      { t: 0.0, x: 0.6, y: 1.15, z: -2.4, scale: 0.52 },
      { t: 1.0, x: -0.6, y: -0.65, z: -2.4, scale: 0.52 },
    ];
  }
  return [
    { t: 0.0, x: 2.55, y: 0.25, z: -2.1, scale: 0.72 },
    { t: 1.0, x: 2.25, y: -0.25, z: -2.15, scale: 0.7 },
  ];
}

function Starfield({
  isMobile,
  pointerRef,
}: {
  isMobile: boolean;
  pointerRef: React.MutableRefObject<PointerState>;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = isMobile ? 480 : 1100;

  const { positions, colors } = useMemo(() => {
    const rand = createSeededRandom(2026);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const white = new THREE.Color("#f8fafc");
    const amber = new THREE.Color("#f7931a");
    const warmOrange = new THREE.Color("#ff9f1c");

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (rand() - 0.5) * 26;
      pos[i3 + 1] = (rand() - 0.5) * 20;
      pos[i3 + 2] = (rand() - 0.5) * 18 - 2;

      const pick = rand();
      const c = pick < 0.65 ? white : pick < 0.85 ? amber : warmOrange;
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.016;
    pointsRef.current.rotation.x += delta * 0.007;

    const targetX = pointerRef.current.x * 0.35;
    const targetY = pointerRef.current.y * 0.25;
    pointsRef.current.position.x = THREE.MathUtils.lerp(
      pointsRef.current.position.x,
      targetX,
      0.04
    );
    pointsRef.current.position.y = THREE.MathUtils.lerp(
      pointsRef.current.position.y,
      targetY,
      0.04
    );
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={isMobile ? 0.048 : 0.038}
        vertexColors
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function BitcoinEmblem({
  zOffset,
  flip = false,
}: {
  zOffset: number;
  flip?: boolean;
}) {
  return (
    <group position={[0, 0, zOffset]} rotation={[0, flip ? Math.PI : 0, 0]}>
      <mesh position={[-0.12, 0, 0]}>
        <boxGeometry args={[0.11, 0.96, 0.04]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[-0.08, 0.44, 0]}>
        <boxGeometry args={[0.07, 0.22, 0.04]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0.08, 0.44, 0]}>
        <boxGeometry args={[0.07, 0.22, 0.04]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[-0.08, -0.44, 0]}>
        <boxGeometry args={[0.07, 0.22, 0.04]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0.08, -0.44, 0]}>
        <boxGeometry args={[0.07, 0.22, 0.04]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>

      <mesh position={[0.04, 0.17, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.18, 0.052, 16, 32, Math.PI]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[-0.06, 0.35, 0]}>
        <boxGeometry args={[0.24, 0.104, 0.04]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>

      <mesh position={[-0.04, 0, 0]}>
        <boxGeometry args={[0.28, 0.104, 0.04]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>

      <mesh position={[0.06, -0.18, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.19, 0.054, 16, 32, Math.PI]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[-0.05, -0.37, 0]}>
        <boxGeometry args={[0.26, 0.106, 0.04]} />
        <meshStandardMaterial
          color="#FFF7ED"
          emissive="#FFB347"
          emissiveIntensity={0.65}
          metalness={0.3}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function BlockchainCoinCore({
  isMobile,
  isTouchDevice,
  pathname,
  pointerRef,
}: {
  isMobile: boolean;
  isTouchDevice: boolean;
  pathname: string;
  pointerRef: React.MutableRefObject<PointerState>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const scrollProgressRef = useRef(0);
  const smoothScrollRef = useRef(0);
  const coinDepth = 0.16;

  useEffect(() => {
    const updateScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current =
        docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [pathname]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    smoothScrollRef.current = THREE.MathUtils.lerp(
      smoothScrollRef.current,
      scrollProgressRef.current,
      0.08
    );
    const scroll = smoothScrollRef.current;

    const frames = getRouteKeyframes(pathname, isMobile);
    const target = sampleKeyframes(frames, scroll);

    const floatY = Math.sin(t * 1.1) * 0.1;
    const activePointerX = isTouchDevice ? 0 : pointerRef.current.x;
    const activePointerY = isTouchDevice ? 0 : pointerRef.current.y;
    const mouseOffsetX = activePointerX * 0.24;
    const mouseOffsetY = activePointerY * 0.18;

    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      target.x + mouseOffsetX,
      0.06
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      target.y + floatY + mouseOffsetY,
      0.06
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      target.z,
      0.06
    );

    const nextScale = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      target.scale,
      0.06
    );
    groupRef.current.scale.setScalar(nextScale);

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      t * 0.35 + scroll * Math.PI * 2.4 + activePointerX * 0.38,
      0.08
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      Math.sin(t * 0.5) * 0.14 + scroll * 0.45 - activePointerY * 0.28,
      0.08
    );

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.45;
      ring1Ref.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.4) * 0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.35;
      ring2Ref.current.rotation.y = Math.PI / 4 + Math.cos(t * 0.3) * 0.1;
    }
  });

  const segments = isMobile ? 40 : 64;

  return (
    <group ref={groupRef} position={[2.38, 0.05, 0]} scale={0.9}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.08, 1.08, coinDepth, segments]} />
        <meshStandardMaterial
          color="#F7931A"
          emissive="#D96B00"
          emissiveIntensity={0.3}
          metalness={0.55}
          roughness={0.28}
        />
      </mesh>

      <mesh>
        <torusGeometry args={[1.08, 0.085, 20, segments]} />
        <meshStandardMaterial
          color="#FF9F1C"
          emissive="#D96B00"
          emissiveIntensity={0.35}
          metalness={0.65}
          roughness={0.22}
        />
      </mesh>

      <mesh position={[0, 0, coinDepth / 2 + 0.012]}>
        <torusGeometry args={[0.84, 0.022, 14, segments]} />
        <meshStandardMaterial
          color="#FFB347"
          emissive="#F7931A"
          emissiveIntensity={0.85}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0, -(coinDepth / 2 + 0.012)]}>
        <torusGeometry args={[0.84, 0.022, 14, segments]} />
        <meshStandardMaterial
          color="#FFB347"
          emissive="#F7931A"
          emissiveIntensity={0.85}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>

      <BitcoinEmblem zOffset={coinDepth / 2 + 0.03} />
      <BitcoinEmblem zOffset={-(coinDepth / 2 + 0.03)} flip />

      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
        <torusGeometry args={[1.64, 0.02, 14, isMobile ? 56 : 80]} />
        <meshStandardMaterial
          color="#FFB347"
          emissive="#F7931A"
          emissiveIntensity={1.4}
          transparent
          opacity={0.8}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-Math.PI / 3.5, -0.3, 0]}>
        <torusGeometry args={[1.92, 0.015, 14, isMobile ? 56 : 80]} />
        <meshStandardMaterial
          color="#FF9F1C"
          emissive="#FF6B00"
          emissiveIntensity={1.2}
          transparent
          opacity={0.6}
        />
      </mesh>
    </group>
  );
}

function CameraRig({
  pointerRef,
  isTouchDevice,
}: {
  pointerRef: React.MutableRefObject<PointerState>;
  isTouchDevice: boolean;
}) {
  useFrame((state) => {
    const cam = state.camera;
    const px = isTouchDevice ? 0 : pointerRef.current.x;
    const py = isTouchDevice ? 0 : pointerRef.current.y;
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, px * 0.22, 0.04);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, py * 0.16, 0.04);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

export function SpaceBackground3D({ pathname }: { pathname: string }) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [isTouchDevice, setIsTouchDevice] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(pointer: coarse)").matches
      : false
  );
  const pointerRef = useRef<PointerState>({ x: 0, y: 0 });

  useEffect(() => {
    const coarseQuery = window.matchMedia("(pointer: coarse)");

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTouchDevice(coarseQuery.matches);
    };

    const handleCoarseChange = (e: MediaQueryListEvent) => {
      setIsTouchDevice(e.matches);
      if (e.matches) {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (coarseQuery.matches || e.pointerType === "touch") {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
        return;
      }
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    coarseQuery.addEventListener("change", handleCoarseChange);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("resize", handleResize);
      coarseQuery.removeEventListener("change", handleCoarseChange);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{ touchAction: "pan-y" }}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden touch-pan-y"
    >
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 2]}
        camera={{ position: [0, 0, 6.2], fov: 45 }}
        gl={{
          antialias: !isMobile,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={0.75} />
        <hemisphereLight args={["#FFE4B5", "#241204", 0.9]} />
        <directionalLight position={[2, 4, 7]} intensity={1.8} color="#FFFFFF" />
        <pointLight position={[5, 4, 5]} intensity={2.4} color="#FFB347" />
        <pointLight position={[-5, -3, 4]} intensity={1.6} color="#F7931A" />

        <Environment resolution={isMobile ? 128 : 256}>
          <Lightformer
            form="rect"
            intensity={2.5}
            color="#FFFFFF"
            position={[0, 3, 5]}
            scale={[8, 4, 1]}
          />
          <Lightformer
            form="ring"
            intensity={2.2}
            color="#FFB347"
            position={[4, 2, 4]}
            scale={4}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#F7931A"
            position={[-5, -2, 3]}
            scale={[6, 4, 1]}
          />
        </Environment>

        <CameraRig pointerRef={pointerRef} isTouchDevice={isTouchDevice} />
        <Starfield isMobile={isMobile} pointerRef={pointerRef} />
        <BlockchainCoinCore
          isMobile={isMobile}
          isTouchDevice={isTouchDevice}
          pathname={pathname}
          pointerRef={pointerRef}
        />
      </Canvas>
    </div>
  );
}
