import { useEffect, useState } from "react";
import { Wind, ShieldCheck } from "lucide-react";

export function Header() {
  const [clock, setClock] = useState("--:--:--");

  useEffect(() => {
    const fmt = (d: Date) =>
      [d.getHours(), d.getMinutes(), d.getSeconds()]
        .map((n) => String(n).padStart(2, "0"))
        .join(":");
    setClock(fmt(new Date()));
    const id = setInterval(() => setClock(fmt(new Date())), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="panel flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4">
        <div className="relative grid size-12 place-items-center rounded-xl border border-primary/40 bg-primary/10 glow-cyan">
          <Wind className="size-6 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight lg:text-2xl">
            Ventilator Digital Twin
          </h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[0.62rem] tracking-[0.16em] text-primary uppercase">
              <ShieldCheck className="size-3" />
              Simulation Mode
            </span>
            <span className="rounded-md border border-border bg-secondary/60 px-2 py-0.5 font-mono text-[0.62rem] tracking-[0.16em] text-muted-foreground uppercase">
              Demo Mode • Synthetic Data
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="min-w-[10rem] rounded-lg border border-border bg-panel-raised/60 px-4 py-3">
          <p className="label-tech">System Status</p>
          <p className="mt-1 font-mono text-sm text-primary">Simulation Engine: Ready</p>
        </div>
        <div className="min-w-[9rem] rounded-lg border border-border bg-panel-raised/60 px-4 py-3">
          <p className="label-tech">Simulated Timestamp</p>
          <p className="mt-1 font-mono text-sm tabular-nums">{clock}</p>
        </div>
      </div>
    </header>
  );
}
