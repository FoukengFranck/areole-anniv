"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type BlowStatus =
  | "idle"
  | "requesting"
  | "listening"
  | "blown"
  | "denied"
  | "unavailable";

type UseBlowDetectionOptions = {
  /** Appelée une fois, quand un souffle est détecté. */
  onBlow?: () => void;
  /** Durée d'écoute du bruit ambiant avant de détecter (ms). */
  calibrationMs?: number;
  /** Durée pendant laquelle le souffle doit se maintenir (ms). */
  sustainMs?: number;
};

/** Seuil minimal et maximal du volume (RMS, entre 0 et 1). */
const MIN_THRESHOLD = 0.08;
const MAX_THRESHOLD = 0.25;
/** Le seuil vaut le bruit ambiant multiplié par ce facteur (borné ci-dessus). */
const NOISE_MULTIPLIER = 6;
/** Fréquence de rafraîchissement de la jauge de niveau (ms). */
const LEVEL_REFRESH_MS = 80;

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

export function useBlowDetection({
  onBlow,
  calibrationMs = 700,
  sustainMs = 350,
}: UseBlowDetectionOptions = {}) {
  const [status, setStatus] = useState<BlowStatus>("idle");
  /** 0 = silence, 1 = seuil de souffle atteint. */
  const [level, setLevel] = useState(0);

  const onBlowRef = useRef(onBlow);
  const sessionRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    onBlowRef.current = onBlow;
  }, [onBlow]);

  /** Libère le micro, la boucle d'analyse et le contexte audio. */
  const teardown = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    const context = contextRef.current;
    contextRef.current = null;
    if (context && context.state !== "closed") {
      context.close().catch(() => undefined);
    }
  }, []);

  const stop = useCallback(() => {
    sessionRef.current += 1;
    teardown();
    setStatus("idle");
    setLevel(0);
  }, [teardown]);

  const start = useCallback(async () => {
    const AudioContextClass =
      window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;

    if (!navigator.mediaDevices?.getUserMedia || !AudioContextClass) {
      setStatus("unavailable");
      return;
    }

    sessionRef.current += 1;
    const session = sessionRef.current;
    teardown();

    setStatus("requesting");
    setLevel(0);

    // Créé immédiatement, pendant le clic : nécessaire sur iPhone / Safari.
    const context = new AudioContextClass();
    contextRef.current = context;
    context.resume().catch(() => undefined);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
    } catch (error) {
      if (session !== sessionRef.current) return;
      teardown();
      const denied =
        error instanceof DOMException &&
        (error.name === "NotAllowedError" || error.name === "SecurityError");
      setStatus(denied ? "denied" : "unavailable");
      return;
    }

    // L'écoute a été arrêtée ou relancée pendant la demande d'autorisation.
    if (session !== sessionRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    streamRef.current = stream;

    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    // Volontairement non relié à context.destination : aucun retour sonore.
    source.connect(analyser);

    const samples = new Float32Array(analyser.fftSize);

    let startedAt: number | null = null;
    let previous = 0;
    let lastLevelUpdate = 0;
    let calibrated = false;
    let noiseSum = 0;
    let noiseCount = 0;
    let threshold = MIN_THRESHOLD;
    let charge = 0;

    setStatus("listening");

    const tick = (now: number) => {
      if (session !== sessionRef.current) return;

      analyser.getFloatTimeDomainData(samples);

      let sum = 0;
      for (let i = 0; i < samples.length; i += 1) {
        sum += samples[i] * samples[i];
      }
      const rms = Math.sqrt(sum / samples.length);

      if (startedAt === null) {
        startedAt = now;
        previous = now;
      }
      const elapsed = now - startedAt;
      const delta = Math.min(now - previous, 100);
      previous = now;

      if (elapsed < calibrationMs) {
        // Phase 1 : on mesure le bruit ambiant, sans rien détecter.
        noiseSum += rms;
        noiseCount += 1;
      } else {
        if (!calibrated) {
          calibrated = true;
          const baseline = noiseCount > 0 ? noiseSum / noiseCount : 0;
          threshold = Math.min(
            MAX_THRESHOLD,
            Math.max(MIN_THRESHOLD, baseline * NOISE_MULTIPLIER),
          );
        }

        // Phase 2 : le souffle doit se maintenir pour être validé.
        charge =
          rms > threshold ? charge + delta : Math.max(0, charge - delta * 2);

        if (charge >= sustainMs) {
          teardown();
          setLevel(0);
          setStatus("blown");
          onBlowRef.current?.();
          return;
        }
      }

      if (now - lastLevelUpdate > LEVEL_REFRESH_MS) {
        lastLevelUpdate = now;
        setLevel(Math.min(1, rms / threshold));
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [calibrationMs, sustainMs, teardown]);

  // Libère le micro si on quitte la page.
  useEffect(() => {
    return () => {
      sessionRef.current += 1;
      teardown();
    };
  }, [teardown]);

  return { status, level, start, stop };
}
