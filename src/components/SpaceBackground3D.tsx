"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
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

function BitcoinEmblem({ zOffset, flip = false }: { zOffset: number; flip?: boolean }) {
  return (
    <group
      position={[0, 0, zOffset]}
      rotation={[0, flip ? Math.PI : 0, 0]}
    >
      {/* Vertical stem + top/bottom serifs */}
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

      {/* Upper B loop */}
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

      {/* Middle bar */}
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

      {/* Lower B loop */}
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

function BlockchainCoinCore({ isMobile }: { isMobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const scrollProgressRef = useRef(0);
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
  });

  return (
    <group ref={groupRef} position={[2.35, 0.15, 0]}>
      {/* Metallic Orange Coin Body (faces camera along Z) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.08, 1.08, coinDepth, 64]} />
        <meshStandardMaterial
          color="#F7931A"
          emissive="#D96B00"
          emissiveIntensity={0.3}
          metalness={0.55}
          roughness={0.28}
        />
      </mesh>

      {/* Flush Outer Raised Coin Rim (XY plane, aligned around cylinder edge) */}
      <mesh>
        <torusGeometry args={[1.08, 0.085, 24, 64]} />
        <meshStandardMaterial
          color="#FF9F1C"
          emissive="#D96B00"
          emissiveIntensity={0.35}
          metalness={0.65}
          roughness={0.22}
        />
      </mesh>

      {/* Embossed Inner Bevel Rings on Front & Back Faces */}
      <mesh position={[0, 0, coinDepth / 2 + 0.012]}>
        <torusGeometry args={[0.84, 0.022, 16, 64]} />
        <meshStandardMaterial
          color="#FFB347"
          emissive="#F7931A"
          emissiveIntensity={0.85}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0, -(coinDepth / 2 + 0.012)]}>
        <torusGeometry args={[0.84, 0.022, 16, 64]} />
        <meshStandardMaterial
          color="#FFB347"
          emissive="#F7931A"
          emissiveIntensity={0.85}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>

      {/* Crisp Solid Glowing Bitcoin Emblem on Both Faces (Zero Clipping) */}
      <BitcoinEmblem zOffset={coinDepth / 2 + 0.03} />
      <BitcoinEmblem zOffset={-(coinDepth / 2 + 0.03)} flip />

      {/* Orbital Energy Ring 1 (Outside Coin Radius) */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
        <torusGeometry args={[1.68, 0.02, 16, 80]} />
        <meshStandardMaterial
          color="#FFB347"
          emissive="#F7931A"
          emissiveIntensity={1.4}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Orbital Energy Ring 2 (Outside Coin Radius) */}
      <mesh ref={ring2Ref} rotation={[-Math.PI / 3.5, -0.3, 0]}>
        <torusGeometry args={[1.98, 0.015, 16, 80]} />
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

export function SpaceBackground3D({ showCoin = true }: { showCoin?: boolean }) {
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
        <ambientLight intensity={0.75} />
        <hemisphereLight args={["#FFE4B5", "#241204", 0.9]} />
        <directionalLight position={[2, 4, 7]} intensity={1.8} color="#FFFFFF" />
        <pointLight position={[5, 4, 5]} intensity={2.4} color="#FFB347" />
        <pointLight position={[-5, -3, 4]} intensity={1.6} color="#F7931A" />

        <Environment resolution={256}>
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

        <CameraRig />
        <Starfield isMobile={isMobile} />
        {showCoin && <BlockchainCoinCore isMobile={isMobile} />}
      </Canvas>
    </div>
  );
}
