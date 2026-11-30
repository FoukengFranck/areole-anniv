"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RotateCcw, Sparkles } from "lucide-react";
import Confetti from "@/components/finale/Confetti";
import StarField from "@/components/finale/StarField";
import { PRIMARY_BUTTON } from "@/components/ui/styles";
import { siteConfig } from "@/lib/config";
import { personalize } from "@/lib/personalize";

type FinaleSceneProps = {
  onReplay: () => void;
};

export default function FinaleScene({ onReplay }: FinaleSceneProps) {
  const { finale } = siteConfig;
  const reducedMotion = useReducedMotion();
  const titleRef = useRef<HTMLHeadingElement>(null);

  const words = personalize(finale.title).split(" ");

  // Place le focus sur le titre à l'arrivée de la scène.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <StarField />
      {!reducedMotion && <Confetti />}

      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center justify-center gap-8 px-6 py-16 text-center">
        <div className="relative flex flex-col items-center gap-6">
          {/* Lueur derrière le titre */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[240%] w-[150%] -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2, delay: 0.3 }}
          >
            <motion.div
              className="h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(244,215,110,0.45) 0%, rgba(255,248,232,0) 68%)",
              }}
              animate={{ opacity: [0.7, 1, 0.7], scale: [1, 1.06, 1] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>

          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
          >
            <Sparkles className="h-10 w-10 text-bronze" aria-hidden="true" />
          </motion.div>

          <h1
            ref={titleRef}
            tabIndex={-1}
            className="relative font-display font-semibold text-ink outline-none"
            style={{
              fontSize: "clamp(2.4rem, 11vw, 5rem)",
              lineHeight: 1.05,
            }}
          >
            {words.map((word, index) => (
              <motion.span
                key={`${word}-${index}`}
                className="inline-block"
                initial={{ opacity: 0, y: "0.4em", filter: "blur(8px)" }}
                animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
                transition={{
                  duration: 0.9,
                  delay: 0.9 + index * 0.25,
                  ease: "easeOut",
                }}
              >
                {word}
                {index < words.length - 1 ? "\u00A0" : ""}
              </motion.span>
            ))}
          </h1>
        </div>

        <motion.p
          className="relative max-w-xl whitespace-pre-line font-hand text-3xl leading-snug text-ink sm:text-4xl"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 2.2, ease: "easeOut" }}
        >
          {personalize(finale.message)}
        </motion.p>

        <motion.div
          className="relative"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 3.4, ease: "easeOut" }}
        >
          <button type="button" onClick={onReplay} className={PRIMARY_BUTTON}>
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            {finale.replayButton}
          </button>
        </motion.div>
      </main>
    </>
  );
}
