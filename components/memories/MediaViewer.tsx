"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion } from "motion/react";
import { ImageOff, X } from "lucide-react";
import type { MemoryMedia } from "@/lib/types";
import { siteConfig } from "@/lib/config";

const LABELS = {
  close: "Fermer",
};

type MediaViewerProps = {
  item: MemoryMedia;
  onClose: () => void;
};

export default function MediaViewer({ item, onClose }: MediaViewerProps) {
  const isVideo = item.type === "video";

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const requestClose = useCallback(() => {
    videoRef.current?.pause();
    onClose();
  }, [onClose]);

  // Bloque le défilement de la page et gère le focus.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  // Échap pour fermer, Tab qui reste dans la fenêtre.
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        requestClose();
        return;
      }
      if (event.key !== "Tab") return;

      const root = dialogRef.current;
      if (!root) return;

      const focusables = root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (!root.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [requestClose]);

  const missing = (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center text-ivory">
      <ImageOff className="h-10 w-10 text-gold" aria-hidden="true" />
      <p className="font-body text-sm">{siteConfig.memories.mediaMissing}</p>
    </div>
  );

  return createPortal(
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.caption}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={requestClose}
    >
      <button
        ref={closeRef}
        type="button"
        aria-label={LABELS.close}
        onClick={(event) => {
          event.stopPropagation();
          requestClose();
        }}
        className="absolute z-10 flex h-11 w-11 items-center justify-center rounded-full bg-ivory/90 text-ink shadow-soft transition-colors hover:bg-butter"
        style={{
          top: "max(1rem, env(safe-area-inset-top))",
          right: "max(1rem, env(safe-area-inset-right))",
        }}
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <motion.figure
        className="m-0 flex max-h-full w-full max-w-4xl flex-col items-center gap-4"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        onClick={isVideo ? (event) => event.stopPropagation() : undefined}
      >
        {isVideo ? (
          failed ? (
            missing
          ) : (
            <video
              ref={videoRef}
              src={item.src}
              poster={item.poster}
              controls
              autoPlay
              playsInline
              preload="metadata"
              aria-label={item.alt}
              onError={() => setFailed(true)}
              className="max-h-[72dvh] max-w-full rounded-xl bg-black shadow-lifted"
            />
          )
        ) : (
          <div className="relative h-[72dvh] w-full cursor-zoom-out">
            {!loaded && !failed && (
              <div
                aria-hidden="true"
                className="absolute inset-0 animate-pulse rounded-xl bg-ivory/10"
              />
            )}
            {failed ? (
              missing
            ) : (
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 896px) 100vw, 896px"
                quality={85}
                loading="eager"
                draggable={false}
                onLoad={() => setLoaded(true)}
                onError={() => setFailed(true)}
                className="object-contain"
              />
            )}
          </div>
        )}

        <figcaption className="flex flex-col items-center text-center">
          <span className="font-hand text-3xl leading-none text-ivory">
            {item.caption}
          </span>
          {item.date && (
            <span className="mt-2 font-body text-xs uppercase tracking-[0.2em] text-ivory/70">
              {item.date}
            </span>
          )}
        </figcaption>
      </motion.figure>
    </motion.div>,
    document.body,
  );
}
