"use client";

import { useEffect } from "react";

export const getViewportZoom = (width: number, height = 10000) => width < 900 ? 1 : Math.min(1.35, Math.max(1, Math.min(width / 1500, height / 1040)));

export default function GlobalZoom() {
  useEffect(() => {
    const updateZoom = () => {
      document.documentElement.style.zoom = String(getViewportZoom(window.innerWidth, window.innerHeight));
    };

    updateZoom();
    window.addEventListener("resize", updateZoom);
    return () => window.removeEventListener("resize", updateZoom);
  }, []);

  return null;
}
