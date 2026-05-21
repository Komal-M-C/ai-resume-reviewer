"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <button
      type="button"
      className="themeToggle"
      onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
      aria-label="Toggle theme"
    >
      <span className="themeLabel">{theme === "light" ? "Light" : "Dark"}</span>
      <span className={`themeTrack ${theme === "dark" ? "active" : ""}`}>
        <span className="themeThumb" />
      </span>
    </button>
  );
}