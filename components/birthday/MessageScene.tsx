"use client";

import { useEffect, useRef, useState } from "react";
import { motion, type Variants } from "motion/react";
import { Gift, Sparkles } from "lucide-react";
import Particles from "./Particles";
import { PRIMARY_BUTTON } from "@/components/ui/styles";
import { siteConfig } from "@/lib/config";

/* ---------- Chronologie (en secondes) ---------- */
const ORNAMENT_DELAY = 2.7;
const PARAGRAPH_START = 3.2;
const PARAGRAPH_GAP = 0.9;

/* ---------- Animation du titre ---------- */
const titleVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.35, delayChildren: 0.9 } },
};

const wordVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055 } },
};

const letterVariants: Variants = {
  hidden: { opacity: 0, y: "0.35em", filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: "0em",
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: "easeOut" },
  },
};

const GOLD_LINE_LEFT = {
  background: "linear-gradient(to right, transparent, #C9A45C)",
};
const GOLD_LINE_RIGHT = {
  background: "linear-gradient(to left, transparent, #C9A45C)",
};

/**
 * Découpe le titre en mots. Un signe de ponctuation isolé (le « ! »)
 * est rattaché au mot précédent par une espace insécable.
 */
function splitTitle(title: string): string[] {
  return title.split(" ").reduce<string[]>((words, token) => {
    const isPunctuation = !/[A-Za-zÀ-ÿ]/.test(token);
    if (words.length > 0 && isPunctuation) {
      words[words.length - 1] += `\u00A0${token}`;
    } else {
      words.push(token);
    }
    return words;
  }, []);
}

type MessageSceneProps = {
  onContinue: () => void;
};

export default function MessageScene({ onContinue }: MessageSceneProps) {
  const { message } = siteConfig;
  const words = splitTitle(message.title);

  const titleRef = useRef<HTMLHeadingElement>(null);
  const [showBurst, setShowBurst] = useState(false);

  // Place le focus sur le titre à l'arrivée de la scène.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  // Petit éclat de particules au moment où le titre apparaît.
  useEffect(() => {
    const timer = window.setTimeout(() => setShowBurst(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  const buttonDelay =
    PARAGRAPH_START + message.paragraphs.length * PARAGRAPH_GAP + 0.3;

  return (
    <>
      {showBurst && <Particles variant="burst" count={28} />}

      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center justify-center gap-8 px-6 py-16 text-center">
        {/* Surtitre */}
        <motion.div
          className="flex items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <span
            aria-hidden="true"
            className="h-px w-10 sm:w-16"
            style={GOLD_LINE_LEFT}
          />
          <p className="font-body text-xs uppercase tracking-[0.3em] text-ink/70 sm:text-sm">
            {message.kicker}
          </p>
          <span
            aria-hidden="true"
            className="h-px w-10 sm:w-16"
            style={GOLD_LINE_RIGHT}
          />
        </motion.div>

        {/* Titre */}
        <div className="relative">
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[220%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(244,215,110,0.38) 0%, rgba(255,248,232,0) 68%)",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2, delay: 0.9 }}
          />

          <motion.h1
            ref={titleRef}
            tabIndex={-1}
            variants={titleVariants}
            initial="hidden"
            animate="visible"
            className="relative font-display font-semibold text-ink outline-none"
            style={{
              fontSize: "clamp(2rem, 9.5vw, 5.5rem)",
              lineHeight: 1.05,
              letterSpacing: "0.05em",
            }}
          >
            <span className="sr-only">{message.title}</span>
            {words.map((word, wordIndex) => (
              <motion.span
                key={`${word}-${wordIndex}`}
                aria-hidden="true"
                variants={wordVariants}
                className="block whitespace-nowrap"
              >
                {Array.from(word).map((char, charIndex) => (
                  <motion.span
                    key={charIndex}
                    variants={letterVariants}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
              </motion.span>
            ))}
          </motion.h1>
        </div>

        {/* Ornement */}
        <motion.div
          aria-hidden="true"
          className="flex items-center gap-3"
          initial={{ opacity: 0, scaleX: 0.3 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 1.2, delay: ORNAMENT_DELAY, ease: "easeOut" }}
        >
          <span className="h-px w-16" style={GOLD_LINE_LEFT} />
          <Sparkles className="h-4 w-4 text-bronze" />
          <span className="h-px w-16" style={GOLD_LINE_RIGHT} />
        </motion.div>

        {/* Message personnalisé */}
        <div className="flex max-w-xl flex-col gap-5">
          {message.paragraphs.map((paragraph, index) => (
            <motion.p
              key={index}
              className="font-display text-xl font-medium leading-relaxed text-ink sm:text-2xl"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.9,
                delay: PARAGRAPH_START + index * PARAGRAPH_GAP,
                ease: "easeOut",
              }}
            >
              {paragraph}
            </motion.p>
          ))}
        </div>

        {/* Bouton */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: buttonDelay, ease: "easeOut" }}
        >
          <button type="button" onClick={onContinue} className={PRIMARY_BUTTON}>
            <Gift className="h-5 w-5" aria-hidden="true" />
            {message.button}
          </button>
        </motion.div>
      </main>
    </>
  );
}
