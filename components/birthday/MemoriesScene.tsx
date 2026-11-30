"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import CardStack from "@/components/memories/CardStack";
import MediaViewer from "@/components/memories/MediaViewer";
import { useMusic } from "@/components/music/MusicProvider";
import { PRIMARY_BUTTON } from "@/components/ui/styles";
import { siteConfig } from "@/lib/config";
import type { MemoryMedia } from "@/lib/types";

type MemoriesSceneProps = {
  onContinue: () => void;
};

export default function MemoriesScene({ onContinue }: MemoriesSceneProps) {
  const { memories } = siteConfig;

  const titleRef = useRef<HTMLHeadingElement>(null);
  const resumeMusicRef = useRef(false);
  const [openItem, setOpenItem] = useState<MemoryMedia | null>(null);

  const {
    status: musicStatus,
    pause: pauseMusic,
    play: playMusic,
  } = useMusic();

  // Place le focus sur le titre à l'arrivée de la scène.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  const handleOpen = useCallback(
    (item: MemoryMedia) => {
      // La musique de fond se tait pendant la lecture d'une vidéo.
      if (item.type === "video" && musicStatus === "playing") {
        pauseMusic();
        resumeMusicRef.current = true;
      }
      setOpenItem(item);
    },
    [musicStatus, pauseMusic],
  );

  const handleClose = useCallback(() => {
    setOpenItem(null);
    if (resumeMusicRef.current) {
      resumeMusicRef.current = false;
      void playMusic();
    }
  }, [playMusic]);

  return (
    <>
      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center justify-center gap-6 px-6 py-12 text-center">
        <motion.header
          className="flex flex-col items-center gap-1"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        >
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="font-display text-4xl font-semibold text-ink outline-none sm:text-5xl"
          >
            {memories.title}
          </h1>
          <p className="font-hand text-2xl text-ink sm:text-3xl">
            {memories.subtitle}
          </p>
        </motion.header>

        <motion.div
          className="flex w-full flex-col items-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: "easeOut" }}
        >
          {memories.items.length > 0 ? (
            <CardStack
              items={memories.items}
              onOpen={handleOpen}
              disableKeys={openItem !== null}
            />
          ) : (
            <p className="max-w-xs rounded-2xl border border-dashed border-bronze/60 px-6 py-10 font-hand text-2xl text-ink">
              {memories.emptyText}
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1, ease: "easeOut" }}
        >
          <button type="button" onClick={onContinue} className={PRIMARY_BUTTON}>
            {memories.nextButton}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </motion.div>
      </main>

      <AnimatePresence>
        {openItem && (
          <MediaViewer
            key={openItem.id}
            item={openItem}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </>
  );
}
