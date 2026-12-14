import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SimulationProvider } from "@/context/SimulationContext";

const APP_TITLE = "VENTRA — Ventilator Digital Twin";
const APP_SITE_NAME = "VENTRA — VENTILATOR DIGITAL TWIN COMMAND CENTRE";
const APP_DESCRIPTION =
  "VENTRA is a software-based ventilator digital twin platform for simulating ventilator operating conditions, monitoring multisensor telemetry, visualizing 3D system behaviour, and demonstrating fault diagnostics.";

function NotFoundComponent() {
  return (
    <div className="tech-grid flex min-h-screen items-center justify-center bg-[#040914] px-4">
      <div className="cmd-panel max-w-md p-8 text-center">
        <h1 className="font-display text-6xl font-bold text-cyan-300">404</h1>
        <h2 className="mt-3 font-display text-lg font-semibold tracking-wider text-slate-100 uppercase">
          View Not Found
        </h2>
        <p className="mt-2 text-xs text-slate-400">The requested VENTRA route does not exist.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center border border-cyan-400/25 bg-[#081226] px-4 py-2 font-mono text-xs tracking-wider text-slate-200 uppercase transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
          >
            Project Home
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center border border-cyan-400/50 bg-cyan-400/15 px-4 py-2 font-mono text-xs tracking-wider text-cyan-300 uppercase transition-colors hover:bg-cyan-400/25"
          >
            Launch Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="tech-grid flex min-h-screen items-center justify-center bg-[#040914] px-4">
      <div className="cmd-panel max-w-md p-8 text-center">
        <h1 className="font-display text-xl font-semibold tracking-wider text-slate-100 uppercase">
          VENTRA Display Fault
        </h1>
        <p className="mt-2 text-xs text-slate-400">
          An unexpected error occurred while rendering this view.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center border border-cyan-400/50 bg-cyan-400/15 px-4 py-2 font-mono text-xs tracking-wider text-cyan-300 uppercase transition-colors hover:bg-cyan-400/25"
          >
            Retry
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center border border-cyan-400/20 bg-[#081226] px-4 py-2 font-mono text-xs tracking-wider text-slate-300 uppercase transition-colors hover:text-cyan-300"
          >
            Home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#040914" },
      { name: "application-name", content: "VENTRA" },
      { title: APP_TITLE },
      { name: "description", content: APP_DESCRIPTION },
      { property: "og:site_name", content: APP_SITE_NAME },
      { property: "og:title", content: APP_TITLE },
      { property: "og:description", content: APP_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: APP_TITLE },
      { name: "twitter:description", content: APP_DESCRIPTION },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg?v=2", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon-32x32.png?v=2", type: "image/png", sizes: "32x32" },
      { rel: "icon", href: "/favicon-16x16.png?v=2", type: "image/png", sizes: "16x16" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=2", sizes: "180x180" },
      { rel: "shortcut icon", href: "/favicon.ico?v=2" },
      { rel: "manifest", href: "/site.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <HeadContent />
      </head>
      <body className="bg-[#040914] text-slate-100 antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <SimulationProvider>
        <Outlet />
      </SimulationProvider>
    </QueryClientProvider>
  );
}
