"use client";

import { motion } from "framer-motion";
import React from "react";

export type Icon3DVariant =
  | "indigo"
  | "violet"
  | "emerald"
  | "amber"
  | "rose"
  | "sky";

const VARIANT_STYLES: Record<
  Icon3DVariant,
  {
    bg: string;
    rim: string;
    shadow: string;
    text: string;
  }
> = {
  indigo: {
    bg: "from-indigo-400 via-indigo-600 to-violet-700",
    rim: "border-indigo-300/40",
    shadow: "shadow-[0_10px_25px_-5px_rgba(99,102,241,0.55),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-4px_8px_rgba(30,27,75,0.5)]",
    text: "text-white",
  },
  violet: {
    bg: "from-violet-400 via-purple-600 to-fuchsia-700",
    rim: "border-violet-300/40",
    shadow: "shadow-[0_10px_25px_-5px_rgba(139,92,246,0.55),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-4px_8px_rgba(59,7,100,0.5)]",
    text: "text-white",
  },
  emerald: {
    bg: "from-emerald-300 via-emerald-500 to-teal-700",
    rim: "border-emerald-200/40",
    shadow: "shadow-[0_10px_25px_-5px_rgba(16,185,129,0.5),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-4px_8px_rgba(6,78,59,0.5)]",
    text: "text-white",
  },
  amber: {
    bg: "from-amber-300 via-orange-500 to-rose-600",
    rim: "border-amber-200/40",
    shadow: "shadow-[0_10px_25px_-5px_rgba(245,158,11,0.5),inset_0_2px_4px_rgba(255,255,255,0.5),inset_0_-4px_8px_rgba(124,45,18,0.45)]",
    text: "text-white",
  },
  rose: {
    bg: "from-rose-400 via-pink-600 to-fuchsia-700",
    rim: "border-rose-200/40",
    shadow: "shadow-[0_10px_25px_-5px_rgba(244,63,94,0.5),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-4px_8px_rgba(136,19,55,0.5)]",
    text: "text-white",
  },
  sky: {
    bg: "from-sky-300 via-blue-500 to-indigo-700",
    rim: "border-sky-200/40",
    shadow: "shadow-[0_10px_25px_-5px_rgba(14,165,233,0.5),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-4px_8px_rgba(12,74,110,0.5)]",
    text: "text-white",
  },
};

interface Icon3DProps {
  children: React.ReactNode;
  variant?: Icon3DVariant;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Tactile 3D clay/glass icon badge inspired by 3dicons.co.
 * Uses layered specular highlights, inner rim lighting, and subtle 3D hover tilt.
 */
export default function Icon3D({
  children,
  variant = "indigo",
  size = "md",
  className = "",
}: Icon3DProps) {
  const styles = VARIANT_STYLES[variant];
  const sizeClass =
    size === "sm"
      ? "w-8 h-8 rounded-xl"
      : size === "lg"
      ? "w-13 h-13 rounded-2xl"
      : "w-11 h-11 rounded-2xl";

  return (
    <motion.div
      whileHover={{ scale: 1.08, rotateX: -8, rotateY: 10, y: -2 }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      style={{ transformStyle: "preserve-3d" }}
      className={`relative inline-flex items-center justify-center bg-gradient-to-br ${styles.bg} ${styles.shadow} border ${styles.rim} ${styles.text} ${sizeClass} select-none ${className}`}
    >
      {/* Top glossy specular reflection */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1.5 top-1 h-1/3 rounded-full bg-gradient-to-b from-white/45 to-transparent"
      />
      <span className="relative z-10 drop-shadow-[0_2px_3px_rgba(0,0,0,0.28)]">
        {children}
      </span>
    </motion.div>
  );
}
