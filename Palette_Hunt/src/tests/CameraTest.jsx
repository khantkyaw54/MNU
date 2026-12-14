
import { useEffect, useRef, useState } from "react";

const topPad = "calc(16px + env(safe-area-inset-top))";

const COLORS = [
    "#293011",
    "#B87936",
    "#384F52",
    "#EFDED2",
    "#393B32",
    "#89966A",
    "#C5A27A",
    "#738B91",
    "#D1B9A7",
    "#68704D",
];

const LOCATIONS = [
    "愛知県名古屋市中区",
    "愛知県名古屋市中区栄",
    "愛知県名古屋市中区大須",
    "愛知県名古屋市中区金山",
    "愛知県名古屋市千種区",
];

const roundBtn = {
    width: 46,
    height: 46,
    borderRadius: "50%",
    border: "none",
    background: "rgba(255,255,255,0.65)",
    color: "#000",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    cursor: "pointer",
    flexShrink: 0,
};

function Icon({ type, size = 24 }) {
    const paths = {
        back: <><path d="M19 12H5M12 19l-7-7 7-7" /></>,
        close: <><path d="M6 6l12 12M18 6L6 18" /></>,
        flip: <>
            <path d="M20 11a8 8 0 0 0-14.9-3" />
            <polyline points="4 4 4 9 9 9" />
            <path d="M4 13a8 8 0 0 0 14.9 3" />
            <polyline points="20 20 20 15 15 15" />
        </>,
        gallery: <>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
        </>,
        location: <>
            <path d="M12 2a9 9 0 0 0-9 9c0 6.2 9 13 9 13s9-6.8 9-13a9 9 0 0 0-9-9zm0 12.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4z" fill="currentColor" stroke="none" />
        </>,
        trash: <>
            <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6" />
        </>,
    };

    return (
        <svg width={size} height={size} viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round">
            {paths[type]}
        </svg>
    );
}

function getLocation() {
    return new Promise((resolve) => {
        if (!navigator.geolocation) {
            resolve(null);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => resolve({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            }),
            () => resolve(null),
            { enableHighAccuracy: true, timeout: 8000 }
        );
    });
}

const headerButton = {
    height: 40,
    padding: "0 14px",
    borderRadius: 20,
    border: "none",
    background: "rgba(255,255,255,.15)",
    color: "#fff",
    fontSize: 14,
    cursor: "pointer",
    whiteSpace: "nowrap",
};

