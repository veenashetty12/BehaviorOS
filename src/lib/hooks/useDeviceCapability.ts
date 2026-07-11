"use client";
import { useState, useEffect } from "react";

interface DeviceCapability {
  gpuTier: number;       // 0 = unknown, 1 = low, 2 = mid, 3 = high
  isTouch: boolean;      // true = mobile/tablet touch device
  isMobile: boolean;     // true = screen width < 768px
  canRender3D: boolean;  // true = safe to render WebGL
  prefersReducedMotion: boolean;
}

export function useDeviceCapability(): DeviceCapability {
  const [capability, setCapability] = useState<DeviceCapability>({
    gpuTier: 0,
    isTouch: false,
    isMobile: false,
    canRender3D: false,
    prefersReducedMotion: false,
  });

  useEffect(() => {
    const isTouch = window.matchMedia("(hover: none)").matches;
    const isMobile = window.innerWidth < 768;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Fast GPU check without the detect-gpu library overhead
    // Use heuristics first for instant result
    const fastCheck = (): number => {
      if (isMobile) {
        // Check for high-end mobile indicators
        const cores = navigator.hardwareConcurrency || 2;
        if (cores >= 8) return 2; // High-end mobile (flagship)
        if (cores >= 4) return 1; // Mid-range mobile
        return 0;                 // Low-end mobile
      }
      return 3; // Assume desktop is capable
    };

    const tier = fastCheck();

    setCapability({
      gpuTier: tier,
      isTouch,
      isMobile,
      canRender3D: tier >= 2 && !prefersReducedMotion && !isMobile,
      prefersReducedMotion,
    });

    // Then do the full GPU check async (updates if result differs)
    import("detect-gpu").then(({ getGPUTier }) => {
      getGPUTier().then((result) => {
        const fullTier = result.tier ?? tier;
        setCapability((prev) => ({
          ...prev,
          gpuTier: fullTier,
          canRender3D:
            fullTier >= 2 && !prefersReducedMotion && !isMobile,
        }));
      });
    });
  }, []);

  return capability;
}
