import { useEffect, useRef } from 'react';
import { FilesetResolver, GestureRecognizer } from '@mediapipe/tasks-vision';
import { useHandStore } from '../store/HandState';

const WebcamInput = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { setHandState } = useHandStore();
    const smoothedPos = useRef({ x: 0, y: 0, z: 0 });

    useEffect(() => {
        let gestureRecognizer: GestureRecognizer | null = null;
        let animationFrameId: number;

        const setup = async () => {
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
            );
            gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
                    delegate: "GPU"
                },
                runningMode: "VIDEO",
                numHands: 2
            });

            startWebcam();
        };

        const startWebcam = async () => {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({
                        video: { width: 1280, height: 720 }
                    });
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        videoRef.current.addEventListener("loadeddata", predictWebcam);
                    }
                } catch (err) {
                    console.error("Error accessing webcam:", err);
                }
            }
        };

        const drawResults = (results: any, ctx: CanvasRenderingContext2D) => {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

            const landmarksArray = results.landmarks;
            const gesturesArray = results.gestures;
            const handednessArray = results.handedness;

            for (let i = 0; i < landmarksArray.length; i++) {
                const landmarks = landmarksArray[i];
                const handedness = handednessArray[i][0];
                const label = handedness.categoryName; // "Left" or "Right"

                // Get detected gesture for this hand
                const gestureName = gesturesArray[i][0] ? gesturesArray[i][0].categoryName : "None";

                // Color Coding
                const isRight = label === "Right";
                const isGrab = gestureName === "Closed_Fist";
                const isPinch = gestureName === "Victory" || gestureName === "Pointing_Up";

                const mainColor = isRight ? "#00FF00" : "#AAAAAA";

                // --- Skeleton Drawing ---
                const connections = GestureRecognizer.HAND_CONNECTIONS;
                if (connections) {
                    ctx.lineWidth = 2;
                    ctx.strokeStyle = mainColor;
                    for (const c of connections) {
                        const s = landmarks[c.start];
                        const e = landmarks[c.end];
                        ctx.beginPath();
                        ctx.moveTo(s.x * ctx.canvas.width, s.y * ctx.canvas.height);
                        ctx.lineTo(e.x * ctx.canvas.width, e.y * ctx.canvas.height);
                        ctx.stroke();
                    }
                }

                // Points - Highlight tips
                for (let pt of landmarks) {
                    ctx.beginPath();
                    ctx.fillStyle = isGrab ? "#0088FF" : (isPinch ? "#FF0055" : "red");
                    ctx.arc(pt.x * ctx.canvas.width, pt.y * ctx.canvas.height, 3, 0, 2 * Math.PI);
                    ctx.fill();
                }

                // Labels: Hand + Gesture
                const wrist = landmarks[0];
                ctx.save();
                ctx.translate(wrist.x * ctx.canvas.width, wrist.y * ctx.canvas.height);
                ctx.scale(-1, 1); // Flip text back

                ctx.font = "bold 16px Arial";
                ctx.fillStyle = "yellow";
                ctx.fillText(`${label}`, 0, -30);

                ctx.font = "bold 14px monospace";
                ctx.fillStyle = "#FFFFFF";
                ctx.fillText(`Gesture: ${gestureName}`, 0, -10);

                ctx.restore();
            }
        };

        const predictWebcam = async () => {
            if (videoRef.current && gestureRecognizer) {
                const nowInMs = Date.now();
                const results = gestureRecognizer.recognizeForVideo(videoRef.current, nowInMs);

                if (canvasRef.current) {
                    const ctx = canvasRef.current.getContext('2d');
                    if (ctx) {
                        if (canvasRef.current.width !== videoRef.current.videoWidth) {
                            canvasRef.current.width = videoRef.current.videoWidth;
                            canvasRef.current.height = videoRef.current.videoHeight;
                        }

                        ctx.save();
                        ctx.scale(-1, 1);
                        ctx.translate(-canvasRef.current.width, 0);

                        if (results.landmarks && results.landmarks.length > 0) {
                            drawResults(results, ctx);
                        } else {
                            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                        }
                        ctx.restore();
                    }
                }

                // --- LOGIC: Gesture-Based Interaction ---
                if (results.landmarks && results.landmarks.length > 0) {
                    // 1. Find the Primary Hand (Right Hand Preference)
                    let handIndex = 0;
                    if (results.handedness) {
                        const rightForInteraction = results.handedness.findIndex((h: any) => h[0].categoryName === "Right");
                        if (rightForInteraction !== -1) handIndex = rightForInteraction;
                    }

                    const landmarks = results.landmarks[handIndex];
                    const gestureObj = results.gestures[handIndex] ? results.gestures[handIndex][0] : null;
                    const gestureName = gestureObj ? gestureObj.categoryName : "None";

                    // 2. Map Gestures to State
                    const isGrabbing = gestureName === "Closed_Fist";
                    const isPinching = gestureName === "Victory" || gestureName === "Pointing_Up";

                    // 3. Coordinate Mapping (Same as before)
                    const indexTip = landmarks[8];
                    const targetX = (1 - indexTip.x) * 20 - 10;
                    const targetY = (1 - indexTip.y) * 20 - 10;

                    // Z-Depth Heuristic
                    const wrist = landmarks[0];
                    const middleMCP = landmarks[9];
                    const handSize = Math.sqrt(
                        Math.pow(wrist.x - middleMCP.x, 2) +
                        Math.pow(wrist.y - middleMCP.y, 2)
                    );
                    const targetZ = (handSize - 0.05) * 50;

                    // Smoothing
                    const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;

                    smoothedPos.current.x = lerp(smoothedPos.current.x, targetX, 0.15);
                    smoothedPos.current.y = lerp(smoothedPos.current.y, targetY, 0.15);
                    smoothedPos.current.z = lerp(smoothedPos.current.z, targetZ, 0.1);

                    setHandState(
                        [smoothedPos.current.x, smoothedPos.current.y, smoothedPos.current.z],
                        isPinching,
                        isGrabbing,
                        0
                    );
                }

                animationFrameId = requestAnimationFrame(predictWebcam);
            }
        };

        setup();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
                tracks.forEach(t => t.stop());
            }
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            if (gestureRecognizer) gestureRecognizer.close();
        };
    }, [setHandState]);

    return (
        <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000, width: '320px', borderRadius: '12px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.2)', backgroundColor: 'black' }}>
            <video
                ref={videoRef}
                style={{ width: '100%', height: 'auto', display: 'none' }} // Hide raw video, we draw on canvas
                autoPlay
                playsInline
            />
            <canvas
                ref={canvasRef}
                style={{ width: '100%', height: 'auto', display: 'block', transform: 'scaleX(-1)' }} // Mirror canvas via CSS
            />
        </div>
    );
};

export default WebcamInput;