export default function CameraTest({
    onClose,
    onSave,
    onDelete,
    photos = [],
}) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    const [facingMode, setFacingMode] = useState("environment");
    const [error, setError] = useState("");

    const [capturedPhoto, setCapturedPhoto] = useState(null);
    const [selectedColor, setSelectedColor] = useState(COLORS[0]);
    const [colorOptions, setColorOptions] = useState([]);
    const [locationName, setLocationName] = useState("");
    const [coordinates, setCoordinates] = useState(null);

    const [galleryOpen, setGalleryOpen] = useState(false);
    const [viewingPhotoId, setViewingPhotoId] = useState(null);
    const [selectMode, setSelectMode] = useState(false);
    const [selected, setSelected] = useState([]);

    // Start camera
    useEffect(() => {
        let cancelled = false;
        let stream = null;

        async function startCamera() {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: facingMode } },
                    audio: false,
                });

                if (cancelled) {
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }

                videoRef.current.srcObject = stream;
                setError("");
            } catch (err) {
                if (!cancelled) {
                    setError("Camera access failed: " + err.message);
                }
            }
        }

        if (!capturedPhoto && !galleryOpen && !viewingPhotoId) {
            startCamera();
        }

        return () => {
            cancelled = true;
            stream?.getTracks().forEach((track) => track.stop());

            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
        };
    }, [facingMode, capturedPhoto, galleryOpen, viewingPhotoId]);

    const flipCamera = () => {
        setFacingMode((mode) =>
            mode === "environment" ? "user" : "environment"
        );
    };

    // Take photo
    const takePhoto = async () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (!video || !video.videoWidth) return;

        const vw = video.videoWidth;
        const vh = video.videoHeight;
        const cw = video.clientWidth;
        const ch = video.clientHeight;

        const scale = Math.max(cw / vw, ch / vh);
        const sw = cw / scale;
        const sh = ch / scale;
        const sx = (vw - sw) / 2;
        const sy = (vh - sh) / 2;

        canvas.width = Math.round(sw);
        canvas.height = Math.round(sh);

        const ctx = canvas.getContext("2d");

        if (facingMode === "user") {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
        }

        ctx.drawImage(
            video,
            sx, sy, sw, sh,
            0, 0, canvas.width, canvas.height
        );

        const image = canvas.toDataURL("image/jpeg", 0.9);

        const shuffled = [...COLORS].sort(() => Math.random() - 0.5);
        const options = shuffled.slice(0, 5);

        setCapturedPhoto(image);
        setColorOptions(options);
        setSelectedColor(options[0]);

        setLocationName(
            LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)]
        );

        const position = await getLocation();
        setCoordinates(position);
    };

    // Save photo
    const savePhoto = () => {
        if (!capturedPhoto) return;

        onSave({
            id: crypto.randomUUID(),
            src: capturedPhoto,
            color: selectedColor,
            hex: selectedColor.toUpperCase(),
            location: locationName,
            coordinates,
            createdAt: new Date().toISOString(),
        });

        setCapturedPhoto(null);
    };

    const retakePhoto = () => {
        setCapturedPhoto(null);
        setCoordinates(null);
        setLocationName("");
    };

    const exitCamera = () => {
        if (capturedPhoto) {
            setCapturedPhoto(null);
        } else {
            onClose();
        }
    };

    // Gallery selection
    const exitSelectMode = () => {
        setSelectMode(false);
        setSelected([]);
    };

    const closeGallery = () => {
        setGalleryOpen(false);
        exitSelectMode();
    };

    const toggleSelected = (id) => {
        setSelected((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    const allSelected =
        photos.length > 0 && selected.length === photos.length;

    const toggleSelectAll = () => {
        setSelected(
            allSelected ? [] : photos.map((photo) => photo.id)
        );
    };

    // Delete multiple photos
    const deleteSelected = () => {
        if (selected.length === 0) return;

        if (!window.confirm(`Delete ${selected.length} selected photos?`)) {
            return;
        }

        onDelete(selected);
        setSelected([]);
        setSelectMode(false);
    };

    // Delete one photo
    const deleteSinglePhoto = () => {
        if (!viewingPhotoId) return;

        if (!window.confirm("Delete this photo?")) return;

        onDelete([viewingPhotoId]);
        setViewingPhotoId(null);
    };

    const currentPhoto = photos.find(
        (photo) => photo.id === viewingPhotoId
    );

    return (
        <div style={{
            position: "absolute",
            inset: 0,
            background: "#000",
            overflow: "hidden",
            fontFamily: "Arial, sans-serif",
        }}>

            {/* Camera */}
            {!capturedPhoto && !galleryOpen && !viewingPhotoId && (
                <>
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

                    <button
                        onClick={exitCamera}
                        aria-label="Back"
                        style={{
                            ...roundBtn,
                            position: "absolute",
                            top: topPad,
                            left: 16,
                        }}
                    >
                        <Icon type="back" />
                    </button>

                    {error && (
                        <p style={{
                            position: "absolute",
                            top: "40%",
                            color: "#fff",
                            textAlign: "center",
                            width: "100%",
                            padding: 20,
                        }}>
                            {error}
                        </p>
                    )}

                    <div style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: "24px 0 calc(24px + env(safe-area-inset-bottom))",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 48,
                        background: "linear-gradient(transparent, rgba(0,0,0,.6))",
                    }}>
                        <button
                            onClick={() => setGalleryOpen(true)}
                            aria-label="Gallery"
                            style={{
                                ...roundBtn,
                                background: "rgba(0,0,0,.4)",
                                color: "#fff",
                                border: "2px solid #fff",
                            }}
                        >
                            <Icon type="gallery" />
                        </button>

                        <button
                            onClick={takePhoto}
                            aria-label="Take photo"
                            style={{
                                width: 76,
                                height: 76,
                                borderRadius: "50%",
                                border: "4px solid white",
                                background: "transparent",
                                padding: 5,
                            }}
                        >
                            <div style={{
                                width: "100%",
                                height: "100%",
                                borderRadius: "50%",
                                background: "#fff",
                            }} />
                        </button>

                        <button
                            onClick={flipCamera}
                            aria-label="Flip camera"
                            style={{
                                ...roundBtn,
                                background: "rgba(0,0,0,.4)",
                                color: "#fff",
                            }}
                        >
                            <Icon type="flip" />
                        </button>
                    </div>
                </>
            )}

            {/* Color selection */}
            {capturedPhoto && (
                <div style={{
                    position: "absolute",
                    inset: 0,
                    background: "#F5EDE5",
                    color: "#000",
                    display: "flex",
                    flexDirection: "column",
                    overflowY: "auto",
                    padding: `${topPad} 22px calc(24px + env(safe-area-inset-bottom))`,
                    boxSizing: "border-box",
                }}>
                    <button onClick={exitCamera} style={roundBtn}>
                        <Icon type="close" />
                    </button>

                    <h3 style={{
                        textAlign: "center",
                        fontSize: 15,
                        marginTop: 24,
                        marginBottom: 48,
                    }}>
                        地図に追加する色を選択してください
                    </h3>

                    <div style={{
                        display: "flex",
                        justifyContent: "center",
                    }}>
                        <div style={{
                            width: 152,
                            height: 152,
                            borderRadius: "50%",
                            background: selectedColor,
                        }} />
                    </div>

                    <h3 style={{
                        textAlign: "center",
                        fontSize: 16,
                        marginTop: 22,
                        marginBottom: 50,
                    }}>
                        {selectedColor.toUpperCase()}
                    </h3>

                    <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 10,
                        marginBottom: 76,
                    }}>
                        {colorOptions.map((color) => (
                            <button
                                key={color}
                                onClick={() => setSelectedColor(color)}
                                style={{
                                    width: 45,
                                    height: 45,
                                    flex: 1,
                                    maxWidth: 50,
                                    borderRadius: 6,
                                    border: "none",
                                    background: color,
                                    color: "#fff",
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    outline: selectedColor === color
                                        ? "2px solid #fff"
                                        : "none",
                                    boxShadow: selectedColor === color
                                        ? "0 0 0 2px #293011"
                                        : "none",
                                }}
                            >
                                {selectedColor === color ? "✓" : ""}
                            </button>
                        ))}
                    </div>

                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        fontSize: 15,
                        fontWeight: 700,
                    }}>
                        <Icon type="location" size={25} />
                        <span>位置情報</span>
                    </div>

                    <p style={{
                        fontSize: 17,
                        fontWeight: 700,
                        margin: "20px 0 48px 30px",
                        lineHeight: 1.5,
                    }}>
                        {locationName}
                    </p>

                    <div style={{
                        marginTop: "auto",
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                    }}>
                        <button
                            onClick={savePhoto}
                            style={{
                                width: "100%",
                                height: 71,
                                borderRadius: 20,
                                border: "none",
                                background: "#000",
                                color: "#fff",
                                fontSize: 23,
                                fontWeight: 700,
                            }}
                        >
                            保存する
                        </button>

                        <button
                            onClick={retakePhoto}
                            style={{
                                width: "100%",
                                height: 60,
                                border: "none",
                                background: "transparent",
                                color: "#000",
                                fontSize: 22,
                                fontWeight: 700,
                            }}
                        >
                            やり直す
                        </button>
                    </div>
                </div>
            )}

            {/* Gallery */}
            {galleryOpen && (
                <div style={{
                    position: "absolute",
                    inset: 0,
                    background: "#111",
                    zIndex: 5,
                    color: "#fff",
                    display: "flex",
                    flexDirection: "column",
                }}>
                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: `${topPad} 16px 12px`,
                    }}>
                        {selectMode ? (
                            <>
                                <button onClick={exitSelectMode} style={roundBtn}>
                                    <Icon type="close" />
                                </button>

                                <button
                                    onClick={toggleSelectAll}
                                    style={headerButton}
                                >
                                    {allSelected ? "Deselect all" : "Select all"}
                                </button>

                                <div style={{ flex: 1 }} />

                                <button
                                    onClick={deleteSelected}
                                    disabled={selected.length === 0}
                                    style={{
                                        ...headerButton,
                                        background: "#c62828",
                                        opacity: selected.length ? 1 : 0.4,
                                    }}
                                >
                                    <Icon type="trash" size={16} /> Delete ({selected.length})
                                </button>
                            </>
                        ) : (
                            <>
                                <button onClick={closeGallery} style={roundBtn}>
                                    <Icon type="back" />
                                </button>

                                <h2 style={{ flex: 1, fontSize: 18 }}>
                                    Gallery ({photos.length})
                                </h2>

                                {photos.length > 0 && (
                                    <button
                                        onClick={() => setSelectMode(true)}
                                        style={headerButton}
                                    >
                                        Select
                                    </button>
                                )}
                            </>
                        )}
                    </div>

                    {photos.length === 0 ? (
                        <p style={{
                            textAlign: "center",
                            color: "#aaa",
                            marginTop: 40,
                        }}>
                            No photos yet
                        </p>
                    ) : (
                        <div style={{
                            flex: 1,
                            overflowY: "auto",
                            display: "grid",
                            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                            alignContent: "start",
                            gap: 4,
                            padding: "0 4px 24px",
                        }}>
                            {photos.map((photo) => {
                                const isSelected = selected.includes(photo.id);

                                return (
                                    <div
                                        key={photo.id}
                                        onClick={() =>
                                            selectMode
                                                ? toggleSelected(photo.id)
                                                : setViewingPhotoId(photo.id)
                                        }
                                        style={{
                                            position: "relative",
                                            cursor: "pointer",
                                            overflow: "hidden",
                                            background: "#222",
                                        }}
                                    >
                                        <img
                                            src={photo.src}
                                            alt="Captured photo"
                                            style={{
                                                display: "block",
                                                width: "100%",
                                                height: "auto",
                                                objectFit: "contain",
                                            }}
                                        />

                                        {selectMode && (
                                            <div style={{
                                                position: "absolute",
                                                top: 6,
                                                right: 6,
                                                width: 24,
                                                height: 24,
                                                borderRadius: "50%",
                                                border: "2px solid white",
                                                background: isSelected
                                                    ? "#2f80ed"
                                                    : "rgba(0,0,0,.4)",
                                                display: "flex",
                                                justifyContent: "center",
                                                alignItems: "center",
                                            }}>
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

            {/* Full photo view */}
            {viewingPhotoId && currentPhoto && (
                <div style={{
                    position: "absolute",
                    inset: 0,
                    background: "#000",
                    zIndex: 6,
                }}>
                    <img
                        src={currentPhoto.src}
                        alt="Captured"
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                        }}
                    />

                    <button
                        onClick={() => setViewingPhotoId(null)}
                        style={{
                            ...roundBtn,
                            position: "absolute",
                            top: topPad,
                            left: 16,
                        }}
                    >
                        <Icon type="back" />
                    </button>

                    <button
                        onClick={deleteSinglePhoto}
                        aria-label="Delete photo"
                        style={{
                            ...roundBtn,
                            position: "absolute",
                            top: topPad,
                            right: 16,
                            background: "#c62828",
                            color: "#fff",
                        }}
                    >
                        <Icon type="trash" />
                    </button>
                </div>
            )}

            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
}
