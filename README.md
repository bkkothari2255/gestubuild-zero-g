# GestuBuild: Zero-G

A Spatial Computing web prototype where you manipulate floating objects using hand gestures via your webcam.

**[📚 Read Full Technical Documentation](./DOCUMENTATION.md)**

## Features

- **Advanced Hand Tracking**: Powered by MediaPipe **Gesture Recognizer** (AI Classification).
- **Dual Gesture System**:
    - **Pinch**: Precision grab using "Victory" (Peace Sign) or "Pointing Up".
    - **Fist (Grab)**: Power grab by making a "Closed Fist".
- **Physics**: Zero-gravity simulation using Cannon.js with Spring constraints.
- **Visual Debugging**:
    - Real-time Skeleton Overlay.
    - Right Hand Priority Visualization (Green = Active).
    - Dedicated 2D Gesture Lab for calibration.
- **Interaction**: 
    - **Move**: Your hand controls a cursor in 3D space.
    - **Throw**: Release to throw objects with preserved momentum.

## Tech Stack

- **Core**: React 19 + Vite 5 (TypeScript)
- **3D**: Three.js, @react-three/fiber, @react-three/drei
- **Physics**: @react-three/cannon
- **AI/CV**: @mediapipe/tasks-vision

## Prerequisites

- Node.js 18+ (Verified on Node 18)
- Webcam

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Open in Browser**
   - Allow Camera Access.
   - Stand back slightly so your hand is clearly visible.

## Controls

- **Cursor**: The orange sphere tracks your index finger.
- **Z-Axis (Depth)**: Move your hand closer to the camera to move "forward" into the scene. Move away to pull back.
- **Grab**: Touch a floating cube with the cursor and **PINCH** your fingers. The cursor turns **Pink**.
- **Throw**: Move your hand and release the pinch.

## Architecture

- `src/store/HandState.ts`: Global state for hand coordinates.
- `src/components/WebcamInput.tsx`: Headless component handling CV logic.
- `src/components/HandController.tsx`: Physics-based hand interaction logic.
- `src/components/Scene.tsx`: Main 3D scene composition.
