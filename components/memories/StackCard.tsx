"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "motion/react";
import MemoryCard from "./MemoryCard";
import type { MemoryMedia } from "@/lib/types";

export type CardSide = 1 | -1;

/** Apparence selon la position dans la pile (0 = dessus). */
const DEPTH = [
  { scale: 1, y: 0, z: 0, rotateZ: 0, opacity: 1 },
  { scale: 0.94, y: 16, z: -50, rotateZ: -3, opacity: 1 },
  { scale: 0.88, y: 32, z: -100, rotateZ: 3, opacity: 1 },
  { scale: 0.82, y: 44, z: -150, rotateZ: -2, opacity: 0 },
];

/** Carte déjà passée : elle s'efface après avoir quitté l'écran. */
const GONE = { scale: 1, y: 0, z: 0, rotateZ: 0, opacity: 0 };

const SPRING = { type: "spring" as const, stiffness: 260, damping: 28 };
const SWIPE_DISTANCE = 90;
const SWIPE_VELOCITY = 500;

const LABELS = {
  openPhoto: "Agrandir la photo",
  openVideo: "Lire la vidéo",
};

type StackCardProps = {
  item: MemoryMedia;
  /** 0 = carte du dessus, 1 = juste derrière, -1 = déjà passée */
  offset: number;
  /** Côté par lequel la carte est sortie (ou sortira) */
  side: CardSide;
  /** false pour la dernière carte : on ne peut pas aller plus loin */
  canSwipe: boolean;
  onSwipe: (side: CardSide) => void;
  onOpen?: (item: MemoryMedia) => void;
};

export default function StackCard({
  item,
  offset,
  side,
  canSwipe,
  onSwipe,
  onOpen,
}: StackCardProps) {
  const isTop = offset === 0;
  const isGone = offset < 0;

  const x = useMotionValue(
    isGone ? side * (typeof window === "undefined" ? 0 : window.innerWidth) : 0,
  );
  const rotate = useTransform(x, [-300, 0, 300], [-14, 0, 14]);
  const rotateY = useTransform(x, [-300, 0, 300], [10, 0, -10]);

  const draggedRef = useRef(false);

  // Envoie la carte hors de l'écran, ou la ramène au centre.
  useEffect(() => {
    const target = isGone ? side * window.innerWidth : 0;
    const controls = animate(x, target, SPRING);
    return () => controls.stop();
  }, [isGone, side, x]);

  const handleDragStart = () => {
    draggedRef.current = true;
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    // Empêche qu'un glissement soit pris pour un clic.
    window.setTimeout(() => {
      draggedRef.current = false;
    }, 60);

    const distance = info.offset.x;
    const fast = Math.abs(info.velocity.x) > SWIPE_VELOCITY;

    if (canSwipe && (Math.abs(distance) > SWIPE_DISTANCE || fast)) {
      onSwipe((distance || info.velocity.x) > 0 ? 1 : -1);
    } else {
      animate(x, 0, SPRING);
    }
  };

  const handleOpen = () => {
    if (!draggedRef.current) onOpen?.(item);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen?.(item);
    }
  };

  const target = isGone ? GONE : DEPTH[Math.min(offset, DEPTH.length - 1)];
  const interactive = isTop && Boolean(onOpen);
  const openLabel = item.type === "video" ? LABELS.openVideo : LABELS.openPhoto;

  return (
    <motion.div
      className={`absolute inset-0 ${isTop ? "" : "pointer-events-none"}`}
      style={{ zIndex: isGone ? 20 : 10 - offset }}
      initial={false}
      animate={target}
      transition={{
        ...SPRING,
        opacity: { duration: 0.2, delay: isGone ? 0.35 : 0 },
      }}
      aria-hidden={!isTop}
    >
      <motion.div
        className={`h-full w-full ${
          isTop ? "cursor-grab active:cursor-grabbing" : ""
        }`}
        style={{ x, rotate, rotateY, transformPerspective: 1000 }}
        drag={isTop ? "x" : false}
        dragMomentum={false}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={interactive ? handleOpen : undefined}
        onKeyDown={interactive ? handleKeyDown : undefined}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? `${openLabel} : ${item.caption}` : undefined}
      >
        <MemoryCard item={item} eager={offset <= 1} />
      </motion.div>
    </motion.div>
  );
}
