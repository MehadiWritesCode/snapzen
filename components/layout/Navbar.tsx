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

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { ChevronDown, Menu, X } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
}

// Discriminated union: a group is either a direct link (has href)
// or a dropdown (has items). TypeScript can now narrow correctly
// instead of treating both fields as always-optional.
type NavGroup =
  | { label: string; href: string; items?: undefined }
  | { label: string; href?: undefined; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  { href: "/", label: "Remove BG" },
  {
    label: "Resize",
    items: [
      { href: "/resize", label: "Resize" },
      { href: "/crop", label: "Crop" },
      { href: "/favicon", label: "Favicon" },
    ],
  },
  {
    label: "Optimize",
    items: [
      { href: "/compress", label: "Compress" },
      { href: "/target-size", label: "Target Size" },
      { href: "/convert", label: "Convert" },
      { href: "/exif", label: "MetaData" },
    ],
  },
  { href: "/batch", label: "Batch" },
];

const ACTIVE_PILL =
  "text-white bg-[image:var(--brand-gradient)] shadow-md shadow-accent/30";
const IDLE_PILL = "text-paper-soft hover:text-accent hover:bg-accent/10";

export default function Navbar() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActiveRoute = (href?: string) => href === pathname;
  const isGroupActive = (items?: NavItem[]) =>
    items?.some((item) => item.href === pathname);

  // Dropdown button e group er naam na, currently select kora item er naam dekhabe
  const groupLabel = (group: NavGroup) =>
    group.items?.find((item) => item.href === pathname)?.label ?? group.label;

  return (
    <header className="sticky top-0 z-50 w-full px-3 sm:px-6 pt-3">
      <div className="mx-auto max-w-6xl flex items-center justify-between gap-4 rounded-full border border-line bg-ink-soft/80 backdrop-blur-xl shadow-[0_10px_30px_-12px_rgba(91,61,245,0.25)] pl-3 pr-2 sm:pl-4 sm:pr-3 py-2">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logo.svg"
            alt="snapzen logo"
            width={36}
            height={36}
            priority
          />
          <span className="font-display text-xl font-extrabold tracking-tight text-paper">
            snap<span className="sz-gradient-text">zen</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_GROUPS.map((group) => {
            const isActive =
              isActiveRoute(group.href) || isGroupActive(group.items);
            const label = groupLabel(group);
            const pill = `flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold transition-all ${
              isActive ? ACTIVE_PILL : IDLE_PILL
            }`;

            return (
              <div key={group.label} className="relative group">
                {group.items ? (
                  <button className={pill}>
                    {label}
                    <ChevronDown
                      size={14}
                      className="group-hover:rotate-180 transition-transform"
                    />
                  </button>
                ) : (
                  <Link href={group.href} className={pill}>
                    {group.label}
                  </Link>
                )}

                {/* Dropdown Menu — pt-3 creates an invisible hover bridge (no gap like mt-3 would) */}
                {group.items && (
                  <div className="absolute left-0 top-full pt-3 hidden group-hover:block group-focus-within:block min-w-[11rem]">
                    <div className="bg-ink-soft border border-line rounded-2xl shadow-xl shadow-accent/10 p-2">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`block rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                            isActiveRoute(item.href)
                              ? "text-accent bg-accent/10"
                              : "text-paper hover:text-accent hover:bg-accent/10"
                          }`}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          <span className="hidden lg:inline text-xs font-semibold text-paper-soft mr-1">
            Studio Cutout Tool
          </span>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-full border border-line bg-ink-soft text-paper"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <nav className="md:hidden sz-fade-up mx-auto max-w-6xl mt-2 rounded-3xl border border-line bg-ink-soft shadow-xl shadow-accent/10 p-3">
          {NAV_GROUPS.map((group) => {
            const isActive =
              isActiveRoute(group.href) || isGroupActive(group.items);
            const isOpen = openDropdown === group.label;
            const label = groupLabel(group);
            const row = `flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold transition-colors ${
              isActive ? ACTIVE_PILL : "text-paper hover:bg-accent/10"
            }`;

            return (
              <div key={group.label} className="mb-1">
                {group.items ? (
                  <button
                    onClick={() => setOpenDropdown(isOpen ? null : group.label)}
                    className={row}
                  >
                    {label}
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                ) : (
                  <Link
                    href={group.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={row}
                  >
                    {group.label}
                  </Link>
                )}

                {/* Mobile Dropdown */}
                {group.items && isOpen && (
                  <div className="ml-5 mt-1 mb-2 border-l-2 border-line pl-3">
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`block rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                          isActiveRoute(item.href)
                            ? "text-accent bg-accent/10"
                            : "text-paper-soft hover:text-accent"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Mobile Theme Toggle and Credits */}
          <div className="mt-2 pt-3 border-t border-line flex items-center justify-between px-2">
            <span className="text-xs font-semibold text-paper-soft">
              Studio Cutout Tool
            </span>
            <ThemeToggle />
          </div>
        </nav>
      )}
    </header>
  );
}
