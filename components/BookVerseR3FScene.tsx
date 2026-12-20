"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, ContactShadows } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type BookProps = {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  color: string;
  delay: number;
  reducedMotion: boolean;
};

function FloatingBook({ position, rotation, scale, color, delay, reducedMotion }: BookProps) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    if (!group.current || reducedMotion) return;
    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, target.current.x, 3, delta);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, target.current.y, 3, delta);
    group.current.rotation.y = rotation[1] + pointer.current.x * 0.16 + Math.sin(state.clock.elapsedTime * 0.45 + delay) * 0.035;
    group.current.rotation.x = rotation[0] + pointer.current.y * 0.1;
  });

  return (
    <Float speed={reducedMotion ? 0 : 0.75 + delay * 0.12} rotationIntensity={reducedMotion ? 0 : 0.08} floatIntensity={reducedMotion ? 0 : 0.18}>
      <group
        ref={group}
        position={position}
        rotation={rotation}
        scale={scale}
        onPointerMove={(event) => {
          target.current.x = (event.point.x - position[0]) * 0.18;
          target.current.y = (event.point.y - position[1]) * 0.18;
        }}
        onPointerOut={() => {
          target.current.x = 0;
          target.current.y = 0;
        }}
      >
        {/* Page block */}
        <mesh castShadow receiveShadow position={[0.035, 0, 0]}>
          <boxGeometry args={[1.48, 2.04, 0.19]} />
          <meshStandardMaterial color="#d9cdb2" roughness={0.92} />
        </mesh>
        {/* Front and back covers */}
        <mesh castShadow position={[0, 0, 0.115]}>
          <boxGeometry args={[1.55, 2.12, 0.055]} />
          <meshPhysicalMaterial color={color} roughness={0.24} metalness={0.72} clearcoat={1} clearcoatRoughness={0.16} />
        </mesh>
        <mesh castShadow position={[0, 0, -0.115]}>
          <boxGeometry args={[1.55, 2.12, 0.055]} />
          <meshStandardMaterial color={color} roughness={0.62} />
        </mesh>
        {/* Spine */}
        <mesh castShadow position={[-0.79, 0, 0]}>
          <boxGeometry args={[0.08, 2.12, 0.25]} />
          <meshPhysicalMaterial color="#171326" roughness={0.3} metalness={0.58} clearcoat={0.8} />
        </mesh>
        {/* Restrained gold cover embossing */}
        <mesh position={[0.03, 0.77, 0.146]}>
          <boxGeometry args={[1.18, 0.018, 0.008]} />
          <meshStandardMaterial color="#c5a66c" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0.03, -0.77, 0.146]}>
          <boxGeometry args={[1.18, 0.018, 0.008]} />
          <meshStandardMaterial color="#c5a66c" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0.03, 0.03, 0.148]}>
          <boxGeometry args={[0.58, 0.025, 0.009]} />
          <meshStandardMaterial color="#d8bd86" metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[0.03, -0.1, 0.148]}>
          <boxGeometry args={[0.38, 0.012, 0.009]} />
          <meshStandardMaterial color="#d8bd86" metalness={0.45} roughness={0.4} />
        </mesh>
        {/* Fine cyan inlay catches the cool scene lighting */}
        <mesh position={[0.03, 0.62, 0.149]}>
          <boxGeometry args={[0.72, 0.009, 0.008]} />
          <meshStandardMaterial color="#74d9ff" emissive="#167ba8" emissiveIntensity={0.22} metalness={0.65} roughness={0.28} />
        </mesh>
      </group>
    </Float>
  );
}

function BookSculpture() {
  const group = useRef<THREE.Group>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useFrame((state, delta) => {
    if (!group.current || reducedMotion) return;
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      Math.sin(state.clock.elapsedTime * 0.2) * 0.035,
      1.2,
      delta
    );
  });

  return (
    <group ref={group}>
      <FloatingBook position={[-1.25, -0.02, -0.18]} rotation={[0.08, -0.28, -0.12]} scale={0.78} color="#29204f" delay={0.2} reducedMotion={reducedMotion} />
      <FloatingBook position={[0.02, 0.18, 0.22]} rotation={[-0.04, 0.2, 0.035]} scale={0.92} color="#263d66" delay={1.1} reducedMotion={reducedMotion.current} />
      <FloatingBook position={[1.28, -0.08, -0.12]} rotation={[0.06, 0.42, 0.12]} scale={0.74} color="#172b3a" delay={2.1} reducedMotion={reducedMotion.current} />
    </group>
  );
}

export default function BookVerseR3FScene() {
  return (
    <div className="book-scene book-scene-webgl" role="img" aria-label="Interactive real-time 3D sculpture of three floating books with layered covers, page blocks, lighting and depth">
      <div className="scene-halo" />
      <div className="webgl-book-label webgl-label-left">IDEAS / CULTURE</div>
      <Canvas
        camera={{ position: [0, 0, 6.4], fov: 34 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        shadows
        style={{ position: "absolute", inset: 0 }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[-3, 5, 5]} intensity={2.3} castShadow />
        <pointLight position={[3, 1, 2]} intensity={1.35} color="#9b79ff" />
        <pointLight position={[-3, -1, -2]} intensity={1.05} color="#4bd8ff" />
        <pointLight position={[0, 3, 1]} intensity={0.7} color="#d8c5ff" />
        <BookSculpture />
        <ContactShadows position={[0, -1.75, -0.8]} opacity={0.28} scale={5.5} blur={2.8} far={3.5} />
      </Canvas>
      <div className="webgl-book-label webgl-label-right">BOOKVERSE ORIGINALS</div>
      <div className="scene-floor" />
      <div className="scene-caption"><span>THE LIBRARY, REIMAGINED</span><span>REAL-TIME 3D / VOL. 002</span></div>
    </div>
  );
}
