# VENTRA – Ventilator Digital Twin

VENTRA is a software-based ventilator digital twin developed to simulate ventilator operating conditions and monitor different parameters through an interactive dashboard.

The project combines a 3D ventilator model with simulated sensor data, live graphs, system health monitoring, and fault detection. It is designed as an engineering demonstration of how a digital twin can be used to visualize and understand system behaviour.

**Note:** This is a software-only simulation that uses synthetic sensor data. It is not connected to physical medical equipment and is not intended for clinical use.

## Technologies Used

- React 19
- TypeScript
- TanStack Start and TanStack Router
- Three.js
- Recharts
- Tailwind CSS
- Blender (3D model creation)

## Features

- Interactive 3D ventilator model.
- Live monitoring of six simulated sensor channels.
- Pressure and flow waveform visualization.
- Different operating scenarios, including normal operation and simulated faults.
- System health monitoring and fault classification.
- Engineering diagnostics with subsystem-level information.
- Manual scenario selection and automatic scenario cycling.

## The Process

I started by planning the dashboard and deciding how the different parts of the digital twin would work together.

The interface was developed using React and TypeScript. A ventilator model was created in Blender and exported as a GLB file for use in the application through Three.js.

I then worked on the simulation logic to generate sensor values and represent different operating conditions. These values are displayed through telemetry panels and graphs. Separate dashboard views were also developed for system monitoring and engineering diagnostics.

## What I Learned

Working on VENTRA helped me understand how a digital twin can combine 3D visualization, simulated data, and software-based monitoring.

I also gained practical experience with React, TypeScript, Three.js, and Blender. One of the main things I learned was how to connect a 3D model with a dashboard and present simulation data in a way that is easy to understand.

## How Can It Be Improved?

- Connect the system to real sensor data.
- Improve the simulation using more detailed operating models.
- Test and validate fault detection with real-world data.
- Add more operating scenarios and diagnostic features.
- Improve the interaction between the 3D model and system monitoring.

## Running the Project

Clone the repository:

```bash
git clone https://github.com/Shivsai14/ventra-digital-twin.git
cd ventra-digital-twin
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Live Demo

<img width="1916" height="919" alt="image" src="https://github.com/user-attachments/assets/d6baeaa5-16e1-42ba-87ee-4e8f7d875c7e" />
<img width="1911" height="920" alt="image" src="https://github.com/user-attachments/assets/ae8bb46a-3622-401b-a3ae-aad6165143ae" />
<img width="1920" height="922" alt="image" src="https://github.com/user-attachments/assets/e8808170-25c8-4337-9427-bd5446525ad4" />


