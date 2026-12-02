"use client";

import { useEffect } from "react";

import { startMusic, stopMusic } from "@/lib/audio";
import { useSettings } from "@/lib/settings";

/**
 * Loads saved settings after hydration and starts/stops the ambient music. Browsers only allow audio after a user
 * gesture, so music begins on the first pointer/key press when enabled.
 */
export function AudioManager() {
  const music = useSettings((s) => s.music);

  useEffect(() => {
    void useSettings.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (!music) {
      stopMusic();
      return;
    }
    const kick = () => startMusic();
    addEventListener("pointerdown", kick, { once: true });
    addEventListener("keydown", kick, { once: true });
    if (navigator.userActivation?.hasBeenActive) startMusic();
    return () => {
      removeEventListener("pointerdown", kick);
      removeEventListener("keydown", kick);
    };
  }, [music]);

  return null;
}
