import { useHandStore } from '../store/HandState';

const GestureTest2D = () => {
    const { position, isPinching, isGrabbing, pinchDistance } = useHandStore();
    const [x, y, z] = position;

    // Map 3D coords (-10 to 10) back to 2D viewport percentages
    const left = ((x + 10) / 20) * 100;
    const top = ((10 - y) / 20) * 100;

    let cursorColor = '#00ff88'; // Default Green
    if (isPinching) cursorColor = '#ff0055'; // Pinch Red
    if (isGrabbing) cursorColor = '#0088ff'; // Grab Blue

    return (
        <div style={{
            width: '100vw',
            height: '100vh',
            background: '#1a1a1a',
            position: 'relative',
            overflow: 'hidden',
            fontFamily: 'monospace'
        }}>
            {/* Hand Cursor */}
            <div style={{
                position: 'absolute',
                left: `${left}%`,
                top: `${top}%`,
                width: isGrabbing ? '60px' : '40px', // Larger if grabbing
                height: isGrabbing ? '60px' : '40px',
                borderRadius: isGrabbing ? '10px' : '50%', // Square if grabbing
                background: cursorColor,
                transform: 'translate(-50%, -50%)',
                boxShadow: `0 0 20px ${cursorColor}`,
                transition: 'all 0.1s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                color: 'black',
                fontWeight: 'bold'
            }}>
                {isGrabbing ? 'GRAB' : Math.round(z)}
            </div>

            {/* Data Panel */}
            <div style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                background: 'rgba(0,0,0,0.8)',
                padding: '20px',
                borderRadius: '8px',
                color: 'white',
                border: '1px solid #444'
            }}>
                <h2 style={{ marginTop: 0, color: '#00ff88' }}>Gesture Lab</h2>

                <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '5px' }}>
                        <span>PINCH (Any Finger):</span>
                        <span style={{
                            color: isPinching ? '#ff0055' : '#444',
                            fontWeight: 'bold'
                        }}>{isPinching ? 'ACTIVE' : 'OFF'}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <span>GRAB (Fist):</span>
                        <span style={{
                            color: isGrabbing ? '#0088ff' : '#444',
                            fontWeight: 'bold'
                        }}>{isGrabbing ? 'ACTIVE' : 'OFF'}</span>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '50px 1fr', gap: '5px', fontSize: '12px' }}>
                    <div>Pinch:</div>
                    <div style={{ color: isPinching ? '#ff0055' : 'white' }}>
                        {pinchDistance ? pinchDistance.toFixed(4) : '0.000'}
                        <span style={{ color: '#666' }}> (&lt; 0.04)</span>
                    </div>

                    <div>Pos:</div>
                    <div style={{ color: '#aaa' }}>
                        {x.toFixed(1)}, {y.toFixed(1)}, {z.toFixed(1)}
                    </div>
                </div>

                <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
                    <p>1. <b>Index+Thumb</b> (or any finger) to PINCH (Red).</p>
                    <p>2. <b>Make a FIST</b> to GRAB (Blue Square).</p>
                </div>
            </div>

            {/* Center Crosshair */}
            <div style={{ position: 'absolute', top: '50%', left: '0', width: '100%', height: '1px', background: '#333' }} />
            <div style={{ position: 'absolute', top: '0', left: '50%', width: '1px', height: '100%', background: '#333' }} />
        </div>
    );
};

export default GestureTest2D;
