"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronsRight, MailOpen } from "lucide-react";
import Envelope from "@/components/letter/Envelope";
import LetterPaper, { type LetterPart } from "@/components/letter/LetterPaper";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/components/ui/styles";
import { useTypewriter } from "@/hooks/useTypewriter";
import { siteConfig } from "@/lib/config";

type Phase = "closed" | "opening" | "reading";

/** Remplace {prenom} et {expediteur} dans les textes de la lettre. */
function personalize(text: string): string {
  return text
    .split("{prenom}")
    .join(siteConfig.friendName)
    .split("{expediteur}")
    .join(siteConfig.senderName);
}

type LetterSceneProps = {
  onContinue: () => void;
};

export default function LetterScene({ onContinue }: LetterSceneProps) {
  const { letter } = siteConfig;
  const reducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<Phase>("closed");
  const titleRef = useRef<HTMLHeadingElement>(null);

  const parts = useMemo<LetterPart[]>(
    () => [
      { kind: "greeting", text: personalize(letter.greeting) },
      ...letter.paragraphs.map((text) => ({
        kind: "paragraph" as const,
        text: personalize(text),
      })),
      { kind: "signature", text: personalize(letter.signature) },
    ],
    [letter],
  );

  const texts = useMemo(() => parts.map((part) => part.text), [parts]);

  const { shown, complete, skip } = useTypewriter(texts, {
    active: phase === "reading",
    instant: Boolean(reducedMotion),
  });

  // Place le focus sur le texte d'introduction à l'arrivée de la scène.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  // L'ouverture dure environ deux secondes, puis la lettre prend la place.
  useEffect(() => {
    if (phase !== "opening") return;

    const timer = window.setTimeout(
      () => setPhase("reading"),
      reducedMotion ? 300 : 2000,
    );
    return () => window.clearTimeout(timer);
  }, [phase, reducedMotion]);

  const handleOpen = () => {
    if (phase === "closed") setPhase("opening");
  };

  const handleSkip = () => {
    skip();
    document.getElementById("letter-paper")?.focus({ preventScroll: true });
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {phase !== "reading" ? (
          <motion.main
            key="envelope"
            className="relative z-10 mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center justify-center gap-10 px-6 py-12 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          >
            <div className="flex min-h-28 items-end">
              <AnimatePresence>
                {phase === "closed" && (
                  <motion.h1
                    key="teaser"
                    ref={titleRef}
                    tabIndex={-1}
                    className="font-hand text-4xl leading-tight text-ink outline-none sm:text-5xl"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    {letter.teaser}
                  </motion.h1>
                )}
              </AnimatePresence>
            </div>

            <Envelope
              open={phase !== "closed"}
              onClick={phase === "closed" ? handleOpen : undefined}
            />

            <div className="min-h-16">
              <AnimatePresence>
                {phase === "closed" && (
                  <motion.div
                    key="open-button"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
                  >
                    <button
                      type="button"
                      onClick={handleOpen}
                      className={PRIMARY_BUTTON}
                    >
                      <MailOpen className="h-5 w-5" aria-hidden="true" />
                      {letter.openButton}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.main>
        ) : (
          <motion.main
            key="letter"
            className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center justify-center gap-8 px-5 py-12"
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <LetterPaper parts={parts} shown={shown} complete={complete} />

            {complete && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.5, ease: "easeOut" }}
              >
                <button
                  type="button"
                  onClick={onContinue}
                  className={PRIMARY_BUTTON}
                >
                  {letter.continueButton}
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </motion.main>
        )}
      </AnimatePresence>

      {/* Bouton « tout afficher », toujours accessible pendant l'écriture */}
      <AnimatePresence>
        {phase === "reading" && !complete && (
          <motion.div
            key="skip"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4"
            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.8 }}
          >
            <button
              type="button"
              onClick={handleSkip}
              className={`${SECONDARY_BUTTON} pointer-events-auto bg-ivory/90 shadow-soft backdrop-blur`}
            >
              <ChevronsRight className="h-4 w-4" aria-hidden="true" />
              {letter.skipButton}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
