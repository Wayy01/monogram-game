"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { AccessoryId } from "@/content/bonds";
import { DEFAULT_LOOK, type AccentId, type PaperId, type StampId } from "@/content/studio";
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
  /** A familiar keeps you company under the board. */
  companionOn: boolean;
  /** Chosen companion (a familiar id), or null to pick the newest awake familiar. */
  companion: string | null;
  /** Studio look: filled-cell stamp, paper and accent ink. */
  stamp: StampId;
  paper: PaperId;
  accent: AccentId;
  /** Accessory each familiar wears (chosen in the Grimoire). */
  accessories: Record<string, AccessoryId>;
  /** Letters from familiars: when you last visited, the one waiting, and the ones read. */
  mail: { lastVisit: number; pending: string | null; received: string[] };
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
  companionOn: true,
  companion: null,
  ...DEFAULT_LOOK,
  accessories: {},
  mail: { lastVisit: 0, pending: null, received: [] },
};

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      set: (key, value) => set({ [key]: value } as Partial<Settings>),
    }),
    {
      name: "glimmergrid-settings",
      version: 3,
      // Rehydrated after mount (see AudioManager) so SSR markup matches the first client render.
      skipHydration: true,
      storage: safeStorage,
      migrate: (persisted) => ({ ...DEFAULT_SETTINGS, ...(persisted as Partial<Settings>) }),
      partialize: (state) => Object.fromEntries(Object.entries(state).filter(([k]) => k !== "set")) as unknown as Settings,
    },
  ),
);

/**
 * True once the saved settings have loaded from storage (they load after the
 * first render so server and client markup match). Anything that reads
 * per-device state to make a decision (letters, the Studio) waits for this.
 */
export function useSettingsHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useSettings.persist.onFinishHydration(onChange),
    () => useSettings.persist.hasHydrated(),
    () => false,
  );
}
