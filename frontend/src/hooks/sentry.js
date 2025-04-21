import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation,
  useNavigationType,
  createRoutesFromChildren,
  matchRoutes,
} from 'react-router-dom'
import * as Sentry from "@sentry/react";
import { useEffect } from 'react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  tunnel: "/tunnel",
  integrations: [
    // Sentry.browserTracingIntegration(),
    Sentry.reactRouterV7BrowserTracingIntegration({
      useEffect,
      useLocation,
      useNavigationType,
      createRoutesFromChildren,
      matchRoutes,
    }),
  ],
  sendDefaultPii: true,
  tracesSampleRate: 1.0,
  tracePropagationTargets: ["localhost", /^\/api\//],
});

export const SentryRoutes = Sentry.withSentryReactRouterV7Routing(Routes);