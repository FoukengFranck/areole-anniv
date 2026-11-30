"use client";

import { useMemo, type CSSProperties } from "react";
import styles from "./particles.module.css";

type ParticlesProps = {
  variant?: "ambient" | "burst";
  count?: number;
};

/** Générateur pseudo-aléatoire à graine fixe (mulberry32). */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Item = { id: number; style: CSSProperties; shape: "dot" | "star" };

function buildAmbient(count: number): Item[] {
  const random = createRandom(2024);
  return Array.from({ length: count }, (_, id) => {
    const size = 4 + random() * 9;
    return {
      id,
      shape: "dot" as const,
      style: {
        "--x": `${random() * 100}%`,
        "--size": `${size}px`,
        "--dur": `${9 + random() * 10}s`,
        "--delay": `${-random() * 18}s`,
        "--drift": `${(random() - 0.5) * 120}px`,
      } as CSSProperties,
    };
  });
}

function buildBurst(count: number): Item[] {
  const random = createRandom(77);
  return Array.from({ length: count }, (_, id) => {
    const angle = (id / count) * Math.PI * 2 + random() * 0.4;
    const distance = 90 + random() * 190;
    return {
      id,
      shape: id % 3 === 0 ? ("star" as const) : ("dot" as const),
      style: {
        "--size": `${7 + random() * 11}px`,
        "--dx": `${Math.cos(angle) * distance}px`,
        "--dy": `${Math.sin(angle) * distance - 20}px`,
        "--delay": `${random() * 0.15}s`,
      } as CSSProperties,
    };
  });
}

export default function Particles({
  variant = "ambient",
  count,
}: ParticlesProps) {
  const total = count ?? (variant === "ambient" ? 28 : 36);

  const items = useMemo(
    () => (variant === "ambient" ? buildAmbient(total) : buildBurst(total)),
    [variant, total],
  );

  if (variant === "ambient") {
    return (
      <div className={styles.field} aria-hidden="true">
        {items.map((item) => (
          <span key={item.id} className={styles.spark} style={item.style} />
        ))}
      </div>
    );
  }

  return (
    <div className={styles.burst} aria-hidden="true">
      {items.map((item) => (
        <span
          key={item.id}
          className={`${styles.piece} ${styles[item.shape]}`}
          style={item.style}
        />
      ))}
    </div>
  );
}
