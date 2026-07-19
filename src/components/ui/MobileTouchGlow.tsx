"use client";

import { useEffect, useRef } from "react";

export default function MobileTouchGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const visible = useRef(false);

  useEffect(() => {
    // Only activate on touch devices
    if (!window.matchMedia("(hover: none)").matches) return;

    const glow = glowRef.current;
    if (!glow) return;

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;

      const x = touch.clientX;
      const y = touch.clientY;

      // Show on first touch
      if (!visible.current) {
        glow.style.opacity = "1";
        visible.current = true;
      }

      // Move glow to finger position instantly (no lag)
      glow.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    };

    const handleTouchEnd = () => {
      // Fade out when finger lifts
      glow.style.opacity = "0";
      visible.current = false;
    };

    document.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });
    document.addEventListener("touchcancel", handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
      document.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      className="fixed top-0 left-0 pointer-events-none z-[9999]"
      style={{
        width: "280px",
        height: "280px",
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(99,102,241,0.18) 0%, rgba(124,58,237,0.10) 35%, transparent 70%)",
        opacity: 0,
        transition: "opacity 0.3s ease",
        willChange: "transform",
        // No transition on transform — needs to feel instant like a real cursor
      }}
    />
  );
}
