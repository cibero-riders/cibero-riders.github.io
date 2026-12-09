"use client";

import { useEffect, useState } from "react";

const themes = [
  { value: "light", icon: "☀", label: "Day mode" },
  { value: "midday", icon: "☼", label: "Midday mode" },
  { value: "night", icon: "☾", label: "Night mode" },
] as const;

type Theme = (typeof themes)[number]["value"];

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
    {themes.map((option) => <button key={option.value} type="button" className={theme === option.value ? "active" : ""} onClick={() => selectTheme(option.value)} aria-label={option.label} aria-pressed={theme === option.value} aria-describedby="reach-theme-tip">{option.icon}</button>)}
  </div>;
}
