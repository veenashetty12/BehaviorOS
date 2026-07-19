"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Demo", href: "#demo" },
  { label: "Pricing", href: "#pricing" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "py-3 px-6 md:px-12"
          : "py-5 px-6 md:px-12"
      }`}
    >
      {/* Glassmorphism bar */}
      <div
        className={`absolute inset-0 transition-all duration-500 ${
          scrolled
            ? "bg-[#08080f]/80 backdrop-blur-2xl border-b border-white/[0.06] shadow-2xl shadow-black/40"
            : "bg-[#0d0d1a]/40 backdrop-blur-md border-b border-white/[0.04]"
        }`}
        style={scrolled ? { willChange: "backdrop-filter" } : undefined}
      />

      {/* Top accent line */}
      <div
        className={`absolute top-0 left-0 right-0 h-px transition-opacity duration-500 ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.6) 30%, rgba(167,139,250,0.8) 50%, rgba(99,102,241,0.6) 70%, transparent 100%)",
        }}
      />

      <div className="max-w-6xl mx-auto flex items-center justify-between relative z-10">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative">
            {/* Glow behind logo */}
            <div className="absolute inset-0 rounded-xl bg-indigo-500/40 blur-md scale-110 group-hover:bg-indigo-400/60 transition-all duration-300" />
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-400 via-indigo-500 to-violet-600 flex items-center justify-center font-black text-sm shadow-lg shadow-indigo-600/40 group-hover:scale-105 transition-transform duration-200">
              B
            </div>
          </div>
          <span className="font-bold text-[1.05rem] tracking-tight">
            Behavior
            <span
              className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent"
            >
              OS
            </span>
          </span>
        </Link>

        {/* Desktop nav links — pill container */}
        <div className="hidden md:flex items-center gap-1 bg-white/[0.04] border border-white/[0.07] rounded-full px-2 py-1.5 backdrop-blur-sm">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setActiveLink(link.label)}
              className={`relative text-sm px-4 py-1.5 rounded-full font-medium transition-all duration-200 ${
                activeLink === link.label
                  ? "text-white"
                  : "text-white/55 hover:text-white/90"
              }`}
            >
              {activeLink === link.label && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-white/[0.1] border border-white/[0.12]"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                />
              )}
              <span className="relative z-10">{link.label}</span>
            </a>
          ))}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-2">
          {/* Divider */}
          <div className="w-px h-5 bg-white/10 mr-1" />
          <Link
            href="/sign-in"
            className="text-sm font-medium text-white/70 hover:text-white px-5 py-2.5 rounded-full border border-white/10 hover:border-white/25 hover:bg-white/[0.06] transition-all duration-200 backdrop-blur-sm"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            id="nav-cta"
            className="relative text-sm font-semibold px-5 py-2.5 rounded-full overflow-hidden group transition-all duration-300 hover:-translate-y-0.5"
          >
            {/* Button gradient background */}
            <span className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600 group-hover:from-indigo-500 group-hover:to-violet-500 transition-all duration-300" />
            {/* Shimmer effect */}
            <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[linear-gradient(105deg,transparent_20%,rgba(255,255,255,0.15)_50%,transparent_80%)]" />
            {/* Shadow glow */}
            <span className="absolute inset-0 rounded-full shadow-lg shadow-indigo-600/30 group-hover:shadow-indigo-500/50 transition-shadow duration-300" />
            <span className="relative z-10">Get started free</span>
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2 relative z-10 touch-manipulation min-w-[44px] min-h-[44px] items-center justify-center"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <motion.span
            animate={menuOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
            className="w-5 h-px bg-white block origin-center"
          />
          <motion.span
            animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
            className="w-5 h-px bg-white block"
          />
          <motion.span
            animate={menuOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
            className="w-5 h-px bg-white block origin-center"
          />
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden overflow-hidden border-t border-white/8 mt-4 pt-4 pb-6 flex flex-col gap-3 relative z-10"
          >
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm text-white/65 hover:text-white transition-colors px-2 py-1"
              >
                {link.label}
              </a>
            ))}
            <div className="flex flex-col gap-3 pt-3 border-t border-white/8">
              <Link href="/sign-in" className="text-sm text-white/50 text-center py-2">
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="text-sm bg-gradient-to-r from-indigo-600 to-violet-600 text-center py-3 rounded-full font-semibold shadow-lg shadow-indigo-600/25"
              >
                Get started free
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
