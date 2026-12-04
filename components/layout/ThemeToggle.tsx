"use client";

/*
 * Snapzen - A client-side AI background remover and image toolkit
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

// Theme er source of truth holo <html data-theme>, jeta layout er inline script age theke set kore.
// Attribute bodlale (ei tab e ba onno kono code theke) component nijei update hoy.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const getSnapshot = (): Theme =>
  document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";

// Server e theme jana nei; CSS default light, tai light dhorlam
const getServerSnapshot = (): Theme => "light";

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("snapzen-theme", next);
    } catch {
      // Private mode e storage block thakte pare — theme tab er jonno ta kaj kore
    }
  };

  return (
    <button
      onClick={toggle}
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      title={theme === "dark" ? "Light mode" : "Dark mode"}
      className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-ink-soft text-paper shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
    >
      {theme === "dark" ? (
        <Sun
          size={18}
          className="transition-transform duration-300 group-hover:rotate-45"
        />
      ) : (
        <Moon
          size={18}
          className="transition-transform duration-300 group-hover:-rotate-12"
        />
      )}
    </button>
  );
}
