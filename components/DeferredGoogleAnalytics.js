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
 */
export default function DeferredGoogleAnalytics({ gaId }) {
  const pathname = usePathname();
  const [shouldLoad, setShouldLoad] = useState(false);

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
    if (!gaId || !shouldLoad || !pathname) return;

    const path = pagePathFrom(pathname);

    const sendPageView = () => {
      if (typeof window.gtag !== "function") return false;
      window.gtag("config", gaId, { page_path: path });
      return true;
    };

    if (sendPageView()) return undefined;

    const intervalId = window.setInterval(() => {
      if (sendPageView()) {
        window.clearInterval(intervalId);
      }
    }, 200);
    const timeoutId = window.setTimeout(() => {
      window.clearInterval(intervalId);
    }, 8000);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
    };
  }, [gaId, shouldLoad, pathname]);

  if (!gaId || !shouldLoad) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="lazyOnload"
      />
      <Script id="ga-init" strategy="lazyOnload">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.gtag = gtag;
        gtag('js', new Date());
      `}</Script>
    </>
  );
}
