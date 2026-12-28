"use client";

import { useEffect } from "react";
import { THEME_KEY } from "@/lib/theme";

type Theme = "light" | "dark";

function savedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

export function ThemeToggle() {
  // Until the visitor picks a mode, keep following the system setting.
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      if (!savedTheme()) document.documentElement.dataset.theme = query.matches ? "dark" : "light";
    };
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);

  function toggle() {
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts for this visit.
    }
  }

  return (
    <button type="button" className="button theme-toggle" onClick={toggle}>
      <span className="to-dark">Dark mode</span>
      <span className="to-light">Light mode</span>
    </button>
  );
}
