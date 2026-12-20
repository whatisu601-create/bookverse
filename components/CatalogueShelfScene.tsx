"use client";

import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, ContactShadows } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type CatalogueShelfBook = {
  title: string;
  slug: string;
  coverUrl?: string | null;
};

const palette = ["#302650", "#344d70", "#172d3b", "#51406f", "#244b59", "#292b49"];

function ShelfBooks({ books, reducedMotion }: { books: CatalogueShelfBook[]; reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pointerTarget = useRef(new THREE.Vector2(0, 0));
  useFrame((state, delta) => {
    if (!group.current || reducedMotion) return;
    const ambientTurn = Math.sin(state.clock.elapsedTime * 0.18) * 0.045;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, ambientTurn + pointerTarget.current.y, 2.2, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, pointerTarget.current.x, 2.2, delta);
  });

  const visibleBooks = books.slice(0, 6);
  const count = visibleBooks.length;
  return (
    <group
      ref={group}
      onPointerMove={(event) => {
        if (reducedMotion) return;
        pointerTarget.current.set(-event.pointer.y * 0.075, event.pointer.x * 0.11);
      }}
      onPointerLeave={() => pointerTarget.current.set(0, 0)}
    >
      {visibleBooks.map((book, index) => {
        const h = 1.34 + ((index * 7) % 5) * 0.085;
        const w = 0.45 + (index % 3) * 0.025;
        const d = 0.19 + (index % 2) * 0.025;
        const x = (index - (count - 1) / 2) * 0.61;
        const tilt = ((index % 3) - 1) * 0.055;
        return (
          <Float key={book.slug} speed={reducedMotion ? 0 : 0.45 + index * 0.06} floatIntensity={reducedMotion ? 0 : 0.07} rotationIntensity={reducedMotion ? 0 : 0.025}>
            <group position={[x, h / 2 - 0.2, 0]} rotation={[0, tilt, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[w, h, d]} />
                <meshPhysicalMaterial color={palette[index % palette.length]} roughness={0.3} metalness={0.48} clearcoat={0.85} clearcoatRoughness={0.22} />
              </mesh>
              <mesh position={[0.012, 0, d / 2 + 0.006]}>
                <boxGeometry args={[w * 0.82, h * 0.82, 0.012]} />
                <meshStandardMaterial color="#9d91e8" roughness={0.28} metalness={0.62} emissive="#473d9c" emissiveIntensity={0.12} />
              </mesh>
              <mesh position={[w / 2 + 0.025, 0, 0]}>
                <boxGeometry args={[0.055, h * 0.98, d * 0.94]} />
                <meshStandardMaterial color="#d9deeb" roughness={0.82} />
              </mesh>
            </group>
          </Float>
        );
      })}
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

export default function CatalogueShelfScene({ books }: { books: CatalogueShelfBook[] }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const visibleBooks = books.slice(0, 6);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <section className="catalogue-world" aria-label="Three-dimensional shelf featuring published BookVerse titles">
      <div className="catalogue-world-glow" />
      <Canvas camera={{ position: [0, 1.15, 7.2], fov: 34 }} dpr={[1, 1.35]} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} shadows>
        <ambientLight intensity={1.1} />
        <directionalLight position={[-3, 5, 5]} intensity={2.2} castShadow />
        <pointLight position={[3, 2, 1]} intensity={1.45} color="#9b7cff" />
        <pointLight position={[-3, -1, 2]} intensity={1.15} color="#55dced" />
        <ShelfBooks books={visibleBooks} reducedMotion={reducedMotion} />
        <ContactShadows position={[0, -0.34, -0.4]} opacity={0.3} scale={6} blur={2.6} far={3} />
      </Canvas>
      {visibleBooks.length > 0 ? (
        <nav className="catalogue-world-index" aria-label="Books featured on the 3D shelf">
          {visibleBooks.map((book) => (
            <Link className="catalogue-world-book" href={`/book/${book.slug}`} key={book.slug}>
              {book.coverUrl && <img src={book.coverUrl} alt="" loading="lazy" />}
              <span>{book.title}</span>
            </Link>
          ))}
          {books.length > 6 && <span className="catalogue-world-more">+{books.length - 6} MORE</span>}
        </nav>
      ) : (
        <p className="catalogue-world-empty">Your search has left this shelf waiting for a title.</p>
      )}
      <span className="catalogue-world-caption">THE PUBLISHED COLLECTION / 3D SHELF · MOVE OR DRAG TO EXPLORE</span>
    </section>
  );
}
