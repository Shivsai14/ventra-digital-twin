import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Compass, Eye, EyeOff, Orbit, RotateCcw, X } from "lucide-react";
import {
  mountVentilatorScene,
  type CameraPresetId,
  type ProjectedMarker,
  type VentilatorSceneController,
} from "@/components/twin/ventilatorScene";
import type { SensorData, TwinRegion, TwinStatus } from "@/types/simulation";
import { cn } from "@/lib/utils";

interface VentilatorViewport3DProps {
  status: TwinStatus;
  hotspots: TwinRegion[];
  highlights: string[];
  scenarioLabel: string;
  sensors: SensorData[];
  simulationRunning: boolean;
  inspectedRegion: TwinRegion | null;
  onInspectRegion: (region: TwinRegion | null) => void;
}

const REGION_DESCRIPTIONS: Record<TwinRegion, { title: string; subsystem: string }> = {
  tubing: {
    title: "Breathing Circuit",
    subsystem: "Inspiratory / Expiratory Conduit",
  },
  airflow: {
    title: "Airflow Delivery Path",
    subsystem: "Proportional Flow Manifold",
  },
  motor: {
    title: "Blower & Bearings",
    subsystem: "Turbine Drive Assembly",
  },
  thermal: {
    title: "Thermal Cooling Vents",
    subsystem: "Rear Heat-Dissipation Channel",
  },
  oxygen: {
    title: "Oxygen Mixing Inlet",
    subsystem: "O₂ Blending Port",
  },
  outlet: {
    title: "Patient Airway Outlet",
    subsystem: "Distal Circuit Interface",
  },
};

const PRESETS: { id: CameraPresetId; label: string }[] = [
  { id: "iso", label: "ISO" },
  { id: "front", label: "FRONT" },
  { id: "side", label: "SIDE" },
  { id: "rear", label: "REAR" },
];

