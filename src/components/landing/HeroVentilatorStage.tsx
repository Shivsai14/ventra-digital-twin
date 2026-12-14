import { useEffect, useRef, useState } from "react";
import {
  mountVentilatorScene,
  type CameraPresetId,
  type ProjectedMarker,
  type VentilatorSceneController,
} from "@/components/twin/ventilatorScene";
import { cn } from "@/lib/utils";

const HERO_PRESETS: { id: CameraPresetId; label: string }[] = [
  { id: "iso", label: "ISO" },
  { id: "front", label: "FRONT" },
  { id: "side", label: "SIDE" },
];

const HERO_MARKER_REGIONS = new Set(["tubing", "airflow", "thermal", "oxygen", "motor"]);

export function HeroVentilatorStage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<VentilatorSceneController | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetId>("iso");
  const [markers, setMarkers] = useState<ProjectedMarker[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const controller = mountVentilatorScene(
      container,
      {
        status: "NORMAL",
        hotspots: [],
        inspectedRegion: null,
        autoOrbit: true,
        simulationRunning: true,
        flowNormalized: 62,
      },
      {
        onModelLoaded: () => {
          setLoaded(true);
        },
        onModelError: (msg) => {
          setLoadError(msg);
        },
        onMarkersProjected: (next) => {
          setMarkers(next.filter((m) => HERO_MARKER_REGIONS.has(m.region)));
        },
      },
    );

    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  const handlePreset = (preset: CameraPresetId) => {
    setActivePreset(preset);
    controllerRef.current?.setCameraPreset(preset);
  };

  return (
    <div className="panel-corner relative flex h-[430px] w-full flex-col overflow-hidden border border-cyan-400/24 bg-[#040914] sm:h-[480px] lg:h-[530px]">
      {/* Top technical rail */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between border-b border-cyan-400/14 bg-[#050d1e]/75 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span
            className="size-1.5 rounded-full bg-cyan-400"
            style={{ boxShadow: "0 0 8px rgba(34, 211, 238, 0.9)" }}
          />
          <span className="font-mono text-[10px] tracking-[0.18em] text-cyan-300 uppercase">
            3D DIGITAL TWIN MODEL
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1">
          {HERO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePreset(preset.id)}
              className={cn(
                "border px-2 py-0.5 font-mono text-[9.5px] tracking-[0.14em] uppercase transition-colors",
                activePreset === preset.id
                  ? "border-cyan-400/65 bg-cyan-400/16 text-cyan-200"
                  : "border-cyan-400/18 bg-[#061124]/80 text-slate-400 hover:border-cyan-400/40 hover:text-slate-200",
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live WebGL 3D Canvas — kept completely clear of backdrop-filter */}
      <div
        ref={containerRef}
        className="relative h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D ventilator digital twin preview"
      />

      {/* Loading state */}
      {!loaded && !loadError && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#040914]/90">
          <div className="size-9 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
          <p className="mt-3 font-mono text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
            LOADING 3D VENTILATOR MODEL
          </p>
        </div>
      )}

      {/* Error fallback */}
      {loadError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#040914]/95 p-6 text-center">
          <div>
            <p className="font-display text-sm font-semibold tracking-wider text-amber-400 uppercase">
              3D Preview Unavailable
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">{loadError}</p>
          </div>
        </div>
      )}

      {/* Subtle projected technical identification markers */}
      {loaded && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {markers.map((marker) => {
            if (!marker.visible) return null;
            return (
              <div
                key={marker.region}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${marker.x}px`, top: `${marker.y}px` }}
              >
                <div className="flex items-center gap-1.5 border border-cyan-400/35 bg-[#050d1e]/85 px-1.5 py-0.5 font-mono text-[8.5px] tracking-[0.14em] text-cyan-200 uppercase">
                  <span
                    className="size-1.5 rounded-full bg-cyan-400"
                    style={{ boxShadow: "0 0 6px rgba(34, 211, 238, 0.9)" }}
                  />
                  <span>{marker.code}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom technical identification strip */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-between gap-2 border-t border-cyan-400/14 bg-[#050d1e]/78 px-4 py-2 font-mono text-[9.5px] tracking-[0.14em] text-slate-400 uppercase">
        <span>VENTRA UNIT · 6 MONITORED CHANNELS</span>
        <span className="text-cyan-400/80">DRAG TO ORBIT · SCROLL TO ZOOM</span>
      </div>
    </div>
  );
}
