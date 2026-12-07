
import { useState } from "react";
import CameraTest from "./tests/CameraTest";
import MapTest from "./tests/MapTest";

const BUTTON_SIZE = 60;
const BUTTON_GAP = 85;

const circleStyle = {
  width: BUTTON_SIZE,
  height: BUTTON_SIZE,
  borderRadius: "50%",
  border: "none",
  background: "#fff",
  color: "#222",
  boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  cursor: "pointer",
};

function MenuIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round">
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function LocateIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <line x1="12" y1="1" x2="12" y2="4" />
      <line x1="12" y1="20" x2="12" y2="23" />
      <line x1="1" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="23" y2="12" />
    </svg>
  );
}

export default function App() {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [locateSignal, setLocateSignal] = useState(0);
  const [photos, setPhotos] = useState([]);

  // Save a new photo
  const savePhoto = (photo) => {
    setPhotos((prev) => [photo, ...prev]);
    setCameraOpen(false);
  };

  // Delete one or multiple photos
  const deletePhotos = (ids) => {
    setPhotos((prev) =>
      prev.filter((photo) => !ids.includes(photo.id))
    );
  };

  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden" }}>

      <div style={{ position: "absolute", inset: 0 }}>
        <MapTest
          locateSignal={locateSignal}
          savedPhotos={photos}
        />
      </div>

      {cameraOpen && (
        <div style={{ position: "absolute", inset: 0, zIndex: 40 }}>
          <CameraTest
            onClose={() => setCameraOpen(false)}
            onSave={savePhoto}
            onDelete={deletePhotos}
            photos={photos}
          />
        </div>
      )}

      {!cameraOpen && (
        <div style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 30,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: BUTTON_GAP,
          paddingBottom: "calc(24px + env(safe-area-inset-bottom))",
        }}>
          <button
            style={circleStyle}
            aria-label="Menu"
            onClick={() => console.log("Menu coming soon")}
          >
            <MenuIcon />
          </button>

          <button
            style={circleStyle}
            aria-label="Camera"
            onClick={() => setCameraOpen(true)}
          >
            <CameraIcon />
          </button>

          <button
            style={circleStyle}
            aria-label="My location"
            onClick={() => setLocateSignal((n) => n + 1)}
          >
            <LocateIcon />
          </button>
        </div>
      )}
    </div>
  );
}
