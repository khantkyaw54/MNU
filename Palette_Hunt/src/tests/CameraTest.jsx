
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

function extractPhotoColors(sourceCanvas) {
    const sampleCanvas = document.createElement("canvas");
    // Keep the source aspect ratio: stretching portrait photos into a square
    // changes the apparent area of colors and can hide smaller accents.
    const scale = Math.min(1, 96 / Math.max(sourceCanvas.width, sourceCanvas.height));
    sampleCanvas.width = Math.max(1, Math.round(sourceCanvas.width * scale));
    sampleCanvas.height = Math.max(1, Math.round(sourceCanvas.height * scale));
    const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
    sampleContext.drawImage(sourceCanvas, 0, 0, sampleCanvas.width, sampleCanvas.height);

    const pixels = sampleContext.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height).data;
    const buckets = new Map();
    for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 128) continue;
        const red = pixels[i];
        const green = pixels[i + 1];
        const blue = pixels[i + 2];
        // Finer bins keep saturated greens and blues from merging into nearby
        // neutral gray buckets.
        const key = `${red >> 4},${green >> 4},${blue >> 4}`;
        const bucket = buckets.get(key) || { red: 0, green: 0, blue: 0, count: 0 };
        bucket.red += red;
        bucket.green += green;
        bucket.blue += blue;
        bucket.count += 1;
        buckets.set(key, bucket);
    }

    const saturation = ([red, green, blue]) => {
        const max = Math.max(red, green, blue);
        const min = Math.min(red, green, blue);
        return max === 0 ? 0 : (max - min) / max;
    };
    const hue = ([red, green, blue]) => {
        const r = red / 255;
        const g = green / 255;
        const b = blue / 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const delta = max - min;
        if (delta === 0) return null;
        let degrees;
        if (max === r) degrees = 60 * (((g - b) / delta) % 6);
        else if (max === g) degrees = 60 * ((b - r) / delta + 2);
        else degrees = 60 * ((r - g) / delta + 4);
        return (degrees + 360) % 360;
    };
    const candidates = [...buckets.values()].map(({ red, green, blue, count }) => {
        const rgb = [Math.round(red / count), Math.round(green / count), Math.round(blue / count)];
        const colorHue = hue(rgb);
        return { rgb, count, saturation: saturation(rgb), hue: colorHue };
    });
    const selected = [];
    const addBest = (pool, scoreColor) => {
        let best = null;
        let bestScore = -Infinity;
        for (const candidate of pool) {
            if (selected.some((other) => Math.hypot(
                candidate.rgb[0] - other[0], candidate.rgb[1] - other[1], candidate.rgb[2] - other[2]
            ) < 28)) continue;
            const score = scoreColor(candidate);
            if (score > bestScore) {
                best = candidate;
                bestScore = score;
            }
        }
        if (best) selected.push(best.rgb);
    };

    // Give blue/cyan and green/yellow colors a dedicated chance. Their label
    // pixels are smaller than the bottle reflections and clothing in this photo.
    const hueGroups = [
        (value) => value >= 175 && value < 285,
        (value) => value >= 70 && value < 175,
    ];
    for (const inGroup of hueGroups) {
        addBest(candidates.filter(({ hue: value, saturation: sat }) => value !== null && sat >= 0.12 && inGroup(value)),
            ({ count, saturation: sat }) => Math.sqrt(count) * (0.7 + sat));
    }

    // Fill remaining slots with common, distinct colors, while still favoring
    // colors with visible hue over gray reflections.
    while (selected.length < 5) {
        let bestIndex = 0;
        let bestScore = -Infinity;
        candidates.forEach((candidate, index) => {
            const { rgb, count, saturation: sat } = candidate;
            const minDistance = selected.length
                ? Math.min(...selected.map((other) => Math.hypot(
                    rgb[0] - other[0], rgb[1] - other[1], rgb[2] - other[2]
                )))
                : 255;
            if (minDistance < 28) return;
            const score = Math.sqrt(count) * (0.35 + minDistance / 255) * (1 + sat * 0.7);
            if (score > bestScore) {
                bestScore = score;
                bestIndex = index;
            }
        });
        if (!Number.isFinite(bestScore)) break;
        selected.push(candidates.splice(bestIndex, 1)[0].rgb);
    }

    return selected.map((rgb) => `#${rgb
        .map((channel) => channel.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase()}`);
}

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
        eyedropper: <>
            <path d="m14 4 6 6-5 5-6-6zM11 7 4 14m0 0-2 8 8-2m-8 2 5-5" />
            <path d="m16 2 6 6" />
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
    currentCoordinates = null,
}) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const photoPreviewRef = useRef(null);

    const [facingMode, setFacingMode] = useState("environment");
    const [error, setError] = useState("");

    const [capturedPhoto, setCapturedPhoto] = useState(null);
    const [selectionStep, setSelectionStep] = useState(0);
    const [selectedColor, setSelectedColor] = useState(COLORS[0]);
    const [colorOptions, setColorOptions] = useState([]);
    const [locationName, setLocationName] = useState("");
    const [coordinates, setCoordinates] = useState(null);
    const [isLocationLoading, setIsLocationLoading] = useState(false);
    const [isPickingColor, setIsPickingColor] = useState(false);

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

        const options = extractPhotoColors(canvas);
        const initialColor = options[0] || COLORS[0];
        const fallbackCoordinates = currentCoordinates
            ? {
                latitude: currentCoordinates.lat,
                longitude: currentCoordinates.lng,
            }
            : null;

        setCapturedPhoto(image);
        setSelectionStep(0);
        setColorOptions(options);
        setSelectedColor(initialColor);
        setIsPickingColor(false);

        setCoordinates(fallbackCoordinates);
        setLocationName(fallbackCoordinates
            ? LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)]
            : "位置情報を取得中");
        setIsLocationLoading(true);

        const position = await getLocation();
        const savedCoordinates = position || fallbackCoordinates;
        setCoordinates(savedCoordinates);
        setLocationName(savedCoordinates
            ? LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)]
            : "位置情報を取得できません");
        setIsLocationLoading(false);
    };

    const pickColorFromPhoto = (event) => {
        const image = photoPreviewRef.current;
        const canvas = canvasRef.current;
        if (!image || !canvas || !image.naturalWidth || !image.naturalHeight) return;

        const bounds = image.getBoundingClientRect();
        const scale = Math.min(
            bounds.width / image.naturalWidth,
            bounds.height / image.naturalHeight
        );
        const renderedWidth = image.naturalWidth * scale;
        const renderedHeight = image.naturalHeight * scale;
        const x = event.clientX - bounds.left - (bounds.width - renderedWidth) / 2;
        const y = event.clientY - bounds.top - (bounds.height - renderedHeight) / 2;
        if (x < 0 || y < 0 || x >= renderedWidth || y >= renderedHeight) return;

        const pixelX = Math.min(canvas.width - 1, Math.floor(x / renderedWidth * canvas.width));
        const pixelY = Math.min(canvas.height - 1, Math.floor(y / renderedHeight * canvas.height));
        const pixel = canvas.getContext("2d").getImageData(pixelX, pixelY, 1, 1).data;
        const hex = `#${[pixel[0], pixel[1], pixel[2]]
            .map((channel) => channel.toString(16).padStart(2, "0"))
            .join("")
            .toUpperCase()}`;

        setSelectedColor(hex);
    };

    // Save photo
    const savePhoto = () => {
        if (!capturedPhoto || !coordinates || isLocationLoading) return;

        onSave({
            id: crypto.randomUUID(),
            src: capturedPhoto,
            color: selectedColor,
            // Preserve the five colors extracted from this exact photo for the collection card.
            colors: colorOptions.length ? colorOptions : [selectedColor],
            hex: selectedColor.toUpperCase(),
            location: locationName,
            coordinates,
            createdAt: new Date().toISOString(),
        });

        setCapturedPhoto(null);
    };

    const retakePhoto = () => {
        setCapturedPhoto(null);
        setSelectionStep(0);
        setCoordinates(null);
        setLocationName("");
        setIsPickingColor(false);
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
                    <button onClick={exitCamera} aria-label="閉じる" style={roundBtn}>
                        <Icon type="close" />
                    </button>

                    {selectionStep === 0 ? (
                        <>
                            <div style={{ flex: 1, minHeight: 8 }} />
                            <img
                                ref={isPickingColor ? null : photoPreviewRef}
                                src={capturedPhoto}
                                alt="撮影した写真"
                                style={{
                                    alignSelf: "center",
                                    width: "100%",
                                    height: "min(42vh, 400px)",
                                    borderRadius: 18,
                                    objectFit: "contain",
                                }}
                            />
                            <div style={{
                                display: "flex", alignItems: "center", gap: 16,
                                margin: "22px 0 18px", padding: 16,
                                minHeight: 86, boxSizing: "border-box",
                                borderRadius: 22, background: "#fff",
                            }}>
                                <span style={{ width: 58, height: 58, borderRadius: 8, background: selectedColor, flexShrink: 0 }} />
                                <strong style={{ fontSize: 21 }}>{selectedColor.toUpperCase()}</strong>
                                <button type="button" onClick={() => setIsPickingColor(true)} aria-label="写真から色を選ぶ" style={{ ...roundBtn, marginLeft: "auto", background: "transparent" }}>
                                    <Icon type="eyedropper" size={26} />
                                </button>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
                                {colorOptions.map((color) => (
                                    <button key={color} onClick={() => setSelectedColor(color)} aria-label={`色 ${color} を選択`} aria-pressed={selectedColor === color} style={{
                                        width: 54, height: 54, flex: 1, maxWidth: 64, borderRadius: 7,
                                        border: selectedColor === color ? "2px solid #fff" : "1px solid rgba(0,0,0,.08)",
                                        outline: selectedColor === color ? "1px solid #777" : "none",
                                        background: color, color: "#fff", fontSize: 25,
                                    }}>{selectedColor === color ? "✓" : ""}</button>
                                ))}
                            </div>
                            <button type="button" onClick={() => setIsPickingColor(true)} style={{
                                display: "flex", alignItems: "center", gap: 10, alignSelf: "flex-start",
                                padding: "8px 0", marginBottom: 18, border: 0, background: "transparent",
                                color: "#111", fontSize: 15, fontWeight: 700,
                            }}>
                                <Icon type="eyedropper" size={24} /> カラーピッカーで写真から選択
                            </button>
                            <button type="button" onClick={() => setSelectionStep(1)} style={{
                                width: "100%", height: 68, marginTop: "auto", border: 0, borderRadius: 20,
                                background: "#000", color: "#fff", fontSize: 22, fontWeight: 700,
                            }}>次へ</button>
                        </>
                    ) : (
                        <>
                            <h3 style={{ textAlign: "center", fontSize: 17, margin: "30px 0 48px" }}>
                                地図に追加する色を選択してください
                            </h3>
                            <div style={{ display: "flex", justifyContent: "center" }}>
                                <div style={{ width: 170, height: 170, borderRadius: "50%", background: selectedColor }} />
                            </div>
                            <h3 style={{ textAlign: "center", fontSize: 17, margin: "18px 0 46px" }}>
                                {selectedColor.toUpperCase()}
                            </h3>
                            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 30 }}>
                                {colorOptions.map((color) => (
                                    <button key={color} onClick={() => setSelectedColor(color)} aria-label={`色 ${color} を選択`} aria-pressed={selectedColor === color} style={{
                                        width: 54, height: 54, flex: 1, maxWidth: 64, borderRadius: 7,
                                        border: selectedColor === color ? "2px solid #fff" : "1px solid rgba(0,0,0,.08)",
                                        outline: selectedColor === color ? "1px solid #777" : "none",
                                        background: color, color: "#fff", fontSize: 25,
                                    }}>{selectedColor === color ? "✓" : ""}</button>
                                ))}
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 17, fontWeight: 700, marginTop: "auto" }}>
                                <Icon type="location" size={28} /><span>位置情報</span>
                            </div>
                            <p style={{ fontSize: 18, fontWeight: 700, margin: "24px 0 38px 30px", lineHeight: 1.5 }}>{locationName}</p>
                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                <button onClick={savePhoto} disabled={!coordinates || isLocationLoading} style={{
                                    width: "100%", height: 68, borderRadius: 20, border: 0,
                                    background: "#000", color: "#fff", fontSize: 22, fontWeight: 700,
                                    opacity: !coordinates || isLocationLoading ? 0.55 : 1,
                                }}>{isLocationLoading ? "位置情報を取得中…" : coordinates ? "保存する" : "位置情報を許可してください"}</button>
                                <button onClick={retakePhoto} style={{
                                    width: "100%", height: 58, borderRadius: 20, border: "1px solid #000",
                                    background: "transparent", color: "#000", fontSize: 21, fontWeight: 700,
                                }}>やり直す</button>
                            </div>
                        </>
                    )}

                    {isPickingColor && (
                        <div style={{
                            position: "absolute",
                            inset: 0,
                            zIndex: 10,
                            display: "flex",
                            flexDirection: "column",
                            gap: 14,
                            padding: "calc(16px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom))",
                            boxSizing: "border-box",
                            background: "#171715",
                            color: "#fff",
                        }}>
                            <div style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                minHeight: 44,
                            }}>
                                <span style={{ fontSize: 15, fontWeight: 700 }}>
                                    写真をタップして色を選択
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setIsPickingColor(false)}
                                    style={{
                                        border: 0,
                                        borderRadius: 22,
                                        padding: "10px 18px",
                                        background: "#fff",
                                        color: "#171715",
                                        fontSize: 14,
                                        fontWeight: 700,
                                    }}
                                >
                                    完了
                                </button>
                            </div>

                            <div style={{
                                flex: 1,
                                minHeight: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                overflow: "hidden",
                                borderRadius: 16,
                                background: "#252522",
                            }}>
                                <img
                                    ref={photoPreviewRef}
                                    src={capturedPhoto}
                                    alt="タップして色を選ぶ写真"
                                    onClick={pickColorFromPhoto}
                                    style={{
                                        display: "block",
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "contain",
                                        cursor: "crosshair",
                                        touchAction: "manipulation",
                                    }}
                                />
                            </div>

                            <div style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                                minHeight: 54,
                            }}>
                                <span style={{
                                    width: 42,
                                    height: 42,
                                    flex: "0 0 auto",
                                    borderRadius: "50%",
                                    background: selectedColor,
                                    border: "2px solid rgba(255,255,255,.85)",
                                }} />
                                <div>
                                    <div style={{ fontSize: 11, opacity: 0.72 }}>選択中の色</div>
                                    <strong>{selectedColor.toUpperCase()}</strong>
                                </div>
                                <span style={{ marginLeft: "auto", fontSize: 12, opacity: 0.72 }}>
                                    写真をタップして変更
                                </span>
                            </div>
                        </div>
                    )}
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
