import { ADSENSE_CLIENT_ID, ADSENSE_ENABLED } from "@/lib/adsense";

const SCRIPT_ID = "adsense-loader";

let loadPromise = null;

/**
 * Injects the AdSense loader once, on demand (near-viewport). Safe to call many times.
 */
export function ensureAdSenseLoaded() {
  if (typeof window === "undefined" || !ADSENSE_ENABLED || !ADSENSE_CLIENT_ID) {
    return Promise.resolve();
  }

  if (loadPromise) {
    return loadPromise;
  }

  const existing = document.getElementById(SCRIPT_ID);
  if (existing) {
    loadPromise = existing.dataset.loaded === "true"
      ? Promise.resolve()
      : new Promise((resolve, reject) => {
          existing.addEventListener("load", () => resolve(), { once: true });
          existing.addEventListener(
            "error",
            () => reject(new Error("AdSense script failed to load")),
            { once: true }
          );
        });
    return loadPromise;
  }

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => {
      loadPromise = null;
      reject(new Error("AdSense script failed to load"));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}
