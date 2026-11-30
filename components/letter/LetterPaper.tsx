"use client";

import { useEffect, useMemo, useRef } from "react";
import { Feather } from "lucide-react";

export type LetterPart = {
  kind: "greeting" | "paragraph" | "signature";
  text: string;
};

type LetterPaperProps = {
  parts: LetterPart[];
  /** Nombre de caractères visibles sur l'ensemble de la lettre */
  shown: number;
  complete: boolean;
};

const PART_STYLES: Record<LetterPart["kind"], string> = {
  greeting: "mb-5 font-hand text-3xl leading-tight text-ink sm:text-4xl",
  paragraph: "mb-4 font-hand text-2xl leading-[1.45] text-ink sm:text-[1.7rem]",
  signature:
    "mt-8 text-right font-hand text-3xl leading-tight text-ink sm:text-4xl",
};

export default function LetterPaper({
  parts,
  shown,
  complete,
}: LetterPaperProps) {
  const rootRef = useRef<HTMLElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  const charsByPart = useMemo(
    () => parts.map((part) => Array.from(part.text)),
    [parts],
  );

  const offsets = useMemo(
    () =>
      charsByPart.reduce<number[]>((acc, chars, index) => {
        acc.push(
          index === 0 ? 0 : acc[index - 1] + charsByPart[index - 1].length,
        );
        return acc;
      }, []),
    [charsByPart],
  );

  // Place le focus sur la lettre à son apparition.
  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
  }, []);

  // Suit le curseur si l'écriture descend sous l'écran.
  useEffect(() => {
    if (complete || shown === 0 || shown % 20 !== 0) return;

    const caret = caretRef.current;
    if (!caret) return;

    const limit = window.innerHeight - 160;
    const bottom = caret.getBoundingClientRect().bottom;

    if (bottom > limit) {
      window.scrollBy({ top: bottom - limit + 120, behavior: "smooth" });
    }
  }, [shown, complete]);

  return (
    <article
      id="letter-paper"
      ref={rootRef}
      tabIndex={-1}
      className="relative w-full rounded-lg px-7 py-10 text-left shadow-lifted ring-1 ring-bronze/25 outline-none sm:px-12 sm:py-14"
      style={{
        background: "linear-gradient(180deg, #FFFDF8 0%, #FFF8E8 100%)",
      }}
    >
      {/* Liseré intérieur */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-md border border-bronze/25"
      />

      <Feather
        className="mx-auto mb-6 h-6 w-6 text-bronze"
        aria-hidden="true"
      />

      {/* Version complète pour les lecteurs d'écran */}
      <div className="sr-only">
        {parts.map((part, index) => (
          <p key={index}>{part.text}</p>
        ))}
      </div>

      {/* Version animée */}
      <div aria-hidden="true">
        {parts.map((part, index) => {
          const chars = charsByPart[index];
          const start = offsets[index];
          const visibleCount = Math.max(
            0,
            Math.min(chars.length, shown - start),
          );
          const hasCaret =
            !complete && shown >= start && shown < start + chars.length;

          return (
            <p key={index} className={PART_STYLES[part.kind]}>
              <span>{chars.slice(0, visibleCount).join("")}</span>
              {hasCaret && (
                <span
                  ref={caretRef}
                  className="relative inline-block h-0 w-0 align-baseline"
                >
                  <span className="absolute bottom-[-0.15em] left-0 h-[1.05em] w-0.5 animate-pulse bg-bronze" />
                </span>
              )}
              <span className="opacity-0">
                {chars.slice(visibleCount).join("")}
              </span>
            </p>
          );
        })}
      </div>
    </article>
  );
}
