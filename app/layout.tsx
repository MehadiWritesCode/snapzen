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

import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

// Display — bold, characterful headline font
const displayFont = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});

// Body — clean, friendly, modern
const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
});

// Mono — shudhu small technical text e (EXIF value ityadi)
const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "snapzen — Studio Cutout Tool",
  description:
    "Remove backgrounds from product photos with fine-tuned BiRefNet.",
};

// Page paint hoyar *age* theme set kore, tai light/dark e flash (FOUC) hoy na.
// Priority: user er save kora choice > system preference > light (CSS default).
const themeScript = `(function(){try{
  var t = localStorage.getItem("snapzen-theme");
  if (t !== "light" && t !== "dark") {
    t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.setAttribute("data-theme", t);
}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // data-theme <html> e boshe, tai suppressHydrationWarning ekhane lagbe
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
