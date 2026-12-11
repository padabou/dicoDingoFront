"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const INTERACTION_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"];

function pagePathFrom(pathname) {
  if (typeof window === "undefined") return pathname;
  return `${pathname}${window.location.search}`;
}

/**
 * Loads gtag after idle or first user interaction so it does not compete with hydration.
 * Sends a page_view on soft navigations (App Router layout stays mounted).
 *
 * Stub must be defined before the googletagmanager script, and must never overwrite
 * the real `window.gtag` after that script loads (otherwise hits stay in dataLayer only).
 */
export default function DeferredGoogleAnalytics({ gaId }) {
  const pathname = usePathname();
  const [shouldLoad, setShouldLoad] = useState(false);
  const [gtagReady, setGtagReady] = useState(false);

  useEffect(() => {
    if (!gaId || shouldLoad) return;

    let done = false;
    let idleId;
    let timeoutId;

    const enable = () => {
      if (done) return;
      done = true;
      setShouldLoad(true);
      cleanup();
    };

    const onInteraction = () => enable();

    const cleanup = () => {
      for (const event of INTERACTION_EVENTS) {
        window.removeEventListener(event, onInteraction);
      }
      if (idleId != null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId != null) {
        clearTimeout(timeoutId);
      }
    };

    for (const event of INTERACTION_EVENTS) {
      window.addEventListener(event, onInteraction, {
        once: true,
        passive: true
      });
    }

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(enable, { timeout: 4000 });
    } else {
      timeoutId = setTimeout(enable, 3500);
    }

    return cleanup;
  }, [gaId, shouldLoad]);

  useEffect(() => {
    if (!gaId || !shouldLoad || !gtagReady || !pathname) return;
    if (typeof window.gtag !== "function") return;

    window.gtag("config", gaId, { page_path: pagePathFrom(pathname) });
  }, [gaId, shouldLoad, gtagReady, pathname]);

  if (!gaId || !shouldLoad) {
    return null;
  }

  return (
    <>
      <Script id="ga-stub" strategy="lazyOnload">{`
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function gtag(){dataLayer.push(arguments);};
        gtag('js', new Date());
      `}</Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="lazyOnload"
        onLoad={() => setGtagReady(true)}
      />
    </>
  );
}
