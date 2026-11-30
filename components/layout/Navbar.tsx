"use client";

import Link from "next/link";
import { Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";

export function KayaLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="relative flex h-8 w-8 items-center justify-center rounded-full border border-violet-400/40 bg-gradient-to-br from-violet-500/30 via-emerald-500/15 to-cyan-500/25 shadow-[0_0_20px_rgba(168,85,247,0.35)]"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-tr from-emerald-300 via-cyan-300 to-violet-300 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
      </span>
      <span className="text-base font-semibold tracking-[0.22em] text-white">
        KAYA
      </span>
    </span>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-[#030406]/65 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="rounded-lg py-1 pr-2 transition-opacity hover:opacity-90"
          aria-label="KAYA Home"
        >
          <KayaLogo />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className="text-sm font-medium text-zinc-300 transition-colors hover:text-white"
          >
            Home
          </Link>
          <a
            href="#features"
            className="text-sm font-medium text-zinc-300 transition-colors hover:text-white"
          >
            Features
          </a>
          <a
            href="#about"
            className="text-sm font-medium text-zinc-300 transition-colors hover:text-white"
          >
            About
          </a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/chat"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-5 py-2 text-sm font-medium text-emerald-100 shadow-[0_0_24px_rgba(16,185,129,0.2)] transition-all duration-200 hover:border-emerald-300/60 hover:bg-emerald-500/25 hover:text-white hover:shadow-[0_0_30px_rgba(16,185,129,0.35)]"
          >
            <Sparkles className="h-4 w-4 text-emerald-300" aria-hidden="true" />
            Start Chatting
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:bg-white/10 md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile"
          className="border-t border-white/[0.08] bg-[#05070a]/95 px-4 py-4 backdrop-blur-xl md:hidden"
        >
          <ul className="flex flex-col gap-2">
            <li>
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Home
              </Link>
            </li>
            <li>
              <a
                href="#features"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Features
              </a>
            </li>
            <li>
              <a
                href="#about"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                About
              </a>
            </li>
            <li className="pt-2">
              <Link
                href="/chat"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-5 py-2.5 text-sm font-medium text-emerald-100 transition-colors hover:bg-emerald-500/30"
              >
                <Sparkles className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                Start Chatting
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
