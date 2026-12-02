"use client";

import { useEffect } from "react";

import { useSettings, type Settings } from "@/lib/settings";

/** Runs in <head> before first paint, so a saved look never flashes the default one. */
export const LOOK_BOOT_SCRIPT = `try{var s=(JSON.parse(localStorage.getItem("glimmergrid-settings")||"{}").state)||{};var d=document.documentElement;["stamp","paper","accent"].forEach(function(k){if(typeof s[k]==="string"&&/^[a-z]+$/.test(s[k]))d.dataset[k]=s[k]})}catch(e){}`;

function apply(s: Pick<Settings, "stamp" | "paper" | "accent">) {
  const d = document.documentElement;
  d.dataset.stamp = s.stamp;
  d.dataset.paper = s.paper;
  d.dataset.accent = s.accent;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(d).getPropertyValue("--color-paper").trim() || "#f7f3ea");
}

/**
 * Keeps <html data-stamp/paper/accent> in sync with the Studio settings. It
 * waits for the saved settings to load, so it never overwrites the boot
 * script's choice with the defaults.
 */
export function LookManager() {
  useEffect(() => {
    const p = useSettings.persist;
    if (p.hasHydrated()) apply(useSettings.getState());
    const offHydrate = p.onFinishHydration((s) => apply(s));
    const offChange = useSettings.subscribe((s, prev) => {
      if (p.hasHydrated() && (s.stamp !== prev.stamp || s.paper !== prev.paper || s.accent !== prev.accent)) apply(s);
    });
    return () => {
      offHydrate();
      offChange();
    };
  }, []);
  return null;
}
