"use client";

import { useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import CakeScene from "@/components/birthday/CakeScene";
import FinaleScene from "@/components/birthday/FinaleScene";
import LetterScene from "@/components/birthday/LetterScene";
import MemoriesScene from "@/components/birthday/MemoriesScene";
import MessageScene from "@/components/birthday/MessageScene";
import Particles from "@/components/birthday/Particles";

type Scene = "cake" | "message" | "memories" | "letter" | "finale";

export default function Experience() {
  const [scene, setScene] = useState<Scene>("cake");
  const [veilKey, setVeilKey] = useState(0);
  const reducedMotion = useReducedMotion();

  const goTo = (next: Scene) => {
    setVeilKey((value) => value + 1);
    setScene(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Particles variant="ambient" />

      {/* Une fois l'ancienne scène disparue, on remonte en haut de la page. */}
      <AnimatePresence
        mode="wait"
        onExitComplete={() => window.scrollTo({ top: 0 })}
      >
        <motion.div
          key={scene}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        >
          {scene === "cake" && <CakeScene onContinue={() => goTo("message")} />}

          {scene === "message" && (
            <MessageScene onContinue={() => goTo("memories")} />
          )}

          {scene === "memories" && (
            <MemoriesScene onContinue={() => goTo("letter")} />
          )}

          {scene === "letter" && (
            <LetterScene onContinue={() => goTo("finale")} />
          )}

          {scene === "finale" && <FinaleScene onReplay={() => goTo("cake")} />}
        </motion.div>
      </AnimatePresence>

      {/* Voile doré qui passe entre deux scènes */}
      {veilKey > 0 && !reducedMotion && (
        <motion.div
          key={veilKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, #FFFDF8 0%, #F8E7A1 55%, #F4D76E 100%)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0] }}
          transition={{ duration: 1.6, times: [0, 0.45, 1], ease: "easeInOut" }}
        />
      )}
    </MotionConfig>
  );
}
