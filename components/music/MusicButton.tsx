"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useMusic } from "./MusicProvider";

const LABELS = {
  pause: "Mettre la musique en pause",
  resume: "Reprendre la musique",
  enable: "Activer la musique",
};

export default function MusicButton() {
  const { status, toggle } = useMusic();

  if (status === "idle" || status === "unavailable") return null;

  const playing = status === "playing";
  const label = playing
    ? LABELS.pause
    : status === "blocked"
      ? LABELS.enable
      : LABELS.resume;
  const Icon = playing ? Volume2 : VolumeX;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="fixed z-50 flex h-11 w-11 items-center justify-center rounded-full bg-ivory/85 text-ink shadow-soft backdrop-blur transition-colors hover:bg-butter"
      style={{
        top: "max(1rem, env(safe-area-inset-top))",
        right: "max(1rem, env(safe-area-inset-right))",
      }}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
