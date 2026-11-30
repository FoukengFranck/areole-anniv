import styles from "./cake.module.css";
import type { CSSProperties } from "react";

type CakeProps = {
  /** true : bougies allumées, false : bougies éteintes */
  lit: boolean;
  className?: string;
};

const CANDLES = [
  { x: 124, delay: "0s" },
  { x: 160, delay: "-0.5s" },
  { x: 196, delay: "-0.9s" },
];

export default function Cake({ lit, className }: CakeProps) {
  return (
    <svg
      viewBox="0 0 320 300"
      className={className}
      role="img"
      aria-label={
        lit
          ? "Un gâteau d'anniversaire avec trois bougies allumées"
          : "Un gâteau d'anniversaire avec trois bougies éteintes"
      }
    >
      <defs>
        <radialGradient id="cake-glow">
          <stop offset="0%" stopColor="#f4d76e" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#f4d76e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cake-bottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8e7a1" />
          <stop offset="100%" stopColor="#efd783" />
        </linearGradient>
        <linearGradient id="cake-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4d76e" />
          <stop offset="100%" stopColor="#e6c35a" />
        </linearGradient>
      </defs>

      {/* Assiette */}
      <ellipse
        cx="160"
        cy="266"
        rx="138"
        ry="14"
        fill="#c9a45c"
        opacity="0.35"
      />
      <ellipse
        cx="160"
        cy="262"
        rx="128"
        ry="11"
        fill="#fffdf8"
        stroke="#c9a45c"
        strokeWidth="1.5"
      />

      {/* Étage du bas */}
      <rect
        x="50"
        y="186"
        width="220"
        height="76"
        rx="10"
        fill="url(#cake-bottom)"
      />
      <rect x="50" y="186" width="220" height="16" rx="8" fill="#fffdf8" />
      <rect x="70" y="190" width="14" height="28" rx="7" fill="#fffdf8" />
      <rect x="118" y="190" width="14" height="20" rx="7" fill="#fffdf8" />
      <rect x="168" y="190" width="14" height="32" rx="7" fill="#fffdf8" />
      <rect x="222" y="190" width="14" height="22" rx="7" fill="#fffdf8" />
      {[70, 108, 146, 184, 222].map((cx) => (
        <circle key={cx} cx={cx + 10} cy="244" r="4" fill="#c9a45c" />
      ))}

      {/* Étage du haut */}
      <rect
        x="95"
        y="124"
        width="130"
        height="64"
        rx="10"
        fill="url(#cake-top)"
      />
      <rect x="95" y="124" width="130" height="14" rx="7" fill="#fffdf8" />
      <rect x="112" y="128" width="12" height="26" rx="6" fill="#fffdf8" />
      <rect x="150" y="128" width="12" height="18" rx="6" fill="#fffdf8" />
      <rect x="190" y="128" width="12" height="30" rx="6" fill="#fffdf8" />
      {[120, 150, 180, 210].map((cx) => (
        <circle
          key={cx}
          cx={cx}
          cy="174"
          r="3.5"
          fill="#fffdf8"
          opacity="0.9"
        />
      ))}

      {/* Bougies */}
      {CANDLES.map((c) => (
        <g key={c.x}>
          {/* Halo */}
          <circle
            cx={c.x}
            cy="64"
            r="34"
            fill="url(#cake-glow)"
            className={`${styles.glow} ${!lit ? styles.glowOff : ""}`}
          />

          {/* Corps de la bougie */}
          <g transform={`translate(${c.x} 84)`}>
            <rect
              x="-4.5"
              y="0"
              width="9"
              height="40"
              rx="2"
              fill="#fffdf8"
              stroke="#c9a45c"
              strokeWidth="1"
            />
            <line
              x1="-4.5"
              y1="10"
              x2="4.5"
              y2="6"
              stroke="#c9a45c"
              strokeWidth="1.5"
            />
            <line
              x1="-4.5"
              y1="22"
              x2="4.5"
              y2="18"
              stroke="#c9a45c"
              strokeWidth="1.5"
            />
            <line
              x1="-4.5"
              y1="34"
              x2="4.5"
              y2="30"
              stroke="#c9a45c"
              strokeWidth="1.5"
            />
          </g>

          {/* Mèche */}
          <rect
            x={c.x - 1}
            y="58"
            width="2"
            height="12"
            rx="1"
            fill="#343126"
          />

          {/* Fumée à l'extinction */}
          <g transform={`translate(${c.x} 82)`}>
            <path
              d="M0 0 C-6 -10 6 -18 0 -30"
              fill="none"
              stroke="#827b6b"
              strokeWidth="2"
              strokeLinecap="round"
              className={`${styles.smoke} ${!lit ? styles.smokeOn : ""}`}
            />
          </g>

          {/* Flamme */}
          <g transform={`translate(${c.x} 70)`}>
            <g
              className={`${styles.flame} ${!lit ? styles.flameOff : ""}`}
              style={{ animationDelay: c.delay }}
            >
              <path
                d="M0 -26 C9 -14 10 -3 0 4 C-10 -3 -9 -14 0 -26 Z"
                fill="#f4d76e"
              />
              <path
                d="M0 -14 C4 -8 5 -3 0 2 C-5 -3 -4 -8 0 -14 Z"
                fill="#fffdf8"
              />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
