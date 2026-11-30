"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const SENTENCE_END = new Set([".", "!", "?", "…"]);
const CLAUSE_END = new Set([",", ";", ":"]);

/** Petite pause avant la première lettre. */
const FIRST_DELAY_MS = 600;
/** Durée visée pour l'écriture complète, quelle que soit la longueur. */
const TARGET_DURATION_MS = 20000;

type UseTypewriterOptions = {
  /** L'écriture ne démarre que lorsque ce booléen passe à true. */
  active: boolean;
  /** true : tout afficher immédiatement (animations réduites). */
  instant?: boolean;
};

export function useTypewriter(
  segments: string[],
  { active, instant = false }: UseTypewriterOptions,
) {
  const [typed, setTyped] = useState(0);
  const [skipped, setSkipped] = useState(false);

  const { chars, starts, total } = useMemo(() => {
    const all: string[] = [];
    const startIndexes = new Set<number>();

    segments.forEach((segment) => {
      startIndexes.add(all.length);
      all.push(...Array.from(segment));
    });

    return { chars: all, starts: startIndexes, total: all.length };
  }, [segments]);

  const baseDelay = Math.min(
    50,
    Math.max(16, TARGET_DURATION_MS / Math.max(total, 1)),
  );

  const finished = instant || skipped;
  const shown = finished ? total : Math.min(typed, total);
  const complete = shown >= total;

  useEffect(() => {
    if (!active || complete) return;

    let delay = baseDelay;

    if (typed === 0) {
      delay = FIRST_DELAY_MS;
    } else {
      const previous = chars[typed - 1];
      if (SENTENCE_END.has(previous)) delay += 260;
      else if (CLAUSE_END.has(previous)) delay += 110;
      if (starts.has(typed)) delay += 420;
    }

    const timer = window.setTimeout(() => {
      setTyped((value) => value + 1);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [active, complete, typed, chars, starts, baseDelay]);

  const skip = useCallback(() => setSkipped(true), []);

  return { shown, total, complete, skip };
}
