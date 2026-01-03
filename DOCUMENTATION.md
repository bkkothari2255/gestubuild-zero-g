# GestuBuild: Zero-G - Technical Documentation

## 1. Project Overview
**GestuBuild** is a "Spatial Computing" web prototype that creates a browser-based 3D sandbox. Users manipulate floating objects in a zero-gravity environment using hand gestures detected via their webcam. 

**Core Goal:** To demonstrate high-fidelity, physics-based interaction using only a standard webcam, without requiring VR/AR headsets.

---

## 2. Architecture

The application is built on **React + Vite** and follows a unidirectional data flow for hand tracking.

### A. The Vision Layer (`WebcamInput.tsx`)
- **Engine:** Uses Google MediaPipe's **`GestureRecognizer`** (Advanced AI Classification).
- **Responsibility:** 
    - Captures video feed.
    - Recognizes gestures (`Closed_Fist`, `Victory`, etc.) directly via Neural Net.
    - Maps 2D video coordinates to 3D world coordinates.
    - Applies smoothing to reduce jitter.
- **Visualization:** Renders a canvas overly on the video feed showing:
    - Skeleton connections.
    - **Right Hand**: Green (Active).
    - **Left Hand**: Gray (Ignored).
    - Real-time gesture labels.

### B. The Brain (`HandState.ts`)
- **Tech:** `Zustand` for global state management.
- **State Properties:**
    - `position`: `[x, y, z]` coordinates of the virtual cursor.
    - `isPinching`: Boolean, mapped to "Victory" or "Pointing_Up".
    - `isGrabbing`: Boolean, mapped to "Closed_Fist".
    - `pinchDistance`: (Legacy/Unused) Distance fallback.

### C. The Interaction Layer (`HandController.tsx`)
- **Tech:** `@react-three/cannon` (Physics engine).
- **Representation:** An invisible (or visible for debug) Kinematic Sphere in the 3D world that mirrors the hand state.
- **Mechanics:**
    - **Movement:** The sphere's position is updated every frame to match the smoothed MediaPipe coordinates.
    - **Grabbing:** When `isPinching` or `isGrabbing` is active, it searches for nearby physics bodies.
    - **Spring Constraint:** If an object is found, a physics spring attaches the object to the hand, effectively "grabbing" it.

### D. The World (`Scene.tsx`)
- **Tech:** `Three.js` / `@react-three/fiber`.
- **Environment:**
    - Zero-gravity physics world.
    - Spatial grid helpers (Floor and Back Wall) for depth perception.
    - Interaction Zone (Green wireframe box) to guide user reach.
    - Lighting and Stars for atmosphere.

---

## 3. Gesture Recognition System

We migrated from raw landmark math to an AI-Classifier based approach for maximum robustness during object occlusion (e.g., fists).

### A. Coordinate Mapping (2D to 3D)
Webcam data is 2D (X, Y). We derive 3D coordinates using a "Depth Heuristic":
- **X-Axis:** Mapped directly from video X (inverted for mirroring).
- **Y-Axis:** Mapped directly from video Y (inverted).
- **Z-Axis (Depth):** Calculated based on the **apparent size of the hand**.
    - We measure the distance between the *Wrist* and the *Middle Finger MCP* (knuckle).
    - **Logic:** Larger Hand = Closer to Camera = Closer "Z" value.

### B. Smoothing (Jitter Reduction)
Raw webcam data can be shaky. We use **Linear Interpolation (Lerp)** to smooth the movement.
- **X/Y Smoothing Factor:** 0.15 (Responsive)
- **Z Smoothing Factor:** 0.10 (Stronger smoothing, as depth estimation is noisier)

### C. Gesture Logic
We utilize **MediaPipe Gesture Recognizer** to classify user intent.

1.  **Hand Prioritization**
    -   **Right Hand:** Primary Controller. If detected, the system locks onto it (Green Skeleton).
    -   **Left Hand:** Ignored if Right Hand is present (Gray Skeleton).

2.  **Pinch Detection (Precision Interaction)**
    -   **Gesture:** **"Victory"** (Peace Sign) or **"Pointing_Up"**.
    -   **Visual:** Cursor turns **RED**.
    -   **Usage:** For precise picking or small object manipulation.

3.  **Grab Detection (Power Interaction)**
    -   **Gesture:** **"Closed_Fist"**.
    -   **Mechanism:** The AI detects a fist shape even if fingers are occluded.
    -   **Visual:** Cursor turns into a large **BLUE SQUARE**.
    -   **Usage:** For heavy lifting, throwing, or "power" moves.

---

## 4. Visual Debugging Tools

### 2D Gesture Lab (`GestureTest2D.tsx`)
A dedicated 2D interface to isolate and test input without 3D complexity.
- **Live Data:** Displays real-time X, Y, Z, and Euclidean distances.
- **Visual Feedback:** 
    - Green Circle: Neutral.
    - Red Circle: Pinch Active.
    - Blue Square: Grab (Fist) Active.

### HUD Overlay
- Displays the live video feed with a skeleton wireframe overlay.
- Labels each finger in real-time to verify tracking accuracy.

---

## 5. Technology Stack

- **Runtime:** Node.js 18+
- **Frontend Framework:** React 19 + Vite 5
- **Language:** TypeScript
- **3D Engine:** Three.js / @react-three/fiber
- **Physics:** Cannon.js / @react-three/cannon
- **Computer Vision:** @mediapipe/tasks-vision
- **State Management:** Zustand
- **Styling:** Vanilla CSS (Glassmorphism aesthetics)

---

## 6. Usage Guide

1.  **Start:** Run `npm run dev`.
2.  **Calibrate:** Hold your hand up. Ensure you see the skeletal overlay.
3.  **Interact:**
    -   **Move:** Move hand to control the orange cursor.
    -   **Depth:** Move hand closer/further to push/pull.
    -   **Grab:** Pinch fingers or make a fist near the big green block.
    -   **Throw:** Move hand fast and release the gesture to launch the object.
