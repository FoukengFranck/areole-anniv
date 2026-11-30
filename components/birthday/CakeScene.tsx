"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Sparkles, Wind } from "lucide-react";
import Cake from "./Cake";
import Halo from "./Halo";
import Particles from "./Particles";
import { useMusic } from "@/components/music/MusicProvider";
import { useBlowDetection } from "@/hooks/useBlowDetection";
import { siteConfig } from "@/lib/config";

/** Temps de calme pour faire son vœu avant de proposer de souffler. */
const WISH_DELAY_MS = 5000;

const PRIMARY_BUTTON =
  "inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 font-body text-base font-medium text-ink shadow-soft transition-all duration-300 hover:bg-butter hover:shadow-glow";

const SECONDARY_BUTTON =
  "inline-flex items-center gap-2 rounded-full border border-bronze px-6 py-3 font-body text-sm text-ink transition-colors duration-300 hover:bg-butter";

const FADE = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

type CakeSceneProps = {
  onContinue: () => void;
};

export default function CakeScene({ onContinue }: CakeSceneProps) {
  const { cake } = siteConfig;

  const [started, setStarted] = useState(false);
  const [wishReady, setWishReady] = useState(false);
  const [out, setOut] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const { status: musicStatus, unlock, play } = useMusic();

  /** Éteint les bougies, lance l'éclat et démarre la musique. */
  const celebrate = () => {
    if (out) return;
    setOut(true);
    setBurstKey((value) => value + 1);
    if (musicStatus === "idle" || musicStatus === "blocked") {
      void play();
    }
  };

  const { status, level, start, stop } = useBlowDetection({
    onBlow: celebrate,
    // Pendant les 5 secondes du vœu, on mesure seulement le bruit ambiant.
    calibrationMs: WISH_DELAY_MS,
  });

  const handleWish = () => {
    unlock();
    setStarted(true);
    void start();
  };

  const handleManual = () => {
    stop();
    celebrate();
  };

  // Les 5 secondes du vœu démarrent une fois la réponse du micro connue.
  useEffect(() => {
    if (!started || wishReady) return;
    if (status === "idle" || status === "requesting") return;

    const timer = window.setTimeout(() => setWishReady(true), WISH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [started, wishReady, status]);

  const phase = out ? "out" : !started ? "intro" : !wishReady ? "wish" : "blow";

  // Les phases « intro » et « wish » partagent le même texte.
  const textPhase = phase === "wish" ? "intro" : phase;

  const micMessage =
    status === "listening"
      ? cake.blowListening
      : status === "denied" || status === "unavailable"
        ? cake.micDenied
        : null;

  return (
    <>
      {burstKey > 0 && <Particles key={burstKey} variant="burst" />}

      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center justify-center gap-6 px-6 py-10 text-center">
        {/* Zone de texte */}
        <div
          className="flex min-h-36 w-full flex-col items-center justify-end"
          aria-live="polite"
        >
          <AnimatePresence mode="wait">
            {textPhase === "intro" && (
              <motion.h1
                key="intro"
                {...FADE}
                className="font-hand text-4xl leading-tight text-ink sm:text-5xl"
              >
                {cake.intro}
              </motion.h1>
            )}

            {textPhase === "blow" && (
              <motion.h1
                key="blow"
                {...FADE}
                className="font-display text-3xl font-medium leading-tight text-ink sm:text-4xl"
              >
                {cake.blowPrompt}
              </motion.h1>
            )}

            {textPhase === "out" && (
              <motion.div
                key="out"
                {...FADE}
                className="flex flex-col items-center gap-2"
              >
                <Sparkles className="h-6 w-6 text-bronze" aria-hidden="true" />
                <h1 className="font-display text-5xl font-semibold leading-none text-ink sm:text-6xl">
                  {cake.congratsTitle}
                </h1>
                <p className="font-hand text-3xl text-ink sm:text-4xl">
                  {cake.congratsText}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Gâteau */}
        <motion.div
          className="relative w-full max-w-xs sm:max-w-sm"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        >
          <Halo active={!out} />
          <Cake lit={!out} className="relative w-full drop-shadow-xl" />
        </motion.div>

        {/* Zone de boutons */}
        <div className="flex min-h-28 flex-col items-center justify-start">
          <AnimatePresence mode="wait">
            {phase === "intro" && (
              <motion.div key="wish-button" {...FADE}>
                <button
                  type="button"
                  onClick={handleWish}
                  className={PRIMARY_BUTTON}
                >
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                  {cake.wishButton}
                </button>
              </motion.div>
            )}

            {phase === "blow" && (
              <motion.div
                key="blow-controls"
                {...FADE}
                className="flex flex-col items-center gap-4"
              >
                <button
                  type="button"
                  onClick={handleManual}
                  className={SECONDARY_BUTTON}
                >
                  <Wind className="h-4 w-4" aria-hidden="true" />
                  {cake.manualButton}
                </button>

                {micMessage && (
                  <p className="max-w-xs font-body text-sm text-ink/70">
                    {micMessage}
                  </p>
                )}

                {status === "listening" && (
                  <div
                    aria-hidden="true"
                    className="h-1 w-32 overflow-hidden rounded-full bg-butter"
                  >
                    <div
                      className="h-full rounded-full bg-bronze transition-[width] duration-100"
                      style={{ width: `${Math.round(level * 100)}%` }}
                    />
                  </div>
                )}
              </motion.div>
            )}

            {phase === "out" && (
              <motion.div
                key="continue"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.6, ease: "easeOut" }}
              >
                <button
                  type="button"
                  onClick={onContinue}
                  className={PRIMARY_BUTTON}
                >
                  {cake.continueButton}
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}
