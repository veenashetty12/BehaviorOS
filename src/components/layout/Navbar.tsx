"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import ThemeToggle from "@/components/ui/ThemeToggle";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Simulator", href: "#demo" },
  { label: "120-Day Demo", href: "/demo", isRoute: true },
  { label: "Free Plan", href: "#pricing" },
];

const engineItems = [
  {
    title: "Correlation Engine",
    desc: "Pearson r + Student-t p < 0.05 significance",
    href: "#features",
    dot: "bg-indigo-400",
  },
  {
    title: "Prediction Engine",
    desc: "Daily habit failure risk before it happens",
    href: "#demo",
    dot: "bg-amber-400",
  },
  {
    title: "Failure Analysis",
    desc: "Root-cause breakdown by sleep, mood & day",
    href: "#features",
    dot: "bg-rose-400",
  },
  {
    title: "Weekly Reports",
    desc: "Sunday behavioral digest & #1 priority fix",
    href: "#features",
    dot: "bg-emerald-400",
  },
];

/**
 * Sticky floating glass pill Navbar inspired by Navbar Gallery.
 */
export default function Navbar() {
  const { isSignedIn } = useUser();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "px-4 md:px-8 pt-3" : "px-6 md:px-12 pt-4"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className={`relative mx-auto transition-all duration-300 ${
          scrolled
            ? "max-w-5xl rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#090a12]/80 backdrop-blur-2xl shadow-lg shadow-slate-900/5 dark:shadow-black/40 px-4 md:px-6 py-2.5"
            : "max-w-6xl rounded-2xl border border-transparent bg-transparent px-2 py-2"
        }`}
      >
        {/* Subtle top shimmer edge when scrolled */}
        {scrolled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent"
          />
        )}

        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 flex items-center justify-center font-bold text-sm text-white shadow-lg shadow-indigo-600/30 group-hover:shadow-indigo-500/50 transition-all group-hover:scale-105">
              B
            </div>
            <span className="font-semibold text-base md:text-lg tracking-tight text-slate-900 dark:text-white">
              Behavior<span className="text-indigo-600 dark:text-indigo-400">OS</span>
            </span>
          </Link>

          {/* Desktop pill links + Engines dropdown */}
          <div
            className="hidden lg:flex items-center gap-1 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07] p-1 whitespace-nowrap"
            onMouseLeave={() => {
              setHoveredLink(null);
              setDropdownOpen(false);
            }}
          >
            {/* Engines dropdown trigger */}
            <div
              className="relative"
              onMouseEnter={() => {
                setHoveredLink("Engines");
                setDropdownOpen(true);
              }}
            >
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                aria-expanded={dropdownOpen}
                className="relative z-10 flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-white/60 dark:hover:text-white transition-colors rounded-lg"
              >
                {hoveredLink === "Engines" && (
                  <motion.span
                    layoutId="nav-pill-bg"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-lg bg-white dark:bg-white/10 shadow-xs"
                  />
                )}
                Engines
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute left-0 top-full mt-2.5 w-72 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0d0f1a]/95 backdrop-blur-2xl p-2 shadow-2xl shadow-black/20"
                  >
                    {engineItems.map((item) => (
                      <a
                        key={item.title}
                        href={item.href}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-100/80 dark:hover:bg-white/[0.06] transition-colors"
                      >
                        <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${item.dot}`} />
                        <div>
                          <div className="text-xs font-semibold text-slate-900 dark:text-white">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-white/45 leading-snug">
                            {item.desc}
                          </div>
                        </div>
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navLinks.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.label}
                  href={link.href}
                  onMouseEnter={() => {
                    setHoveredLink(link.label);
                    setDropdownOpen(false);
                  }}
                  className="relative z-10 px-3.5 py-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-300 dark:hover:text-white transition-colors rounded-lg"
                >
                  {hoveredLink === link.label && (
                    <motion.span
                      layoutId="nav-pill-bg"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-white dark:bg-white/10 shadow-xs"
                    />
                  )}
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onMouseEnter={() => {
                    setHoveredLink(link.label);
                    setDropdownOpen(false);
                  }}
                  className="relative z-10 px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-white/60 dark:hover:text-white transition-colors rounded-lg"
                >
                  {hoveredLink === link.label && (
                    <motion.span
                      layoutId="nav-pill-bg"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-white dark:bg-white/10 shadow-xs"
                    />
                  )}
                  {link.label}
                </a>
              )
            )}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0 whitespace-nowrap">
            <ThemeToggle />
            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="text-sm bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 rounded-xl font-medium text-white transition-all duration-200 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
              >
                Dashboard →
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-white/60 dark:hover:text-white transition-colors px-3 py-2"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  id="nav-cta"
                  className="btn-shimmer text-sm bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-4 py-2 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
                >
                  Get started free
                </Link>
              </>
            )}
          </div>

          {/* Mobile controls */}
          <div className="lg:hidden flex items-center gap-2">
            <ThemeToggle />
            <button
              className="flex flex-col gap-1.5 p-2 text-slate-800 dark:text-white"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              <motion.span
                animate={menuOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                className="w-5 h-0.5 bg-current block origin-center"
              />
              <motion.span
                animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
                className="w-5 h-0.5 bg-current block"
              />
              <motion.span
                animate={menuOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                className="w-5 h-0.5 bg-current block origin-center"
              />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-t border-slate-200 dark:border-white/8 mt-3 pt-4 pb-5 flex flex-col gap-3 bg-white/95 dark:bg-[#090a12]/95 rounded-2xl p-4 shadow-xl"
            >
              {navLinks.map((link) =>
                link.isRoute ? (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-semibold text-indigo-600 dark:text-indigo-300 hover:text-indigo-700 dark:hover:text-white transition-colors py-1"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-medium text-slate-700 dark:text-white/70 hover:text-indigo-600 dark:hover:text-white transition-colors py-1"
                  >
                    {link.label}
                  </a>
                )
              )}
              <div className="flex flex-col gap-2.5 pt-3 border-t border-slate-200 dark:border-white/8">
                {isSignedIn ? (
                  <Link
                    href="/dashboard"
                    className="text-sm bg-gradient-to-r from-indigo-600 to-violet-600 text-center py-2.5 rounded-xl font-medium text-white shadow-lg shadow-indigo-600/25"
                  >
                    Dashboard →
                  </Link>
                ) : (
                  <>
                    <Link href="/sign-in" className="text-sm text-slate-600 dark:text-white/60 text-center py-2 font-medium">
                      Sign in
                    </Link>
                    <Link
                      href="/sign-up"
                      className="text-sm bg-gradient-to-r from-indigo-600 to-violet-600 text-center py-2.5 rounded-xl font-semibold text-white"
                    >
                      Get started free
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}
