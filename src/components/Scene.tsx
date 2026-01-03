import { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics, useBox } from '@react-three/cannon';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import HandController from './HandController';

const BigBlock = ({ position, addTarget }: { position: [number, number, number], addTarget: (t: any) => void }) => {
    const [ref, api] = useBox(() => ({
        mass: 1,
        position,
        args: [3, 3, 3], // Large size
        linearDamping: 0.9, // Higher damping to make it stop easier (easier to catch)
        angularDamping: 0.9
    }));

    useEffect(() => {
        addTarget({ ref, api });
    }, [ref, api, addTarget]);

    return (
        <mesh ref={ref as any}>
            <boxGeometry args={[3, 3, 3]} />
            <meshStandardMaterial color="#00ff88" roughness={0.2} metalness={0.8} />
        </mesh>
    );
};

const Scene = () => {
    const [targets, setTargets] = useState<any[]>([]);

    const addTarget = (t: any) => {
        setTargets(prev => {
            if (prev.find(x => x.ref === t.ref)) return prev;
            return [...prev, t];
        });
    };

    return (
        <div style={{ width: '100vw', height: '100vh', background: '#050510' }}>
            <Canvas camera={{ position: [0, 0, 15], fov: 50 }} shadows>
                <Environment preset="city" />
                <ambientLight intensity={0.4} />
                <pointLight position={[10, 10, 10]} intensity={1} castShadow />

                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

                <Physics gravity={[0, 0, 0]}>
                    <HandController targets={targets} />

                    {/* Single Big Object */}
                    <BigBlock position={[0, 0, 0]} addTarget={addTarget} />

                    {/* Spatial Grid Guidance */}
                    {/* Back Grid */}
                    <gridHelper args={[30, 30, 0x444444, 0x222222]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -5]} />
                    {/* Floor Grid (Lower reference) */}
                    <gridHelper args={[30, 30, 0x444444, 0x222222]} position={[0, -10, 0]} />

                    {/* Interaction Zone Bounds (Visual Only) */}
                    <mesh position={[0, 0, 0]}>
                        <boxGeometry args={[20, 20, 10]} />
                        <meshBasicMaterial color="#00ff88" wireframe transparent opacity={0.1} />
                    </mesh>

                    {/* Invisible boundary box to keep cubes form flying away forever? */}
                    {/* Optional, skipping for pure void effect */}
                </Physics>
                <OrbitControls makeDefault />
            </Canvas>
        </div>
    );
};

export default Scene;
