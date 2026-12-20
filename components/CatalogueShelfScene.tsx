"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, ContactShadows } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function ShelfBooks({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pointerTarget = useRef(new THREE.Vector2(0, 0));
  useFrame((state, delta) => {
    if (!group.current || reducedMotion) return;
    const ambientTurn = Math.sin(state.clock.elapsedTime * 0.18) * 0.045;
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      ambientTurn + pointerTarget.current.y,
      2.2,
      delta
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      pointerTarget.current.x,
      2.2,
      delta
    );
  });

  const books = [
    { x: -1.65, h: 1.48, w: 0.48, d: 0.2, color: "#59634b", tilt: -0.09 },
    { x: -1.05, h: 1.72, w: 0.52, d: 0.22, color: "#a78a59", tilt: 0.035 },
    { x: -0.39, h: 1.34, w: 0.46, d: 0.19, color: "#343d35", tilt: 0.07 },
    { x: 0.22, h: 1.62, w: 0.5, d: 0.21, color: "#7b6244", tilt: -0.035 },
    { x: 0.87, h: 1.43, w: 0.47, d: 0.2, color: "#59634b", tilt: 0.055 },
    { x: 1.48, h: 1.7, w: 0.51, d: 0.22, color: "#343d35", tilt: -0.06 },
  ];

  return (
    <group
      ref={group}
      onPointerMove={(event) => {
        if (reducedMotion) return;
        pointerTarget.current.set(-event.pointer.y * 0.075, event.pointer.x * 0.11);
      }}
      onPointerLeave={() => pointerTarget.current.set(0, 0)}
    >
      {books.map((book, index) => (
        <Float key={book.x} speed={reducedMotion ? 0 : 0.45 + index * 0.06} floatIntensity={0.07} rotationIntensity={0.025}>
          <group position={[book.x, book.h / 2 - 0.2, 0]} rotation={[0, book.tilt, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[book.w, book.h, book.d]} />
              <meshStandardMaterial color={book.color} roughness={0.52} metalness={0.08} />
            </mesh>
            <mesh position={[0.012, 0, book.d / 2 + 0.006]}>
              <boxGeometry args={[book.w * 0.82, book.h * 0.82, 0.012]} />
              <meshStandardMaterial color="#c7aa70" roughness={0.4} metalness={0.35} />
            </mesh>
            <mesh position={[book.w / 2 + 0.025, 0, 0]}>
              <boxGeometry args={[0.055, book.h * 0.98, book.d * 0.94]} />
              <meshStandardMaterial color="#d9cdb2" roughness={0.9} />
            </mesh>
          </group>
        </Float>
      ))}
      <mesh position={[0, -0.25, -0.08]} receiveShadow castShadow>
        <boxGeometry args={[4.6, 0.16, 0.85]} />
        <meshStandardMaterial color="#4a3c29" roughness={0.38} metalness={0.18} />
      </mesh>
      <mesh position={[0, -0.36, -0.08]}>
        <boxGeometry args={[4.45, 0.055, 0.78]} />
        <meshStandardMaterial color="#b18d55" roughness={0.34} metalness={0.45} />
      </mesh>
    </group>
  );
}

export default function CatalogueShelfScene() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <div className="catalogue-world" role="img" aria-label="A softly illuminated three-dimensional bookshelf with six floating book volumes; move the pointer or drag to change the viewing angle">
      <div className="catalogue-world-glow" />
      <Canvas camera={{ position: [0, 1.15, 7.2], fov: 34 }} dpr={[1, 1.35]} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} shadows>
        <ambientLight intensity={1.1} />
        <directionalLight position={[-3, 5, 5]} intensity={2.2} castShadow />
        <pointLight position={[3, 2, 1]} intensity={1.3} color="#d9bd82" />
        <ShelfBooks reducedMotion={reducedMotion} />
        <ContactShadows position={[0, -0.34, -0.4]} opacity={0.3} scale={6} blur={2.6} far={3} />
      </Canvas>
      <span className="catalogue-world-caption">THE BOOKVERSE COLLECTION / 3D SHELF · MOVE OR DRAG TO EXPLORE</span>
    </div>
  );
}
