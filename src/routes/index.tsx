import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Box,
  Cpu,
  Gauge,
  HeartPulse,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { HeroVentilatorStage } from "@/components/landing/HeroVentilatorStage";

const TITLE = "VENTRA — Ventilator Digital Twin";
const DESCRIPTION =
  "VENTRA is a software-based ventilator digital twin developed to simulate ventilator operating conditions, monitor multiple parameters, visualize system behaviour, and demonstrate fault detection through an interactive 3D engineering environment.";

const FEATURES = [
  {
    code: "01",
    title: "3D Ventilator Visualization",
    description:
      "Interactive 3D ventilator assembly with multi-angle camera presets, free orbital inspection, and subsystem highlight cues.",
    icon: Box,
  },
  {
    code: "02",
    title: "Multisensor Telemetry",
    description:
      "Continuous synthetic monitoring across airway pressure, flow rate, internal temperature, oxygen concentration, motor current, and vibration.",
    icon: Radio,
  },
  {
    code: "03",
    title: "Live Parameter Analytics",
    description:
      "Real-time trend graphs, raw-versus-filtered airway pressure signal processing, and normalized operating band tracking.",
    icon: Activity,
  },
  {
    code: "04",
    title: "Fault Scenario Simulation",
    description:
      "Manual and automated cycling across normal operation and five abnormal profiles including circuit leak, blockage, overheating, bearing wear, and low oxygen.",
    icon: AlertTriangle,
  },
  {
    code: "05",
    title: "System Health Monitoring",
    description:
      "Composite health index, operational state evaluation, and component-level status visibility linked directly to the 3D model.",
    icon: HeartPulse,
  },
  {
    code: "06",
    title: "Diagnostic Insights",
    description:
      "Nearest-centroid fault classification, probability distribution, four-stage severity scaling, multisensor radar signature, and maintenance recommendations.",
    icon: ShieldCheck,
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "SIMULATED INPUTS",
    description:
      "Synthetic ventilator parameters across six sensor channels are generated for baseline and fault operating profiles.",
  },
  {
    step: "02",
    title: "DIGITAL TWIN",
    description:
      "The application maps operating behaviour onto the interactive 3D ventilator model with visual subsystem indicators.",
  },
  {
    step: "03",
    title: "MONITORING",
    description:
      "Live sensor readings, filtered pressure waveforms, and multi-channel telemetry trends update continuously.",
  },
  {
    step: "04",
    title: "FAULT ANALYSIS",
    description:
      "Selected scenarios demonstrate abnormal operating conditions, health degradation, and structured diagnostic outputs.",
  },
] as const;

const ARCHITECTURE_LAYERS = [
  {
    label: "SIMULATION ENGINE",
    value: "6 Synthetic Profiles",
    detail: "Deterministic baseline & fault waveform generation with moving-average filtering.",
  },
  {
    label: "3D VISUALIZATION",
    value: "Interactive GLB Assembly",
    detail: "Real-time Three.js viewport with subsystem anchors and camera inspection presets.",
  },
  {
    label: "TELEMETRY SUITE",
    value: "6 Monitored Parameters",
    detail: "PRS-01, FLW-02, TMP-03, O₂-04, MTR-05, and VIB-06 live streams and calibration bands.",
  },
  {
    label: "DIAGNOSTIC LAYER",
    value: "Health & Fault Classifier",
    detail: "Composite health scoring, severity staging, and component-wise maintenance guidance.",
  },
] as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: LandingPage,
});

function VentraMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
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
  );
}

