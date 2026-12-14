import { Link, useRouterState } from "@tanstack/react-router";
import { useSimulation } from "@/context/SimulationContext";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/dashboard", label: "OVERVIEW" },
  { to: "/dashboard/telemetry", label: "TELEMETRY" },
  { to: "/dashboard/diagnostics", label: "DIAGNOSTICS" },
] as const;

export function CommandTopBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { simulationRunning, autoPaused, demoMode, result, clock } = useSimulation();

  const simStatusLabel = !simulationRunning
    ? "STANDBY"
    : demoMode === "auto" && autoPaused
      ? "PAUSED"
      : "RUNNING";

  const simStatusColor = !simulationRunning
    ? "#7e97b4"
    : demoMode === "auto" && autoPaused
      ? "#f59e0b"
      : "#22d3ee";

  const twinColor =
    result.twinStatus === "CRITICAL"
      ? "#ef4444"
      : result.twinStatus === "WARNING"
        ? "#f59e0b"
        : "#22d3ee";

  return (
    <header className="relative z-30 flex h-12 shrink-0 items-center justify-between gap-6 border-b border-cyan-400/20 bg-[#050c1b]/80 px-4 backdrop-blur-md lg:px-5">
      {/* Subtle top edge cyan illumination */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(34, 211, 238, 0.55) 30%, rgba(56, 189, 248, 0.7) 50%, rgba(34, 211, 238, 0.55) 70%, transparent 100%)",
        }}
      />

      {/* Zone 1: VENTRA Brand + Command Centre Title */}
      <Link
        to="/"
        className="flex min-w-0 items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400"
      >
        <div className="flex items-center gap-2">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0 text-cyan-400"
            aria-hidden="true"
          >
            <path
              d="M3.5 5.5H8.2L12 14.5L15.8 5.5H20.5L13.5 20H10.5L3.5 5.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="rgba(34, 211, 238, 0.1)"
              strokeLinejoin="miter"
            />
            <path d="M9.5 5.5H14.5L12 10.5L9.5 5.5Z" fill="currentColor" opacity="0.85" />
          </svg>
          <span className="font-display text-base font-bold tracking-[0.22em] text-cyan-300">
            VENTRA
          </span>
        </div>
        <span className="hidden h-4 w-px bg-cyan-400/25 sm:block" aria-hidden="true" />
        <span className="hidden font-display text-xs font-semibold tracking-[0.2em] text-slate-200 uppercase md:inline">
          VENTILATOR DIGITAL TWIN COMMAND CENTRE
        </span>
      </Link>

      {/* Zone 2: Primary Screen Navigation */}
      <nav
        aria-label="Command Centre Navigation"
        className="flex h-full items-center gap-1 sm:gap-5"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            item.to === "/dashboard"
              ? pathname === "/dashboard" || pathname === "/dashboard/"
              : pathname.startsWith(item.to);

          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "relative flex h-full items-center px-2.5 font-display text-xs font-semibold tracking-[0.18em] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none",
                active ? "text-cyan-300" : "text-slate-400 hover:text-slate-100",
              )}
            >
              {item.label}
              {active && (
                <span
                  className="absolute inset-x-1 bottom-0 h-[2px] bg-cyan-400"
                  style={{ boxShadow: "0 0 12px rgba(34, 211, 238, 0.9)" }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Zone 3: Live Simulation Status + Digital Clock */}
      <div className="flex items-center gap-4 whitespace-nowrap shrink-0">
        <div className="hidden items-center gap-2 font-mono text-[10px] tracking-[0.14em] uppercase lg:flex">
          <span className="text-slate-500">SIM</span>
          <span
            className="inline-flex items-center gap-1.5 font-semibold"
            style={{ color: simStatusColor }}
          >
            {simulationRunning && !(demoMode === "auto" && autoPaused) && (
              <span
                className="size-1.5 rounded-full"
                style={{
                  backgroundColor: simStatusColor,
                  boxShadow: `0 0 8px ${simStatusColor}`,
                }}
              />
            )}
            {simStatusLabel}
          </span>
          <span className="text-slate-700">/</span>
          <span style={{ color: twinColor }}>{result.twinStatus}</span>
        </div>

        <span className="hidden h-4 w-px bg-cyan-400/20 lg:block" aria-hidden="true" />

        <div className="font-mono text-xs font-medium tracking-[0.14em] text-slate-200 tabular-nums">
          {clock}
        </div>
      </div>
    </header>
  );
}
