// scripts/add-header.mjs
import fs from "node:fs";
import path from "node:path";

const YEAR = "2026";
const AUTHOR = "Md. Mehadi Hasan";
const PROJECT = "Snapzen - A client-side AI background remover and image toolkit";

const HEADER = `/*
 * ${PROJECT}
 * Copyright (C) ${YEAR} ${AUTHOR}
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: ${AUTHOR}
 */
`;

// Directories to scan
const TARGET_DIRS = [
  "app",
  "constants",
  "lib",
  "hooks",
  "components",
  "types",
  "store",
];

// File extensions that get a header
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);

// Skipped directories and files
const IGNORE_DIRS = new Set([
  "node_modules",
  ".next",
  "dist",
  "build",
  ".git",
  "out",
]);
const IGNORE_FILES = new Set(["next-env.d.ts"]);

const MARKER = "SPDX-License-Identifier";

let added = 0;
let skipped = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name)) walk(full);
      continue;
    }

    if (IGNORE_FILES.has(entry.name)) continue;
    if (entry.name.endsWith(".d.ts")) continue;
    if (!EXTENSIONS.has(path.extname(entry.name))) continue;

    processFile(full);
  }
}

function processFile(file) {
  const content = fs.readFileSync(file, "utf8");

  // Skip files that already have a header
  if (content.includes(MARKER)) {
    skipped++;
    return;
  }

  // Keep the BOM separate, if present
  const bom = content.startsWith("\uFEFF") ? "\uFEFF" : "";
  const body = bom ? content.slice(1) : content;

  // If the first statement is "use client" / "use server"
  const directiveMatch = body.match(
    /^\s*(["']use (?:client|server)["'];?)[ \t]*(?:\r?\n|$)/,
  );

  let newContent;

  if (directiveMatch) {
    const directive = directiveMatch[1];
    const rest = body
      .slice(directiveMatch[0].length)
      .replace(/^(?:\r?\n)+/, "");
    // Directive first, then header, then the rest of the code
    newContent = bom + directive + "\n\n" + HEADER + "\n" + rest;
  } else if (body.startsWith("#!")) {
    // Keep the shebang line first
    const idx = body.indexOf("\n") + 1;
    newContent = bom + body.slice(0, idx) + HEADER + "\n" + body.slice(idx);
  } else {
    newContent = bom + HEADER + "\n" + body;
  }

  fs.writeFileSync(file, newContent, "utf8");
  added++;
  console.log("Added:", file);
}

for (const dir of TARGET_DIRS) {
  if (fs.existsSync(dir)) walk(dir);
}

console.log(
  `\nDone. Added: ${added}, Skipped (already had header): ${skipped}`,
);
