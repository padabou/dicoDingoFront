// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

const enableReplay = process.env.NEXT_PUBLIC_SENTRY_REPLAY === "true";
const isProd = process.env.NODE_ENV === "production";

Sentry.init({
  dsn: "https://b3a49e7786bdd928457eafa90db11e00@o4510399373180928.ingest.de.sentry.io/4510510807842896",

  // Replay is expensive on mobile main thread; opt-in via env only
  integrations: enableReplay ? [Sentry.replayIntegration()] : [],

  tracesSampleRate: isProd ? 0.05 : 1,

  ...(enableReplay
    ? {
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0
      }
    : {})
});

export const onRouterTransitionStart =
  Sentry.captureRouterTransitionStart;
