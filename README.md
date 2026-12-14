# VENTRA — Ventilator Digital Twin Command Centre

VENTRA is a software-based ventilator digital twin developed to simulate ventilator operating conditions, monitor multiple sensor parameters, visualize system behaviour through an interactive 3D ventilator model, and demonstrate fault detection and engineering diagnostics.

> **Disclaimer:** VENTRA is a software-only engineering simulation platform using synthetic sensor data. It is not connected to physical medical hardware and is not clinically validated.

## Application Views

- **`/` — Project Cover Page**: Overview of the VENTRA digital twin concept, interactive 3D ventilator preview, core capabilities, and simulation workflow.
- **`/dashboard` — Command Centre Overview**: Three-panel workspace pairing live multisensor telemetry and system health on the left, the interactive 3D ventilator digital twin (`public/models/ventilator_model.glb`) in the centre, and live pressure/flow analytics on the right.
- **`/dashboard/telemetry` — Multisensor Telemetry Array**: Full-screen telemetry workstation showing live waveforms, min/avg/max statistics, moving-average airway pressure signal processing, and normalized channel calibration across all six simulated sensors.
- **`/dashboard/diagnostics` — Engineering Diagnostics**: Composite system health gauge, nearest-centroid fault classification, four-stage severity scale, component-wise subsystem diagnostics with 3D inspection jumps, fault probability distribution, multisensor radar signature, and session event history.

## Simulated Channels & Scenarios

- **Sensor Channels**: Airway Pressure (`PRS-01`), Flow Rate (`FLW-02`), Internal Temperature (`TMP-03`), Oxygen Concentration (`O₂-04`), Motor Current (`MTR-05`), and Blower Vibration (`VIB-06`).
- **Operating Scenarios**: Normal Operation, Air Leakage, Blocked Tubing, Overheating, Bearing Wear, and Multiple Faults, controlled via manual selection or automated cycling in the bottom control bar.

## Tech Stack

- React 19 + TypeScript
- TanStack Start / TanStack Router (file-based routing)
- Three.js (`GLTFLoader`, `OrbitControls`, `RoomEnvironment`)
- Recharts
- Tailwind CSS v4

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```
