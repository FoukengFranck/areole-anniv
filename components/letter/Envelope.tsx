"use client";

import { motion } from "motion/react";
import { Heart } from "lucide-react";

type EnvelopeProps = {
  open: boolean;
  /** Clic sur l'enveloppe elle-même (en plus du bouton). */
  onClick?: () => void;
};

const BACK = "linear-gradient(180deg, #E6C766 0%, #DDBA55 100%)";
const POCKET = "linear-gradient(160deg, #F8E7A1 0%, #F4D76E 100%)";
const FLAP = "linear-gradient(180deg, #F4D76E 0%, #EED27C 100%)";
const SEAL =
  "radial-gradient(circle at 35% 30%, #E9C97E 0%, #C9A45C 60%, #A8863F 100%)";

const LETTER_LINES = [0.9, 0.7, 0.82, 0.5];

export default function Envelope({ open, onClick }: EnvelopeProps) {
  return (
    <motion.div
      aria-hidden="true"
      className={`relative ${onClick ? "cursor-pointer" : ""}`}
      style={{
        width: "min(82vw, 22rem)",
        aspectRatio: "3 / 2",
        perspective: 1200,
      }}
      animate={open ? { y: 0 } : { y: [0, -6, 0] }}
      transition={
        open
          ? { duration: 0.4 }
          : { duration: 4, repeat: Infinity, ease: "easeInOut" }
      }
      onClick={onClick}
    >
      {/* Ombre portée */}
      <div className="absolute inset-x-6 -bottom-3 h-6 rounded-full bg-ink/20 blur-xl" />

      {/* Fond de l'enveloppe */}
      <div
        className="absolute inset-0"
        style={{ background: BACK, borderRadius: 6, zIndex: 0 }}
      />

      {/* Lettre : glisse vers le haut quand l'enveloppe s'ouvre */}
      <motion.div
        className="absolute inset-x-[6%] bottom-[6%] top-[10%] rounded-sm bg-ivory shadow-soft"
        style={{ zIndex: 2 }}
        initial={false}
        animate={{ y: open ? "-55%" : "0%" }}
        transition={{
          duration: 0.9,
          delay: open ? 0.55 : 0,
          ease: "easeInOut",
        }}
      >
        <div className="flex h-full flex-col gap-2.5 px-4 pt-5">
          {LETTER_LINES.map((width, index) => (
            <span
              key={index}
              className="h-1 rounded-full bg-bronze/30"
              style={{ width: `${width * 100}%` }}
            />
          ))}
        </div>
      </motion.div>

      {/* Poche avant : tout sauf le triangle du rabat */}
      <div
        className="absolute inset-0"
        style={{
          background: POCKET,
          borderRadius: 6,
          zIndex: 3,
          clipPath: "polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)",
        }}
      />

      {/* Rabat : bascule vers l'arrière autour de son bord supérieur */}
      <motion.div
        className="absolute left-0 top-0 w-full"
        style={{
          height: "52%",
          originX: 0.5,
          originY: 0,
          background: FLAP,
          borderRadius: "6px 6px 0 0",
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
        }}
        initial={false}
        animate={{ rotateX: open ? 180 : 0, zIndex: open ? 1 : 4 }}
        transition={{
          rotateX: { duration: 0.8, ease: "easeInOut" },
          zIndex: { duration: 0.01, delay: 0.4 },
        }}
      />

      {/* Plis de l'enveloppe */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ zIndex: 5 }}
        viewBox="0 0 300 200"
        preserveAspectRatio="none"
      >
        <path
          d="M0 200 L150 104 L300 200"
          fill="none"
          stroke="#C9A45C"
          strokeOpacity="0.5"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M0 0 L150 104 L300 0"
          fill="none"
          stroke="#C9A45C"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Sceau */}
      <div
        className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2"
        style={{ zIndex: 6 }}
      >
        <motion.div
          className="flex h-12 w-12 items-center justify-center rounded-full text-ivory shadow-soft"
          style={{ background: SEAL }}
          animate={
            open
              ? { opacity: 0, scale: 0.5 }
              : { opacity: 1, scale: [1, 1.07, 1] }
          }
          transition={
            open
              ? { duration: 0.3 }
              : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <Heart className="h-5 w-5" fill="currentColor" />
        </motion.div>
      </div>
    </motion.div>
  );
}
