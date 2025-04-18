import * as Sentry from "@sentry/node";

// Ensure to call this before importing any other modules!
Sentry.init({
  dsn: "https://f33f337bbb4c362bd283cc8f583adbdf@o4509162814373888.ingest.us.sentry.io/4509162818895872",
  tracesSampleRate: 1.0
});