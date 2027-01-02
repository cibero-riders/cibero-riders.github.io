"use client";

import { useEffect, useState } from "react";

const themes = [
  { value: "light", label: "Day mode" },
  { value: "midday", label: "Midday mode" },
  { value: "night", label: "Night mode" },
] as const;

type Theme = (typeof themes)[number]["value"];

function ThemeIcon({ theme }: { theme: Theme }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {theme === "light" ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42" /></> : theme === "midday" ? <><path d="M3 17h18M5 20h14M7 17a5 5 0 0 1 10 0M12 4v3M5.6 8.6l1.8 1.8m11-1.8-1.8 1.8" /></> : <path d="M20.2 15.2A8.4 8.4 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z" />}
  </svg>;
}

export function ReachThemeSwitch() {
  const [theme, setTheme] = useState<Theme>("night");

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    if (current === "light" || current === "midday" || current === "night") setTheme(current);
  }, []);

  function selectTheme(next: Theme) {
    document.documentElement.dataset.theme = next;
    localStorage.setItem("cibero-public-theme", next);
    localStorage.setItem("cibero-public-theme-user-choice", "1");
    setTheme(next);
  }

  return <div className="reach-theme-switch" role="group" aria-label="Stil afișaj">
    {themes.map((option) => <button key={option.value} type="button" className={theme === option.value ? "active" : ""} onClick={() => selectTheme(option.value)} aria-label={option.label} aria-pressed={theme === option.value} aria-describedby="reach-theme-tip"><ThemeIcon theme={option.value} /></button>)}
  </div>;
}
