import { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSphere, useSpring } from '@react-three/cannon';
import { useHandStore } from '../store/HandState';
import { Vector3 } from 'three';
import { Trail } from '@react-three/drei';

// Helper component for the spring mechanics
const GrabConstraint = ({ handRef, targetRef }: { handRef: any; targetRef: any }) => {
    useSpring(handRef, targetRef, {
        restLength: 0,
        stiffness: 100,
        damping: 1,
    });
    return null;
};

interface HandControllerProps {
    targets: Array<{ ref: any; api: any }>;
}

const HandController = ({ targets }: HandControllerProps) => {
    const { position, isPinching } = useHandStore();

    // Hand Physics Body (Kinematic - we control it)
    const [ref, api] = useSphere(() => ({
        type: 'Kinematic',
        args: [0.5], // Radius
        position: [0, 0, 0]
    }));

    const lastPos = useRef([0, 0, 0]);

    // Tracking target positions
    // We create a map or array of refs to positions
    // Note: This is slightly expensive if we have many objects, but for 5 it's fine.
    // We can't call hooks in loop, so we assume targets is stable.

    // We needs to know where targets are. 
    // We will attach a subscriber to each target in a useEffect
    const targetPositions = useMemo(() => new Map<any, Vector3>(), []);

    useEffect(() => {
        const unsubs = targets.map(t => {
            const vec = new Vector3();
            targetPositions.set(t.ref, vec);
            return t.api.position.subscribe((v: [number, number, number]) => vec.set(...v));
        });
        return () => unsubs.forEach(u => u());
    }, [targets, targetPositions]);


    const [grabbedTarget, setGrabbedTarget] = useState<any | null>(null);

    useFrame((_, delta) => {
        // 1. Move Hand to match Store
        api.position.set(...position);

        // Track velocity manually for throwing (optional if Physics engine handles it)
        // calculated v = (current - last) / delta
        const vx = (position[0] - lastPos.current[0]) / delta;
        const vy = (position[1] - lastPos.current[1]) / delta;
        const vz = (position[2] - lastPos.current[2]) / delta;

        // Ideally we set velocity on the kinematic body so it impacts dynamic bodies correctly?
        // api.velocity.set(vx, vy, vz); // Kinematic bodies often ignore this for movement, but it helps collisions.
        // Actually, for Kinematic bodies, setting position is main way. Setting velocity might handle contact.
        api.velocity.set(vx, vy, vz);

        lastPos.current = position;

        // 2. Grabbing Logic
        if (isPinching && !grabbedTarget) {
            // Find closest
            let closestDist = Infinity;
            let closestItem = null;
            const handPos = new Vector3(...position);

            targets.forEach(t => {
                const tPos = targetPositions.get(t.ref);
                if (tPos) {
                    const dist = handPos.distanceTo(tPos);
                    // Threshold to grab: e.g. 1.5 units
                    if (dist < 2.5 && dist < closestDist) {
                        closestDist = dist;
                        closestItem = t;
                    }
                }
            });

            if (closestItem) {
                setGrabbedTarget(closestItem);
            }
        }

        if (!isPinching && grabbedTarget) {
            // Release
            // "Preserve the velocity (throw effect)"
            // When constraint is removed, the dynamic body should keep its momentum.
            // Since it was attached to us via Spring, it has velocity.
            // We can also impart extra impulse if needed, but Physics engine should handle inertia.
            // To ensure smooth throw, we might want to wake it up or set velocity explicitly if Spring didn't transmit enough.
            // But let's trust cannon first.
            setGrabbedTarget(null);
        }
    });

    return (
        <>
            <Trail
                width={0.2}
                length={8}
                color={isPinching ? "hotpink" : "orange"}
                attenuation={(t) => t * t}
            >
                <mesh ref={ref as any}>
                    <sphereGeometry args={[0.2, 32, 32]} />
                    <meshStandardMaterial color={isPinching ? "hotpink" : "orange"} transparent opacity={0.8} />
                </mesh>
            </Trail>

            {grabbedTarget && (
                <GrabConstraint handRef={ref} targetRef={grabbedTarget.ref} />
            )}
        </>
    );
};

export default HandController;
