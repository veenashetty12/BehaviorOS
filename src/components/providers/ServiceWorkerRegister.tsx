"use client";

import { useEffect } from "react";

/**
 * Registers the generated Workbox service worker (/sw.js) in App Router production builds
 * so Web Push reminders and offline PWA caching work reliably.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      typeof window === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .catch((err) => {
        console.warn("[sw] Service worker registration failed:", err);
      });
  }, []);

  return null;
}
