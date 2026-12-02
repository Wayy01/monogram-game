"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { GameMode } from "@/game/types";

/** Per-device preferences, kept in localStorage. */
export interface Settings {
  /** Classic (unchecked, undo/redo) or guided (checked moves, hearts). */
  mode: GameMode;
  /** Cross the rest of a line automatically once its runs match the clues. */
  autoCross: boolean;
  sound: boolean;
  music: boolean;
  haptics: boolean;
  /** Highlight the row/column under the pointer. */
  guides: boolean;
  /** Show the run length while dragging. */
  counter: boolean;
  /** Seen the how-to-play sheet. */
  tutorialSeen: boolean;
}

interface SettingsStore extends Settings {
  set<K extends keyof Settings>(key: K, value: Settings[K]): void;
}

const safeStorage = createJSONStorage<Settings>(() => {
  try {
    const probe = "__gg_probe";
    localStorage.setItem(probe, "1");
    localStorage.removeItem(probe);
    return localStorage;
  } catch {
    const mem = new Map<string, string>();
    return {
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => void mem.set(k, v),
      removeItem: (k) => void mem.delete(k),
    };
  }
});

export const DEFAULT_SETTINGS: Settings = {
  mode: "classic",
  autoCross: true,
  sound: true,
  music: false,
  haptics: true,
  guides: true,
  counter: true,
  tutorialSeen: false,
};

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      set: (key, value) => set({ [key]: value } as Partial<Settings>),
    }),
    {
      name: "glimmergrid-settings",
      version: 2,
      // Rehydrated after mount (see AudioManager) so SSR markup matches the first client render.
      skipHydration: true,
      storage: safeStorage,
      migrate: (persisted) => ({ ...DEFAULT_SETTINGS, ...(persisted as Partial<Settings>) }),
      partialize: ({ mode, autoCross, sound, music, haptics, guides, counter, tutorialSeen }) => ({
        mode,
        autoCross,
        sound,
        music,
        haptics,
        guides,
        counter,
        tutorialSeen,
      }),
    },
  ),
);
