"use client";

import { useState } from "react";

export default function BookVerseDimensionalMark({ variant = "stack" }: { variant?: "stack" | "orbit" }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  return (
    <div
      className={`bv-dimensional-mark bv-dimensional-mark-${variant}`}
      aria-hidden="true"
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        setTilt({
          x: ((event.clientY - rect.top) / rect.height - 0.5) * -10,
          y: ((event.clientX - rect.left) / rect.width - 0.5) * 14,
        });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div className="bv-mark-aura" />
      <div className="bv-mark-orbit bv-mark-orbit-one" />
      <div className="bv-mark-orbit bv-mark-orbit-two" />
      <div className="bv-mark-book bv-mark-book-back" style={{ transform: `translateZ(-24px) rotateX(${tilt.x - 12}deg) rotateY(${tilt.y + 22}deg) rotateZ(-13deg)` }}>
        <span /><i /><b />
      </div>
      <div className="bv-mark-book bv-mark-book-middle" style={{ transform: `translateZ(12px) rotateX(${tilt.x + 7}deg) rotateY(${tilt.y - 14}deg) rotateZ(9deg)` }}>
        <span /><i /><b />
      </div>
      <div className="bv-mark-book bv-mark-book-front" style={{ transform: `translateZ(42px) rotateX(${tilt.x - 3}deg) rotateY(${tilt.y + 5}deg) rotateZ(-4deg)` }}>
        <span /><i /><b />
      </div>
      <div className="bv-mark-floor" />
    </div>
  );
}
