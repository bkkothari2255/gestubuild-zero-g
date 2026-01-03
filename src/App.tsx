import WebcamInput from './components/WebcamInput';
import Scene from './components/Scene';
import GestureTest2D from './components/GestureTest2D';
import './index.css';

function App() {
  // Toggle this to switch between modes
  const isDebugMode = true;

  return (
    <div className="app-container">
      <WebcamInput />

      {isDebugMode ? (
        <GestureTest2D />
      ) : (
        <>
          <Scene />
          <div className="hud">
            <div className="hud-content">
              <h1>GestuBuild</h1>
              <div className="badge">Zero-G Core</div>
              <p>Pinch to Grab. Release to Throw.</p>
              <div className="status">
                <span className="dot"></span> Camera Active
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default App;
