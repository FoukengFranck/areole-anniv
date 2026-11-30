"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import StackCard, { type CardSide } from "./StackCard";
import type { MemoryMedia } from "@/lib/types";

const LABELS = {
  previous: "Souvenir précédent",
  next: "Souvenir suivant",
  group: "Boîte à souvenirs",
  hint: "Fais glisser les cartes",
};

const NAV_BUTTON =
  "flex h-12 w-12 items-center justify-center rounded-full border border-bronze/60 bg-ivory/80 text-ink shadow-soft transition-colors duration-300 hover:bg-butter disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ivory/80";

type StackState = {
  current: number;
  /** Côté de sortie de chaque carte déjà passée */
  sides: Record<number, CardSide>;
};

type CardStackProps = {
  items: MemoryMedia[];
  /** Appelée quand on clique sur la carte du dessus (agrandir / lire) */
  onOpen?: (item: MemoryMedia) => void;
  /** Désactive les flèches du clavier (par exemple pendant une fenêtre ouverte) */
  disableKeys?: boolean;
};

export default function CardStack({
  items,
  onOpen,
  disableKeys = false,
}: CardStackProps) {
  const last = items.length - 1;
  const [state, setState] = useState<StackState>({ current: 0, sides: {} });
  const { current, sides } = state;

  const goNext = useCallback(
    (side: CardSide = -1) => {
      setState((prev) =>
        prev.current >= last
          ? prev
          : {
              current: prev.current + 1,
              sides: { ...prev.sides, [prev.current]: side },
            },
      );
    },
    [last],
  );

  const goPrevious = useCallback(() => {
    setState((prev) =>
      prev.current <= 0 ? prev : { ...prev, current: prev.current - 1 },
    );
  }, []);

  // Flèches gauche et droite du clavier.
  useEffect(() => {
    if (disableKeys) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrevious();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [disableKeys, goNext, goPrevious]);

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div
        className="relative"
        role="group"
        aria-roledescription="carrousel"
        aria-label={LABELS.group}
        style={{
          height: "min(52dvh, 26rem)",
          width: "calc(min(52dvh, 26rem) * 0.75)",
          maxWidth: "80vw",
          perspective: 1200,
        }}
      >
        {items.map((item, index) => {
          const offset = index - current;
          // Seules les cartes proches sont affichées : les autres médias
          // ne sont pas chargés.
          if (offset < -1 || offset > 3) return null;

          return (
            <StackCard
              key={item.id}
              item={item}
              offset={offset}
              side={sides[index] ?? -1}
              canSwipe={index < last}
              onSwipe={goNext}
              onOpen={onOpen}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={goPrevious}
          disabled={current === 0}
          aria-label={LABELS.previous}
          className={NAV_BUTTON}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <p
          aria-live="polite"
          className="min-w-14 text-center font-body text-sm tabular-nums text-ink/70"
        >
          {current + 1} / {items.length}
        </p>

        <button
          type="button"
          onClick={() => goNext()}
          disabled={current === last}
          aria-label={LABELS.next}
          className={NAV_BUTTON}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <p
        className={`font-body text-xs text-ink/70 transition-opacity duration-500 ${
          items.length > 1 && current === 0 ? "opacity-100" : "opacity-0"
        }`}
      >
        {LABELS.hint}
      </p>
    </div>
  );
}
