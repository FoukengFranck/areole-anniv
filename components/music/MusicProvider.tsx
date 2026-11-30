"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { siteConfig } from "@/lib/config";

/**
 * idle        : la musique n'a pas encore été demandée
 * playing     : en lecture
 * paused      : mise en pause
 * blocked     : le navigateur a refusé le lancement automatique
 * unavailable : fichier absent ou illisible
 */
export type MusicStatus =
  | "idle"
  | "playing"
  | "paused"
  | "blocked"
  | "unavailable";

type MusicContextValue = {
  status: MusicStatus;
  /** À appeler pendant un clic, bien avant le premier play(). */
  unlock: () => void;
  play: () => Promise<void>;
  pause: () => void;
  toggle: () => void;
};

const MusicContext = createContext<MusicContextValue | null>(null);

export function useMusic(): MusicContextValue {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error("useMusic doit être utilisé dans un MusicProvider.");
  }
  return context;
}

const FADE_IN_MS = 2500;

export default function MusicProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<MusicStatus>("idle");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const startedRef = useRef(false);
  const unlockedRef = useRef(false);

  const cancelFade = useCallback(() => {
    if (fadeRef.current !== null) {
      cancelAnimationFrame(fadeRef.current);
      fadeRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (target: number, duration: number) => {
      const audio = audioRef.current;
      if (!audio) return;

      cancelFade();
      const from = audio.volume;
      const startedAt = performance.now();

      const step = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
        audio.volume = from + (target - from) * progress;
        fadeRef.current = progress < 1 ? requestAnimationFrame(step) : null;
      };

      fadeRef.current = requestAnimationFrame(step);
    },
    [cancelFade],
  );

  /** Débloque l'élément audio pendant un geste de l'utilisateur. */
  const unlock = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || unlockedRef.current) return;
    unlockedRef.current = true;

    audio.muted = true;
    audio
      .play()
      .then(() => {
        // Si la musique a déjà été demandée entre-temps, on la laisse tourner.
        if (!startedRef.current) {
          audio.pause();
          audio.currentTime = 0;
        }
        audio.muted = false;
      })
      .catch(() => {
        audio.muted = false;
      });
  }, []);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    startedRef.current = true;
    audio.muted = false;
    audio.volume = 0;

    try {
      await audio.play();
      setStatus("playing");
      fadeTo(siteConfig.music.volume, FADE_IN_MS);
    } catch (error) {
      if (error instanceof DOMException) {
        // Lecture interrompue par une pause : sans gravité.
        if (error.name === "AbortError") return;
        if (error.name === "NotAllowedError") {
          setStatus("blocked");
          return;
        }
      }
      setStatus("unavailable");
    }
  }, [fadeTo]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    cancelFade();
    audio.pause();
    setStatus("paused");
  }, [cancelFade]);

  const toggle = useCallback(() => {
    if (status === "playing") {
      pause();
    } else {
      void play();
    }
  }, [status, pause, play]);

  // Coupe le son si on quitte la page.
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      cancelFade();
      audio?.pause();
    };
  }, [cancelFade]);

  const value = useMemo(
    () => ({ status, unlock, play, pause, toggle }),
    [status, unlock, play, pause, toggle],
  );

  return (
    <MusicContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={siteConfig.music.src}
        loop
        preload="none"
        onError={() => setStatus("unavailable")}
        onPlay={() => {
          if (startedRef.current) setStatus("playing");
        }}
        onPause={() => {
          // Pause venue du système (appel téléphonique, casque débranché...)
          if (startedRef.current) setStatus("paused");
        }}
      />
    </MusicContext.Provider>
  );
}
