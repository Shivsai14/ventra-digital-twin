import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SensorStatus, Severity, TwinStatus } from "@/types/simulation";

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("panel panel-corner p-5", className)}>{children}</section>
  );
}

export function PanelHeading({
  eyebrow,
  title,
  right,
}: {
  eyebrow: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <header className="mb-4 flex items-start justify-between gap-3">
      <div>
        <p className="label-tech">{eyebrow}</p>
        <h2 className="mt-1 text-base font-semibold tracking-tight text-foreground">
          {title}
        </h2>
      </div>
      {right}
    </header>
  );
}

const statusStyles: Record<SensorStatus, string> = {
  NORMAL: "text-primary border-primary/40 bg-primary/10",
  WARNING: "text-warning border-warning/40 bg-warning/10",
  CRITICAL: "text-critical border-critical/45 bg-critical/12",
};

export function StatusChip({
  status,
  className,
  children,
}: {
  status: SensorStatus | TwinStatus;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[0.62rem] tracking-[0.16em] uppercase",
        statusStyles[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current node-pulse" />
      {children ?? status}
    </span>
  );
}

export const severityColor: Record<Severity, string> = {
  LOW: "var(--cyan-signal)",
  MODERATE: "var(--warning)",
  HIGH: "oklch(0.72 0.18 55)",
  CRITICAL: "var(--critical)",
};

export const statusColor: Record<SensorStatus, string> = {
  NORMAL: "var(--cyan-signal)",
  WARNING: "var(--warning)",
  CRITICAL: "var(--critical)",
};
