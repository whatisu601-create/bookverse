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
    { x: -1.65, h: 1.48, w: 0.48, d: 0.2, color: "#302650", tilt: -0.09 },
    { x: -1.05, h: 1.72, w: 0.52, d: 0.22, color: "#344d70", tilt: 0.035 },
    { x: -0.39, h: 1.34, w: 0.46, d: 0.19, color: "#172d3b", tilt: 0.07 },
    { x: 0.22, h: 1.62, w: 0.5, d: 0.21, color: "#51406f", tilt: -0.035 },
    { x: 0.87, h: 1.43, w: 0.47, d: 0.2, color: "#244b59", tilt: 0.055 },
    { x: 1.48, h: 1.7, w: 0.51, d: 0.22, color: "#292b49", tilt: -0.06 },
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
        <Float key={book.x} speed={reducedMotion ? 0 : 0.45 + index * 0.06} floatIntensity={reducedMotion ? 0 : 0.07} rotationIntensity={reducedMotion ? 0 : 0.025}>
          <group position={[book.x, book.h / 2 - 0.2, 0]} rotation={[0, book.tilt, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[book.w, book.h, book.d]} />
              <meshPhysicalMaterial color={book.color} roughness={0.3} metalness={0.48} clearcoat={0.85} clearcoatRoughness={0.22} />
            </mesh>
            <mesh position={[0.012, 0, book.d / 2 + 0.006]}>
              <boxGeometry args={[book.w * 0.82, book.h * 0.82, 0.012]} />
              <meshStandardMaterial color="#9d91e8" roughness={0.28} metalness={0.62} emissive="#473d9c" emissiveIntensity={0.12} />
            </mesh>
            <mesh position={[book.w / 2 + 0.025, 0, 0]}>
              <boxGeometry args={[0.055, book.h * 0.98, book.d * 0.94]} />
              <meshStandardMaterial color="#d9deeb" roughness={0.82} />
            </mesh>
          </group>
        </Float>
      ))}
      <mesh position={[0, -0.25, -0.08]} receiveShadow castShadow>
        <boxGeometry args={[4.6, 0.16, 0.85]} />
        <meshPhysicalMaterial color="#151927" roughness={0.3} metalness={0.62} clearcoat={0.7} />
      </mesh>
      <mesh position={[0, -0.36, -0.08]}>
        <boxGeometry args={[4.45, 0.055, 0.78]} />
        <meshStandardMaterial color="#5ed9ed" roughness={0.26} metalness={0.72} emissive="#126b8c" emissiveIntensity={0.2} />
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
        <pointLight position={[3, 2, 1]} intensity={1.45} color="#9b7cff" />
        <pointLight position={[-3, -1, 2]} intensity={1.15} color="#55dced" />
        <ShelfBooks reducedMotion={reducedMotion} />
        <ContactShadows position={[0, -0.34, -0.4]} opacity={0.3} scale={6} blur={2.6} far={3} />
      </Canvas>
      <span className="catalogue-world-caption">THE BOOKVERSE COLLECTION / 3D SHELF · MOVE OR DRAG TO EXPLORE</span>
    </div>
  );
}
