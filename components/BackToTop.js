"use client";

import { useEffect, useState } from "react";
import { cx } from "@/utils/all";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 600);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTop = () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollTop}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label="Remonter en haut de la page"
      className={cx(
        "fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-custom-blue px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-custom-blue/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-custom-blue md:bottom-8 md:right-8",
        "motion-safe:transition-opacity motion-safe:duration-200",
        visible
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      )}
    >
      ↑ Haut
    </button>
  );
}
