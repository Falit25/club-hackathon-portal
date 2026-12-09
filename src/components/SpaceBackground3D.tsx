"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function createSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function Starfield({ isMobile }: { isMobile: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = isMobile ? 450 : 1200;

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

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.018;
    pointsRef.current.rotation.x += delta * 0.008;

    const targetX = state.pointer.x * 0.35;
    const targetY = state.pointer.y * 0.25;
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
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={isMobile ? 0.045 : 0.038}
        vertexColors
        transparent
        opacity={0.82}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function BlockchainCoinCore({ isMobile }: { isMobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const updateScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current =
        docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef.current;

    // Scroll-driven keyframes: Hero (right) -> Schedule (left bg) -> Form/Directory (right frame)
    let targetX = isMobile ? 0 : 2.35;
    let targetY = isMobile ? 1.15 : 0.15;
    let targetZ = isMobile ? -1.4 : 0;
    let targetScale = isMobile ? 0.68 : 1.08;

    if (scroll < 0.45) {
      const p = scroll / 0.45;
      targetX = THREE.MathUtils.lerp(isMobile ? 0 : 2.35, isMobile ? -0.6 : -2.25, p);
      targetY = THREE.MathUtils.lerp(isMobile ? 1.15 : 0.15, -0.25, p);
      targetZ = THREE.MathUtils.lerp(isMobile ? -1.4 : 0, -1.8, p);
      targetScale = THREE.MathUtils.lerp(isMobile ? 0.68 : 1.08, isMobile ? 0.55 : 0.84, p);
    } else {
      const p = (scroll - 0.45) / 0.55;
      targetX = THREE.MathUtils.lerp(isMobile ? -0.6 : -2.25, isMobile ? 0.4 : 2.15, p);
      targetY = THREE.MathUtils.lerp(-0.25, -0.1, p);
      targetZ = THREE.MathUtils.lerp(-1.8, -1.1, p);
      targetScale = THREE.MathUtils.lerp(isMobile ? 0.55 : 0.84, isMobile ? 0.6 : 0.94, p);
    }

    // Subtle float + mouse parallax
    const floatY = Math.sin(t * 1.1) * 0.12;
    const mouseOffsetX = state.pointer.x * 0.25;
    const mouseOffsetY = state.pointer.y * 0.2;

    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX + mouseOffsetX,
      0.06
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY + floatY + mouseOffsetY,
      0.06
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetZ,
      0.06
    );

    const nextScale = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      0.06
    );
    groupRef.current.scale.setScalar(nextScale);

    // Continuous spin + scroll-linked twist
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      t * 0.35 + scroll * Math.PI * 2.2 + state.pointer.x * 0.3,
      0.08
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      Math.sin(t * 0.5) * 0.14 + scroll * 0.4 - state.pointer.y * 0.2,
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
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= delta * 0.6;
      innerCoreRef.current.rotation.x += delta * 0.3;
    }
  });

  return (
    <group ref={groupRef} position={[2.35, 0.15, 0]}>
      {/* Metallic Orange Outer Coin Rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.12, 24, 64]} />
        <meshStandardMaterial
          color="#F7931A"
          metalness={0.88}
          roughness={0.2}
          emissive="#FF6B00"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Coin Inner Obsidian Disc */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.08, 1.08, 0.14, 48]} />
        <meshStandardMaterial
          color="#0a090d"
          metalness={0.75}
          roughness={0.35}
        />
      </mesh>

      {/* Embossed Inner Glowing Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.08]}>
        <torusGeometry args={[0.82, 0.025, 16, 48]} />
        <meshStandardMaterial
          color="#FF9F1C"
          emissive="#F7931A"
          emissiveIntensity={1.4}
          roughness={0.2}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.08]}>
        <torusGeometry args={[0.82, 0.025, 16, 48]} />
        <meshStandardMaterial
          color="#FF9F1C"
          emissive="#F7931A"
          emissiveIntensity={1.4}
          roughness={0.2}
        />
      </mesh>

      {/* Center Geometric Blockchain Core (Octahedron) */}
      <mesh ref={innerCoreRef}>
        <octahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial
          color="#F7931A"
          metalness={0.9}
          roughness={0.15}
          emissive="#FF6B00"
          emissiveIntensity={0.7}
          wireframe
        />
      </mesh>

      {/* Orbital Energy Ring 1 */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
        <torusGeometry args={[1.65, 0.018, 16, 80]} />
        <meshStandardMaterial
          color="#FF9F1C"
          emissive="#F7931A"
          emissiveIntensity={1.5}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Orbital Energy Ring 2 */}
      <mesh ref={ring2Ref} rotation={[-Math.PI / 3.5, -0.3, 0]}>
        <torusGeometry args={[1.95, 0.014, 16, 80]} />
        <meshStandardMaterial
          color="#FF6B00"
          emissive="#FF8C1A"
          emissiveIntensity={1.2}
          transparent
          opacity={0.55}
        />
      </mesh>
    </group>
  );
}

function CameraRig() {
  useFrame((state) => {
    const cam = state.camera;
    cam.position.x = THREE.MathUtils.lerp(
      cam.position.x,
      state.pointer.x * 0.22,
      0.04
    );
    cam.position.y = THREE.MathUtils.lerp(
      cam.position.y,
      state.pointer.y * 0.16,
      0.04
    );
    cam.lookAt(0, 0, 0);
  });
  return null;
}

export function SpaceBackground3D() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.2], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[5, 5, 5]} intensity={2.2} color="#FF9F1C" />
        <pointLight position={[-5, -4, 3]} intensity={1.4} color="#FF6B00" />
        <directionalLight position={[0, 4, 6]} intensity={1.1} color="#ffffff" />

        <CameraRig />
        <Starfield isMobile={isMobile} />
        <BlockchainCoinCore isMobile={isMobile} />
      </Canvas>
    </div>
  );
}
