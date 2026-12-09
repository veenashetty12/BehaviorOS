"use client";
import { useState, useEffect } from "react";

interface DeviceCapability {
  gpuTier: number;       // 0 = unknown, 1 = low, 2 = mid, 3 = high
  isTouch: boolean;      // true = mobile/tablet touch device
  isMobile: boolean;     // true = screen width < 768px
  canRender3D: boolean;  // true = safe to render WebGL
  prefersReducedMotion: boolean;
}

function checkWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") ||
       canvas.getContext("webgl") ||
       (canvas as unknown as { getContext: (id: string) => unknown }).getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function useDeviceCapability(): DeviceCapability {
  const [capability, setCapability] = useState<DeviceCapability>({
    gpuTier: 3,
    isTouch: false,
    isMobile: false,
    canRender3D: true,
    prefersReducedMotion: false,
  });

  useEffect(() => {
    const isTouch = window.matchMedia("(hover: none)").matches;
    const isMobile = window.innerWidth < 768;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const hasWebGL = checkWebGL();

    setCapability({
      gpuTier: hasWebGL ? 3 : 0,
      isTouch,
      isMobile,
      canRender3D: hasWebGL && !prefersReducedMotion,
      prefersReducedMotion,
    });
  }, []);

  return capability;
}
