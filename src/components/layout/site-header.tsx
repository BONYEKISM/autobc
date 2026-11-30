"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-50 border-b border-white/10 text-white">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="text-xl font-semibold tracking-[0.16em]">
          AUTO<span className="text-accent">BC</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium md:flex" aria-label="Navigation principale">
          <Link href="/inventory" className="transition-opacity hover:opacity-60">Catalogue</Link>
          <Link href="/#services" className="transition-opacity hover:opacity-60">Export</Link>
          <Link href="/contact" className="transition-opacity hover:opacity-60">Contact</Link>
        </nav>
        <Link
          href="/inventory"
          className="hidden rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground sm:block"
        >
          Découvrir les véhicules
        </Link>
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 sm:hidden"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navigation mobile"
          className="absolute inset-x-0 top-full border-t border-white/10 bg-hero px-5 py-4 shadow-xl sm:hidden"
        >
          {[
            ["/inventory", "Catalogue"],
            ["/#services", "Export"],
            ["/contact", "Contact"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="block border-b border-white/10 py-4 text-sm font-medium last:border-0"
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