function MiniWave({ values, color }: { values: number[]; color: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * 100;
      const y = 24 - ((v - min) / span) * 20 - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="h-7 w-full">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VentilatorViewport3D({
  status,
  hotspots,
  highlights,
  scenarioLabel,
  sensors,
  simulationRunning,
  inspectedRegion,
  onInspectRegion,
}: VentilatorViewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<VentilatorSceneController | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [meshCount, setMeshCount] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPresetId>("iso");
  const [markers, setMarkers] = useState<ProjectedMarker[]>([]);

  const flowSensor = sensors.find((s) => s.key === "flow");
  const flowNormalized = flowSensor?.normalized ?? 50;

  // Mount Three.js WebGL scene once on client
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const controller = mountVentilatorScene(
      el,
      {
        status,
        hotspots,
        inspectedRegion,
        autoOrbit,
        simulationRunning,
        flowNormalized,
      },
      {
        onModelLoaded: (count) => {
          setMeshCount(count);
          setLoaded(true);
        },
        onModelError: (msg) => {
          setLoadError(msg);
        },
        onMarkersProjected: (projected) => {
          setMarkers(projected);
        },
      },
    );

    controllerRef.current = controller;
    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
    // Intentionally mounted once; live state updates flow through controller.updateState
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push reactive simulation state to Three.js without remounting WebGL
  useEffect(() => {
    controllerRef.current?.updateState({
      status,
      hotspots,
      inspectedRegion,
      autoOrbit,
      simulationRunning,
      flowNormalized,
    });
  }, [status, hotspots, inspectedRegion, autoOrbit, simulationRunning, flowNormalized]);

  // Smoothly focus camera when user clicks a subsystem
  useEffect(() => {
    if (inspectedRegion) {
      controllerRef.current?.focusRegion(inspectedRegion);
    }
  }, [inspectedRegion]);

  const handlePreset = useCallback(
    (preset: CameraPresetId) => {
      setActivePreset(preset);
      onInspectRegion(null);
      controllerRef.current?.setCameraPreset(preset);
    },
    [onInspectRegion],
  );

  const handleResetView = useCallback(() => {
    setActivePreset("iso");
    setAutoOrbit(true);
    onInspectRegion(null);
    controllerRef.current?.setCameraPreset("iso");
  }, [onInspectRegion]);

  const inspectedMarker = useMemo(
    () => (inspectedRegion ? (markers.find((m) => m.region === inspectedRegion) ?? null) : null),
    [inspectedRegion, markers],
  );

  const inspectedSensor = useMemo(() => {
    if (!inspectedMarker) return null;
    return sensors.find((s) => s.key === inspectedMarker.sensorKey) ?? null;
  }, [inspectedMarker, sensors]);

  const statusAccent =
    status === "CRITICAL" ? "#ef4444" : status === "WARNING" ? "#f59e0b" : "#22d3ee";

  return (
    <div className="relative flex h-full min-h-[420px] w-full flex-col overflow-hidden bg-[#040914]">
      {/* Subtle radial atmospheric depth backdrop behind the 3D viewport */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(14, 165, 233, 0.12) 0%, rgba(6, 18, 38, 0.35) 45%, rgba(4, 9, 20, 0) 75%)",
        }}
      />

      {/* Dedicated WebGL canvas container (isolated from React HUD overlays) */}
      <div
        ref={mountRef}
        className="relative h-full w-full flex-1 cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Ventilator Digital Twin viewport"
      />

      {/* Loading / Error State */}
      {!loaded && !loadError && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#040914]/85">
          <div className="size-10 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
          <p className="mt-3 font-mono text-[11px] tracking-[0.22em] text-cyan-300 uppercase">
            Initializing 3D Ventilator Model
          </p>
        </div>
      )}
      {loadError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#040914]/90 px-6 text-center">
          <p className="font-mono text-xs tracking-wider text-rose-400 uppercase">
            3D Model Load Fault
          </p>
          <p className="mt-1.5 text-xs text-slate-400">{loadError}</p>
        </div>
      )}

      {/* Top HUD Overlay: Twin Header + Camera Preset Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 px-3.5 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 border border-cyan-400/25 bg-[#050e20]/72 px-2.5 py-1 shadow-[0_0_16px_-6px_rgba(34,211,238,0.35)]">
            <Compass className="size-3.5 text-cyan-400" />
            <span className="font-mono text-[10px] tracking-[0.18em] text-slate-100 uppercase">
              3D Digital Twin
            </span>
            <span className="text-slate-600">·</span>
            <span
              className="font-mono text-[10px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: statusAccent }}
            >
              {status}
            </span>
          </div>
          <span className="hidden font-mono text-[10px] tracking-[0.14em] text-slate-300/90 uppercase lg:inline">
            {scenarioLabel}
            {loaded && meshCount > 0 ? ` · ${meshCount} Components` : ""}
          </span>
        </div>

        {/* Camera Controls */}
        <div className="pointer-events-auto flex items-center gap-1 border border-cyan-400/22 bg-[#050e20]/72 p-0.5 shadow-[0_0_16px_-8px_rgba(34,211,238,0.3)]">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePreset(p.id)}
              className={cn(
                "px-2 py-1 font-mono text-[10px] tracking-[0.14em] transition-colors whitespace-nowrap shrink-0",
                activePreset === p.id && !inspectedRegion
                  ? "bg-cyan-400/20 text-cyan-300"
                  : "text-slate-400 hover:text-slate-200",
              )}
            >
              {p.label}
            </button>
          ))}
          <span className="mx-0.5 h-3.5 w-px bg-cyan-400/20" />
          <button
            type="button"
            onClick={() => setAutoOrbit((prev) => !prev)}
            title={autoOrbit ? "Pause auto-orbit" : "Enable auto-orbit"}
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] tracking-[0.12em] transition-colors whitespace-nowrap shrink-0",
              autoOrbit ? "text-cyan-300" : "text-slate-500 hover:text-slate-300",
            )}
          >
            <Orbit className="size-3" />
            <span className="hidden sm:inline">ORBIT</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMarkers((prev) => !prev)}
            title={showMarkers ? "Hide component pins" : "Show component pins"}
            className={cn(
              "inline-flex items-center px-1.5 py-1 transition-colors",
              showMarkers ? "text-cyan-300" : "text-slate-500 hover:text-slate-300",
            )}
          >
            {showMarkers ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Reset camera view"
            className="inline-flex items-center px-1.5 py-1 text-slate-400 transition-colors hover:text-cyan-300"
          >
            <RotateCcw className="size-3" />
          </button>
        </div>
      </div>

      {/* Projected 3D Component Callout Markers */}
      {loaded && showMarkers && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {markers.map((m) => {
            if (!m.visible) return null;
            const isHot = hotspots.includes(m.region);
            const isSelected = inspectedRegion === m.region;
            const markerColor = isHot ? statusAccent : isSelected ? "#22d3ee" : "#38bdf8";

            return (
              <button
                key={m.region}
                type="button"
                onClick={() => onInspectRegion(isSelected ? null : m.region)}
                style={{
                  transform: `translate3d(${m.x}px, ${m.y}px, 0) translate(-50%, -50%)`,
                }}
                className="pointer-events-auto group absolute top-0 left-0 flex items-center gap-1.5 focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "relative flex size-3.5 items-center justify-center rounded-full border transition-transform group-hover:scale-125",
                    isHot || isSelected ? "scale-110" : "opacity-85",
                  )}
                  style={{
                    borderColor: markerColor,
                    backgroundColor: `${markerColor}30`,
                    boxShadow: isHot || isSelected ? `0 0 12px ${markerColor}` : "none",
                  }}
                >
                  <span
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: markerColor }}
                  />
                </span>
                <span
                  className={cn(
                    "border px-1.5 py-0.5 font-mono text-[9px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors",
                    isHot
                      ? "border-amber-400/60 bg-[#061024]/82 text-slate-100"
                      : isSelected
                        ? "border-cyan-400/65 bg-[#061329]/84 text-cyan-200"
                        : "border-cyan-400/25 bg-[#050e20]/70 text-slate-200 group-hover:border-cyan-400/55 group-hover:text-cyan-200",
                  )}
                  style={
                    isHot ? { borderColor: `${markerColor}90`, color: markerColor } : undefined
                  }
                >
                  {m.code}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive Component Diagnostic Inspection Popover (inspired by reference video floating callout) */}
      {inspectedRegion && inspectedSensor && (
        <div className="absolute right-3.5 bottom-12 z-20 w-64 border border-cyan-400/35 bg-[#061126]/82 p-3 shadow-[0_14px_32px_-12px_rgba(0,6,18,0.9),0_0_20px_-8px_rgba(34,211,238,0.35)]">
          <div className="flex items-start justify-between gap-2 border-b border-cyan-400/15 pb-2">
            <div>
              <p className="font-mono text-[9px] tracking-[0.18em] text-cyan-400 uppercase">
                {inspectedSensor.id} · Component Telemetry
              </p>
              <h4 className="mt-0.5 text-xs font-semibold text-slate-100">
                {REGION_DESCRIPTIONS[inspectedRegion].title}
              </h4>
              <p className="text-[10px] text-slate-400">
                {REGION_DESCRIPTIONS[inspectedRegion].subsystem}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onInspectRegion(null)}
              className="p-0.5 text-slate-400 transition-colors hover:text-slate-100"
              aria-label="Close component inspection"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5">
              <span
                className="font-mono text-xl font-semibold tabular-nums"
                style={{
                  color:
                    inspectedSensor.status === "CRITICAL"
                      ? "#ef4444"
                      : inspectedSensor.status === "WARNING"
                        ? "#f59e0b"
                        : "#22d3ee",
                }}
              >
                {inspectedSensor.value.toFixed(inspectedSensor.decimals)}
              </span>
              <span className="font-mono text-[10px] text-slate-400">{inspectedSensor.unit}</span>
            </div>
            <span
              className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{
                color:
                  inspectedSensor.status === "CRITICAL"
                    ? "#ef4444"
                    : inspectedSensor.status === "WARNING"
                      ? "#f59e0b"
                      : "#22d3ee",
              }}
            >
              {inspectedSensor.status}
            </span>
          </div>

          <div className="mt-2">
            <MiniWave
              values={inspectedSensor.sparkline}
              color={
                inspectedSensor.status === "CRITICAL"
                  ? "#ef4444"
                  : inspectedSensor.status === "WARNING"
                    ? "#f59e0b"
                    : "#22d3ee"
              }
            />
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-cyan-400/15 pt-1.5 font-mono text-[9px] text-slate-400 tabular-nums">
            <span>
              BAND: {inspectedSensor.min}–{inspectedSensor.max} {inspectedSensor.unit}
            </span>
            <span>LOAD {inspectedSensor.normalized}%</span>
          </div>
        </div>
      )}

      {/* Bottom Viewport Telemetry Footnote: Active Observations + Drag Hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-cyan-400/10 bg-gradient-to-t from-[#040914]/95 to-transparent px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2 overflow-hidden font-mono text-[10px] text-slate-300">
          <span className="shrink-0 uppercase tracking-[0.14em]" style={{ color: statusAccent }}>
            {hotspots.length > 0
              ? `HOTSPOTS (${hotspots.length}): ${hotspots.join(" / ").toUpperCase()}`
              : "ALL SUBSYSTEMS NOMINAL"}
          </span>
          {highlights[0] && (
            <>
              <span className="text-slate-600">·</span>
              <span className="truncate text-slate-400">{highlights[0]}</span>
            </>
          )}
        </div>
        <span className="hidden shrink-0 font-mono text-[9px] tracking-[0.14em] text-slate-500 uppercase sm:inline">
          Drag to Orbit · Scroll to Zoom · Click Pin to Inspect
        </span>
      </div>
    </div>
  );
}
