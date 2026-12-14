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
import { CommandTopBar } from "@/components/command/CommandTopBar";
import { BottomControlStrip } from "@/components/command/BottomControlStrip";

const APP_TITLE = "VENTRA — Ventilator Digital Twin Command Centre";
const APP_DESCRIPTION =
  "Software-only Phase-I ventilator digital twin command centre with 3D model inspection, multisensor telemetry, and predictive maintenance diagnostics using synthetic data.";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#040914] px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-6xl font-bold text-cyan-300">404</h1>
        <h2 className="mt-3 font-display text-lg font-semibold tracking-wider text-slate-100 uppercase">
          Command View Not Found
        </h2>
        <p className="mt-2 text-xs text-slate-400">
          The requested command centre screen does not exist.
        </p>
        <div className="mt-5">
          <Link
            to="/"
            className="inline-flex items-center justify-center border border-cyan-400/50 bg-cyan-400/15 px-4 py-2 font-mono text-xs tracking-wider text-cyan-300 uppercase transition-colors hover:bg-cyan-400/25"
          >
            Return to Overview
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
    <div className="flex min-h-screen items-center justify-center bg-[#040914] px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-semibold tracking-wider text-slate-100 uppercase">
          Command Centre Display Fault
        </h1>
        <p className="mt-2 text-xs text-slate-400">
          An unexpected error occurred while rendering this view.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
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
            Overview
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
      { title: APP_TITLE },
      { name: "description", content: APP_DESCRIPTION },
      { property: "og:title", content: APP_TITLE },
      { property: "og:description", content: APP_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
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
        <div className="tech-grid flex min-h-screen flex-col bg-[#040914] xl:h-screen xl:overflow-hidden">
          <CommandTopBar />
          <div className="relative flex min-h-0 flex-1 flex-col overflow-x-hidden xl:overflow-hidden">
            <Outlet />
          </div>
          <BottomControlStrip />
        </div>
      </SimulationProvider>
    </QueryClientProvider>
  );
}