function LandingPage() {
  return (
    <div className="tech-grid relative min-h-screen bg-[#040914] text-slate-100">
      {/* Subtle atmospheric top glow */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 65% 50% at 50% -10%, rgba(14, 165, 233, 0.22) 0%, transparent 72%)",
        }}
      />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-cyan-400/20 bg-[#050c1b]/82 backdrop-blur-md">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(34, 211, 238, 0.55) 30%, rgba(56, 189, 248, 0.72) 50%, rgba(34, 211, 238, 0.55) 70%, transparent 100%)",
          }}
        />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400"
          >
            <VentraMark size={24} />
            <span className="font-display text-lg font-bold tracking-[0.22em] text-cyan-300">
              VENTRA
            </span>
          </Link>

          <nav aria-label="Project sections" className="hidden items-center gap-8 md:flex">
            <a
              href="#about"
              className="font-display text-xs font-semibold tracking-[0.18em] text-slate-300 uppercase transition-colors hover:text-cyan-300 whitespace-nowrap"
            >
              ABOUT
            </a>
            <a
              href="#features"
              className="font-display text-xs font-semibold tracking-[0.18em] text-slate-300 uppercase transition-colors hover:text-cyan-300 whitespace-nowrap"
            >
              FEATURES
            </a>
            <a
              href="#how-it-works"
              className="font-display text-xs font-semibold tracking-[0.18em] text-slate-300 uppercase transition-colors hover:text-cyan-300 whitespace-nowrap"
            >
              HOW IT WORKS
            </a>
          </nav>

          <Link
            to="/dashboard"
            className="inline-flex shrink-0 items-center gap-2 border border-cyan-400/60 bg-cyan-400/15 px-4 py-2 font-display text-xs font-semibold tracking-[0.16em] text-cyan-200 uppercase transition-colors hover:border-cyan-300 hover:bg-cyan-400/25 hover:text-white whitespace-nowrap"
          >
            VIEW DEMO
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* Two-Column Hero Section */}
        <section className="mx-auto max-w-7xl px-5 pt-10 pb-16 lg:px-8 lg:pt-14 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
            {/* Left Column: Introduction & Primary Actions */}
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-cyan-400" aria-hidden="true" />
                <p className="font-mono text-[11px] font-medium tracking-[0.22em] text-cyan-300 uppercase">
                  SOFTWARE-BASED DIGITAL TWIN
                </p>
              </div>

              <h1 className="mt-5 font-display text-4xl leading-[1.08] font-bold tracking-tight text-slate-50 text-balance sm:text-5xl lg:text-[52px]">
                Intelligent Ventilator Monitoring Through Digital Twin Simulation
              </h1>

              <p className="mt-6 text-[15px] leading-relaxed text-slate-300 sm:text-base">
                VENTRA is a software-based ventilator digital twin developed to simulate ventilator
                operating conditions, monitor multiple parameters, visualize system behaviour and
                demonstrate fault detection through an interactive 3D engineering environment.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2.5 border border-cyan-300 bg-cyan-400 px-6 py-3 font-display text-xs font-bold tracking-[0.18em] text-[#040914] uppercase transition-colors hover:bg-cyan-300 whitespace-nowrap"
                  style={{ boxShadow: "0 0 26px -6px rgba(34, 211, 238, 0.65)" }}
                >
                  VIEW LIVE DEMO
                  <ArrowRight className="size-4" />
                </Link>

                <a
                  href="#features"
                  className="inline-flex items-center gap-2 border border-cyan-400/35 bg-[#071327]/75 px-6 py-3 font-display text-xs font-semibold tracking-[0.18em] text-cyan-200 uppercase transition-colors hover:border-cyan-400/70 hover:bg-cyan-400/12 whitespace-nowrap"
                >
                  EXPLORE FEATURES
                </a>
              </div>

              {/* Grounded Architectural Highlights */}
              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-cyan-400/18 pt-6">
                <div>
                  <p className="font-mono text-2xl font-semibold text-cyan-300 tabular-nums">06</p>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                    Simulated Sensors
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-cyan-300 tabular-nums">06</p>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                    Operating Scenarios
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-cyan-300 tabular-nums">3D</p>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                    Ventilator Model
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive 3D Ventilator Showcase */}
            <div className="w-full">
              <HeroVentilatorStage />
            </div>
          </div>
        </section>

        {/* Section 1: About the Project */}
        <section id="about" className="scroll-mt-20 border-t border-cyan-400/15 py-16 lg:py-22">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-cyan-400/80" aria-hidden="true" />
                  <p className="font-mono text-[10.5px] tracking-[0.2em] text-cyan-300 uppercase">
                    ABOUT THE PROJECT
                  </p>
                </div>

                <h2 className="mt-4 font-display text-2xl font-bold tracking-wide text-slate-50 uppercase sm:text-3xl">
                  Software-Only Ventilator Digital Twin Environment
                </h2>

                <p className="mt-5 text-[15px] leading-relaxed text-slate-300">
                  VENTRA is an engineering demonstration platform built to model how a biomedical
                  ventilator responds across normal and fault operating states without requiring
                  physical hardware. Synthetic sensor streams drive an interactive 3D ventilator
                  representation alongside real-time telemetry waveforms and diagnostic analysis.
                </p>

                <p className="mt-4 text-sm leading-relaxed text-slate-400">
                  The application demonstrates ventilator parameter simulation, multisensor
                  monitoring, interactive 3D visualization, fault-condition injection, composite
                  system health evaluation, and component-level diagnostic recommendations inside a
                  unified command-centre interface. All sensor streams and classifier outputs are
                  synthetically generated for software engineering simulation and are not clinically
                  validated.
                </p>
              </div>

              {/* Technical Architecture Breakdown */}
              <div className="cmd-panel divide-y divide-cyan-400/14">
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                    Platform Architecture
                  </span>
                  <span className="font-mono text-[9.5px] tracking-[0.14em] text-slate-400 uppercase">
                    SOFTWARE SIMULATION
                  </span>
                </div>
                {ARCHITECTURE_LAYERS.map((layer) => (
                  <div key={layer.label} className="px-5 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-[0.16em] text-cyan-400 uppercase">
                        {layer.label}
                      </span>
                      <span className="font-display text-xs font-semibold tracking-wider text-slate-100 uppercase">
                        {layer.value}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{layer.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Key Features */}
        <section
          id="features"
          className="scroll-mt-20 border-t border-cyan-400/15 bg-[#050d1c]/45 py-16 lg:py-22"
        >
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-cyan-400/80" aria-hidden="true" />
                  <p className="font-mono text-[10.5px] tracking-[0.2em] text-cyan-300 uppercase">
                    KEY CAPABILITIES
                  </p>
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold tracking-wide text-slate-50 uppercase sm:text-3xl">
                  Digital Twin Command Features
                </h2>
              </div>

              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-cyan-300 uppercase transition-colors hover:text-cyan-200 whitespace-nowrap"
              >
                OPEN COMMAND CENTRE
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.code}
                    className="cmd-panel flex flex-col justify-between p-5 transition-colors hover:border-cyan-400/40"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-cyan-400/12 pb-3">
                        <span className="font-mono text-xs font-semibold tracking-[0.16em] text-cyan-400 tabular-nums">
                          {feature.code}
                        </span>
                        <Icon className="size-4 text-cyan-300/85" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 font-display text-base font-semibold tracking-wider text-slate-100 uppercase">
                        {feature.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                        {feature.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 3: How It Works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-t border-cyan-400/15 py-16 lg:py-22"
        >
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-cyan-400/80" aria-hidden="true" />
                <p className="font-mono text-[10.5px] tracking-[0.2em] text-cyan-300 uppercase">
                  OPERATIONAL WORKFLOW
                </p>
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold tracking-wide text-slate-50 uppercase sm:text-3xl">
                How VENTRA Works
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                From synthetic sensor generation to fault isolation, every stage of the digital twin
                pipeline runs transparently inside the browser.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item, idx) => (
                <div
                  key={item.step}
                  className="cmd-glass relative flex flex-col border border-cyan-400/18 p-5"
                >
                  <div className="flex items-center justify-between border-b border-cyan-400/12 pb-3">
                    <span className="font-mono text-xs font-semibold tracking-[0.16em] text-cyan-300 tabular-nums">
                      STEP {item.step}
                    </span>
                    {idx < WORKFLOW_STEPS.length - 1 ? (
                      <ArrowRight
                        className="hidden size-3.5 text-cyan-400/55 lg:block"
                        aria-hidden="true"
                      />
                    ) : (
                      <Cpu className="size-3.5 text-cyan-400/70" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="mt-4 font-display text-sm font-bold tracking-[0.16em] text-slate-100 uppercase">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Compact Launch Strip */}
            <div className="cmd-panel mt-12 flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center lg:px-8">
              <div className="flex items-start gap-4">
                <Gauge className="mt-0.5 size-6 shrink-0 text-cyan-400" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-base font-bold tracking-[0.14em] text-slate-100 uppercase">
                    Ready to Inspect the Live Digital Twin?
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Launch the VENTRA Command Centre to switch fault scenarios, orbit the 3D
                    ventilator, and inspect multisensor diagnostics.
                  </p>
                </div>
              </div>
              <Link
                to="/dashboard"
                className="inline-flex shrink-0 items-center gap-2 border border-cyan-300 bg-cyan-400 px-5 py-2.5 font-display text-xs font-bold tracking-[0.18em] text-[#040914] uppercase transition-colors hover:bg-cyan-300 whitespace-nowrap"
              >
                VIEW LIVE DEMO
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Compact Footer */}
      <footer className="relative z-10 border-t border-cyan-400/18 bg-[#040a16]/90">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 py-6 sm:flex-row sm:items-center lg:px-8">
          <div className="flex items-center gap-3">
            <VentraMark size={20} />
            <div>
              <p className="font-display text-xs font-bold tracking-[0.18em] text-cyan-300 uppercase">
                VENTRA — VENTILATOR DIGITAL TWIN
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                Software-only engineering demonstration platform.
              </p>
            </div>
          </div>

          <nav aria-label="Dashboard routes" className="flex flex-wrap items-center gap-6">
            <Link
              to="/dashboard"
              className="font-mono text-[10.5px] tracking-[0.16em] text-slate-300 uppercase transition-colors hover:text-cyan-300 whitespace-nowrap"
            >
              OVERVIEW
            </Link>
            <Link
              to="/dashboard/telemetry"
              className="font-mono text-[10.5px] tracking-[0.16em] text-slate-300 uppercase transition-colors hover:text-cyan-300 whitespace-nowrap"
            >
              TELEMETRY
            </Link>
            <Link
              to="/dashboard/diagnostics"
              className="font-mono text-[10.5px] tracking-[0.16em] text-slate-300 uppercase transition-colors hover:text-cyan-300 whitespace-nowrap"
            >
              DIAGNOSTICS
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
