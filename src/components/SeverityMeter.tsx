import { cn } from "@/lib/utils";
import { severityColor } from "@/components/ui-kit";
import type { Severity } from "@/types/simulation";

const LEVELS: Severity[] = ["LOW", "MODERATE", "HIGH", "CRITICAL"];

export function SeverityMeter({ severity }: { severity: Severity }) {
  const index = LEVELS.indexOf(severity);
  return (
    <div>
      <p className="label-tech">Fault Severity</p>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {LEVELS.map((level, i) => {
          const on = i <= index;
          return (
            <div
              key={level}
              className="h-2 rounded-full transition-all duration-500"
              style={{
                backgroundColor: on ? severityColor[level] : "var(--border)",
                boxShadow: on ? `0 0 12px -2px ${severityColor[level]}` : "none",
              }}
            />
          );
        })}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {LEVELS.map((level, i) => (
          <span
            key={level}
            className={cn(
              "font-mono text-[0.55rem] tracking-[0.1em] uppercase transition-colors",
              i === index ? "font-semibold" : "text-muted-foreground/60",
            )}
            style={i === index ? { color: severityColor[level] } : undefined}
          >
            {level}
          </span>
        ))}
      </div>
    </div>
  );
}
