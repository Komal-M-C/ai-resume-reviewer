"use client";

import { MagicWand } from "@carbon/icons-react";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header className="header">
      <div className="brand">
        <div className="brandIcon">
          <MagicWand size={28} />
        </div>

        <div>
          <h1 className="brandTitle">AI Resume Reviewer</h1>
          <p className="brandText">Build a stronger resume with AI</p>
        </div>
      </div>

      <ThemeToggle />
    </header>
  );
}