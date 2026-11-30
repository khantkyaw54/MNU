import { useEffect, useRef, useState } from "react";

const roundBtn = {
    width: 48,
    height: 48,
    borderRadius: "50%",
    border: "none",
    background: "rgba(0,0,0,0.45)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    cursor: "pointer",
};

const topPad = "calc(16px + env(safe-area-inset-top))";

function BackIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="20" y1="12" x2="4" y2="12" />
            <polyline points="10 6 4 12 10 18" />
        </svg>
    );
}

function CloseIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
        </svg>
    );
}

function FlipIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 11a8 8 0 0 0-14.9-3" />
            <polyline points="4 4 4 9 9 9" />
            <path d="M4 13a8 8 0 0 0 14.9 3" />
            <polyline points="20 20 20 15 15 15" />
        </svg>
    );
}

function TrashIcon({ size = 24 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
    );
}

function GalleryIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
        </svg>
    );
}

export default function CameraTest({ onClose, photos, setPhotos }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [facingMode, setFacingMode] = useState("environment");
    const [error, setError] = useState("");
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [viewingIndex, setViewingIndex] = useState(null);
    const [selectMode, setSelectMode] = useState(false);
    const [selected, setSelected] = useState([]);

    // Starts the camera (and restarts it when flipping)
    useEffect(() => {
        let cancelled = false;
        let stream = null;

        const start = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: facingMode } },
                    audio: false,
                });

                if (cancelled) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }

                videoRef.current.srcObject = stream;
                setError("");
            } catch (err) {
                if (!cancelled) setError("Camera access failed: " + err.message);
            }
        };

        start();

        return () => {
            cancelled = true;
            stream?.getTracks().forEach((t) => t.stop());
            if (videoRef.current) videoRef.current.srcObject = null;
        };
    }, [facingMode]);

    const flipCamera = () => {
        setFacingMode((m) => (m === "environment" ? "user" : "environment"));
    };

    const takePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !video.videoWidth) return;

        const vw = video.videoWidth;
        const vh = video.videoHeight;
        const cw = video.clientWidth;
        const ch = video.clientHeight;

        // Area of the video that is visible on screen (object-fit: cover)
        const scale = Math.max(cw / vw, ch / vh);
        const sw = cw / scale;
        const sh = ch / scale;
        const sx = (vw - sw) / 2;
        const sy = (vh - sh) / 2;

        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext("2d");

        // front camera is mirrored on screen, so the photo is mirrored too
        if (facingMode === "user") {
            ctx.translate(sw, 0);
            ctx.scale(-1, 1);
        }

        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
        setPhotos((prev) => [canvas.toDataURL("image/jpeg", 0.9), ...prev]);
    };

    // Deletes the single photo opened in full screen
    const deletePhoto = () => {
        if (viewingIndex === null) return;
        if (!window.confirm("Delete this photo?")) return;
        setPhotos((prev) => prev.filter((_, i) => i !== viewingIndex));
        setViewingIndex(null);
    };

    // Selection mode (delete several photos at once)
    const exitSelectMode = () => {
        setSelectMode(false);
        setSelected([]);
    };

    const closeGallery = () => {
        setGalleryOpen(false);
        exitSelectMode();
    };

    const toggleSelected = (i) => {
        setSelected((prev) =>
            prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
        );
    };

    const allSelected = photos.length > 0 && selected.length === photos.length;

    const toggleSelectAll = () => {
        setSelected(allSelected ? [] : photos.map((_, i) => i));
    };

    const deleteSelected = () => {
        if (selected.length === 0) return;
        const text = `Delete ${selected.length} photo${selected.length > 1 ? "s" : ""}?`;
        if (!window.confirm(text)) return;
        setPhotos((prev) => prev.filter((_, i) => !selected.includes(i)));
        exitSelectMode();
    };

    return (
        <div style={{ position: "absolute", inset: 0, background: "#000", overflow: "hidden" }}>
            {/* Camera fills the whole screen */}
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: facingMode === "user" ? "scaleX(-1)" : "none",
                }}
            />

            {/* Back button (top left) */}
            <button
                onClick={onClose}
                aria-label="Back"
                style={{ ...roundBtn, position: "absolute", top: topPad, left: 16 }}
            >
                <BackIcon />
            </button>

            {error && (
                <p
                    style={{
                        position: "absolute",
                        top: "50%",
                        left: 0,
                        right: 0,
                        textAlign: "center",
                        color: "#fff",
                        padding: "0 24px",
                    }}
                >
                    {error}
                </p>
            )}

            {/* Bottom buttons: gallery | shutter | flip */}
            <div
                style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    paddingTop: 24,
                    paddingBottom: "calc(24px + env(safe-area-inset-bottom))",
                    background: "linear-gradient(to top, rgba(0,0,0,0.6), rgba(0,0,0,0))",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 48,
                }}
            >
                {/* Gallery button (shows the latest photo) */}
                <button
                    onClick={() => setGalleryOpen(true)}
                    aria-label="Gallery"
                    style={{
                        position: "relative",
                        width: 48,
                        height: 48,
                        borderRadius: 10,
                        border: "2px solid #fff",
                        padding: 0,
                        color: "#fff",
                        backgroundColor: "rgba(0,0,0,0.45)",
                        backgroundImage: photos.length ? `url(${photos[0]})` : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                    }}
                >
                    {photos.length === 0 && <GalleryIcon />}
                    {photos.length > 0 && (
                        <span
                            style={{
                                position: "absolute",
                                top: -8,
                                right: -8,
                                minWidth: 20,
                                height: 20,
                                padding: "0 5px",
                                boxSizing: "border-box",
                                borderRadius: 10,
                                background: "#fff",
                                color: "#000",
                                fontSize: 12,
                                fontWeight: 600,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            {photos.length}
                        </span>
                    )}
                </button>

                {/* Shutter */}
                <button
                    onClick={takePhoto}
                    aria-label="Take photo"
                    style={{
                        width: 76,
                        height: 76,
                        borderRadius: "50%",
                        border: "4px solid #fff",
                        background: "transparent",
                        padding: 4,
                        cursor: "pointer",
                    }}
                >
                    <div
                        style={{
                            width: "100%",
                            height: "100%",
                            borderRadius: "50%",
                            background: "#fff",
                        }}
                    />
                </button>

                {/* Flip camera */}
                <button onClick={flipCamera} aria-label="Flip camera" style={roundBtn}>
                    <FlipIcon />
                </button>
            </div>

            {/* Gallery screen */}
            {galleryOpen && (
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        background: "#111",
                        zIndex: 5,
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    {/* Gallery header */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: `${topPad} 16px 12px`,
                            color: "#fff",
                        }}
                    >
                        {selectMode ? (
                            <>
                                <button
                                    onClick={exitSelectMode}
                                    aria-label="Cancel selection"
                                    style={roundBtn}
                                >
                                    <CloseIcon />
                                </button>

                                <button
                                    onClick={toggleSelectAll}
                                    style={{
                                        height: 40,
                                        padding: "0 16px",
                                        borderRadius: 20,
                                        border: "none",
                                        background: "rgba(255,255,255,0.15)",
                                        color: "#fff",
                                        fontSize: 15,
                                        cursor: "pointer",
                                    }}
                                >
                                    {allSelected ? "Deselect all" : "Select all"}
                                </button>

                                <div style={{ flex: 1 }} />

                                <button
                                    onClick={deleteSelected}
                                    disabled={selected.length === 0}
                                    aria-label="Delete selected photos"
                                    style={{
                                        height: 40,
                                        padding: "0 16px",
                                        borderRadius: 20,
                                        border: "none",
                                        background: "rgba(200,30,30,0.9)",
                                        color: "#fff",
                                        fontSize: 15,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 6,
                                        opacity: selected.length === 0 ? 0.4 : 1,
                                        cursor: selected.length === 0 ? "default" : "pointer",
                                    }}
                                >
                                    <TrashIcon size={18} />
                                    Delete ({selected.length})
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={closeGallery}
                                    aria-label="Back to camera"
                                    style={roundBtn}
                                >
                                    <BackIcon />
                                </button>

                                <h2 style={{ margin: 0, fontSize: 18, flex: 1 }}>
                                    Gallery ({photos.length})
                                </h2>

                                {photos.length > 0 && (
                                    <button
                                        onClick={() => setSelectMode(true)}
                                        style={{
                                            height: 40,
                                            padding: "0 16px",
                                            borderRadius: 20,
                                            border: "none",
                                            background: "rgba(255,255,255,0.15)",
                                            color: "#fff",
                                            fontSize: 15,
                                            cursor: "pointer",
                                        }}
                                    >
                                        Select
                                    </button>
                                )}
                            </>
                        )}
                    </div>

                    {/* Photo grid */}
                    {photos.length === 0 ? (
                        <p style={{ color: "#aaa", textAlign: "center", marginTop: 40 }}>
                            No photos yet
                        </p>
                    ) : (
                        <div
                            style={{
                                flex: 1,
                                overflowY: "auto",
                                display: "grid",
                                gridTemplateColumns: "repeat(3, 1fr)",
                                gap: 4,
                                padding: "0 4px 24px",
                                alignContent: "start",
                            }}
                        >
                            {photos.map((src, i) => {
                                const isSelected = selected.includes(i);
                                return (
                                    <div
                                        key={i}
                                        onClick={() =>
                                            selectMode ? toggleSelected(i) : setViewingIndex(i)
                                        }
                                        style={{ position: "relative", cursor: "pointer" }}
                                    >
                                        <img
                                            src={src}
                                            alt={`Photo ${photos.length - i}`}
                                            style={{
                                                width: "100%",
                                                aspectRatio: "1 / 1",
                                                objectFit: "cover",
                                                display: "block",
                                                opacity: isSelected ? 0.6 : 1,
                                            }}
                                        />

                                        {selectMode && (
                                            <div
                                                style={{
                                                    position: "absolute",
                                                    top: 6,
                                                    right: 6,
                                                    width: 24,
                                                    height: 24,
                                                    borderRadius: "50%",
                                                    border: "2px solid #fff",
                                                    background: isSelected ? "#2f80ed" : "rgba(0,0,0,0.3)",
                                                    color: "#fff",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    fontSize: 14,
                                                    fontWeight: 700,
                                                    boxSizing: "border-box",
                                                }}
                                            >
                                                {isSelected ? "✓" : ""}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Full photo + delete button */}
            {viewingIndex !== null && photos[viewingIndex] && (
                <div style={{ position: "absolute", inset: 0, background: "#000", zIndex: 6 }}>
                    <img
                        src={photos[viewingIndex]}
                        alt="Captured"
                        style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />

                    <button
                        onClick={() => setViewingIndex(null)}
                        aria-label="Back to gallery"
                        style={{ ...roundBtn, position: "absolute", top: topPad, left: 16 }}
                    >
                        <BackIcon />
                    </button>

                    <button
                        onClick={deletePhoto}
                        aria-label="Delete photo"
                        style={{
                            ...roundBtn,
                            position: "absolute",
                            top: topPad,
                            right: 16,
                            background: "rgba(200,30,30,0.85)",
                        }}
                    >
                        <TrashIcon />
                    </button>
                </div>
            )}

            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
}