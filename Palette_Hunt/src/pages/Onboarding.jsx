import { useRef, useState } from "react";
import { COLORS, EASE, HeartIcon } from "./shared";

const FONT = "'Jost', 'Futura', 'Century Gothic', sans-serif";
const SAMPLE_COLORS = ["#7FA9C9", "#263F4C", "#DBD097", "#D39B38", "#5C3F23"];

/* ---------- Etapa 1: foto ---------- */
function PhotoVisual() {
    const [failed, setFailed] = useState(false);
    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                background: "linear-gradient(180deg, #8FA3B3 0%, #5E7A6A 55%, #2F3B38 100%)",
            }}
        >
            {!failed && (
                <img
                    src="/onboarding-photo.jpg"
                    alt=""
                    onError={() => setFailed(true)}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
            )}
        </div>
    );
}

/* ---------- Etapa 2: mapa desenhado ---------- */
function MapVisual() {
    const pins = [
        { x: 45, y: 105, c: "#E0956F" },
        { x: 170, y: 125, c: "#8C9E86" },
        { x: 245, y: 75, c: "#B39DBD" },
        { x: 260, y: 195, c: "#98A3CE" },
        { x: 60, y: 235, c: "#DDB85A" },
        { x: 125, y: 285, c: "#D88A99" },
        { x: 225, y: 265, c: "#B8D0C4" },
    ];

    return (
        <svg
            viewBox="0 0 300 400"
            preserveAspectRatio="xMidYMid slice"
            style={{ width: "100%", height: "100%", display: "block" }}
        >
            <rect width="300" height="400" fill="#EFE9E2" />

            {/* quarteirões */}
            <g fill="#E6DFD7">
                <rect x="18" y="20" width="40" height="26" rx="3" />
                <rect x="100" y="68" width="48" height="30" rx="3" />
                <rect x="190" y="20" width="40" height="28" rx="3" />
                <rect x="20" y="170" width="36" height="34" rx="3" />
                <rect x="195" y="140" width="44" height="30" rx="3" />
                <rect x="95" y="320" width="50" height="30" rx="3" />
                <rect x="200" y="320" width="46" height="34" rx="3" />
                <rect x="20" y="300" width="38" height="28" rx="3" />
                <rect x="105" y="150" width="34" height="24" rx="3" />
                <rect x="270" y="250" width="26" height="40" rx="3" />
            </g>

            {/* ruas */}
            <g stroke="#FBF9F6" strokeLinecap="round" fill="none">
                <path d="M-10 60 L310 42" strokeWidth="6" />
                <path d="M-10 150 L310 168" strokeWidth="5" />
                <path d="M-10 285 L310 305" strokeWidth="7" />
                <path d="M-10 365 L310 348" strokeWidth="5" />
                <path d="M-10 105 L310 118" strokeWidth="2.5" />
                <path d="M-10 215 L310 228" strokeWidth="2.5" />
                <path d="M70 -10 L90 410" strokeWidth="6" />
                <path d="M170 -10 L150 410" strokeWidth="7" />
                <path d="M250 -10 L266 410" strokeWidth="5" />
                <path d="M125 -10 L118 410" strokeWidth="2.5" />
                <path d="M215 -10 L208 410" strokeWidth="2.5" />
            </g>

            {/* rio */}
            <path
                d="M-10 255 C 70 250, 110 300, 175 280 S 260 215, 310 170"
                stroke="#C9D9D3"
                strokeWidth="20"
                fill="none"
                strokeLinecap="round"
            />

            {/* pins */}
            {pins.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="9" fill={p.c} stroke="#fff" strokeWidth="3" />
            ))}

            {/* posição atual */}
            <circle cx="148" cy="198" r="20" fill="rgba(0,0,0,0.06)" />
            <circle cx="148" cy="198" r="5" fill="#2B2B2B" />
        </svg>
    );
}

/* ---------- Etapa 3: cards de paleta ---------- */
function PaletteVisual({ active }) {
    return (
        <div
            style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: 14,
            }}
        >
            {[0, 1].map((i) => (
                <div
                    key={i}
                    style={{
                        background: COLORS.cardSoft,
                        borderRadius: 22,
                        padding: 10,
                        opacity: active ? 1 : 0,
                        transform: active ? "translateY(0)" : "translateY(24px)",
                        transition: `opacity 500ms ease, transform 600ms ${EASE}, background 350ms ease`,
                        transitionDelay: active ? `${250 + i * 120}ms` : "0ms",
                    }}
                >
                    <div style={{ display: "flex", height: 84, borderRadius: 12, overflow: "hidden" }}>
                        {SAMPLE_COLORS.map((c, k) => (
                            <div key={k} style={{ flex: 1, background: c }} />
                        ))}
                    </div>
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "8px 4px 0",
                        }}
                    >
                        <span style={{ fontSize: 11, fontWeight: 700 }}>パレットタイトル</span>
                        <span style={{ display: "flex", color: COLORS.text }}>
                            <HeartIcon filled={false} size={16} />
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}

const SLIDES = [
    { key: "discover", title: "DISCOVER", text: "街の色を、見つける。", Visual: PhotoVisual, framed: true },
    { key: "explore", title: "EXPLORE", text: "地図を、彩る。", Visual: MapVisual, framed: true },
    { key: "create", title: "CREATE", text: "色を、組み合わせる。", Visual: PaletteVisual, framed: false },
];

/* ---------- Componente principal ---------- */
export default function Onboarding({ onFinish }) {
    const [index, setIndex] = useState(0);
    const [closing, setClosing] = useState(false);
    const startX = useRef(null);
    const last = SLIDES.length - 1;

    const finish = () => {
        if (closing) return;
        setClosing(true);
        setTimeout(onFinish, 450);
    };

    const next = () => {
        if (index < last) setIndex(index + 1);
        else finish();
    };

    // Deslizar com o dedo
    const onTouchStart = (e) => {
        startX.current = e.touches[0].clientX;
    };
    const onTouchEnd = (e) => {
        if (startX.current == null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        startX.current = null;
        if (dx < -50 && index < last) setIndex(index + 1);
        if (dx > 50 && index > 0) setIndex(index - 1);
    };

    return (
        <div
            style={{
                position: "absolute",
                inset: 0,
                zIndex: 100,
                display: "flex",
                flexDirection: "column",
                boxSizing: "border-box",
                background: COLORS.bg,
                color: COLORS.text,
                padding: "calc(24px + env(safe-area-inset-top)) 0 calc(24px + env(safe-area-inset-bottom))",
                opacity: closing ? 0 : 1,
                pointerEvents: closing ? "none" : "auto",
                transition: "opacity 450ms ease, background 350ms ease",
            }}
        >
            {/* Skip */}
            <div style={{ display: "flex", justifyContent: "flex-end", padding: "0 20px", marginBottom: 12 }}>
                <button
                    className="tap"
                    onClick={finish}
                    style={{
                        border: "none",
                        background: "transparent",
                        color: COLORS.text,
                        fontFamily: FONT,
                        fontWeight: 800,
                        fontSize: 14,
                        padding: 4,
                        cursor: "pointer",
                    }}
                >
                    Skip
                </button>
            </div>

            {/* Etapas */}
            <div
                style={{ flex: 1, minHeight: 0, overflow: "hidden" }}
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
            >
                <div
                    style={{
                        display: "flex",
                        height: "100%",
                        transform: `translateX(-${index * 100}%)`,
                        transition: `transform 550ms ${EASE}`,
                    }}
                >
                    {SLIDES.map((s, i) => {
                        const active = i === index;
                        const Visual = s.Visual;
                        return (
                            <div
                                key={s.key}
                                style={{
                                    flex: "0 0 100%",
                                    boxSizing: "border-box",
                                    padding: "0 20px",
                                    display: "flex",
                                    flexDirection: "column",
                                    height: "100%",
                                }}
                            >
                                <div
                                    style={{
                                        flex: 1,
                                        minHeight: 0,
                                        borderRadius: 22,
                                        overflow: s.framed ? "hidden" : "visible",
                                        opacity: active ? 1 : 0.6,
                                        transform: active ? "scale(1)" : "scale(0.94)",
                                        transition: `transform 550ms ${EASE}, opacity 450ms ease`,
                                    }}
                                >
                                    <Visual active={active} />
                                </div>

                                <div
                                    style={{
                                        textAlign: "center",
                                        marginTop: 18,
                                        fontFamily: FONT,
                                        fontWeight: 800,
                                        fontSize: 14,
                                        letterSpacing: "0.04em",
                                        opacity: active ? 1 : 0,
                                        transform: active ? "translateY(0)" : "translateY(10px)",
                                        transition: `opacity 450ms ease, transform 550ms ${EASE}`,
                                        transitionDelay: active ? "150ms" : "0ms",
                                    }}
                                >
                                    {s.title}
                                </div>

                                <div
                                    style={{
                                        textAlign: "center",
                                        marginTop: 44,
                                        marginBottom: 8,
                                        fontSize: 18,
                                        fontWeight: 700,
                                        opacity: active ? 1 : 0,
                                        transform: active ? "translateY(0)" : "translateY(10px)",
                                        transition: `opacity 450ms ease, transform 550ms ${EASE}`,
                                        transitionDelay: active ? "250ms" : "0ms",
                                    }}
                                >
                                    {s.text}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Bolinhas */}
            <div style={{ display: "flex", justifyContent: "center", gap: 10, margin: "24px 0 22px" }}>
                {SLIDES.map((s, i) => (
                    <button
                        key={s.key}
                        aria-label={`Step ${i + 1}`}
                        onClick={() => setIndex(i)}
                        style={{
                            width: 9,
                            height: 9,
                            borderRadius: "50%",
                            border: "none",
                            padding: 0,
                            cursor: "pointer",
                            background: i === index ? COLORS.text : COLORS.card,
                            transform: i === index ? "scale(1.15)" : "scale(1)",
                            transition: "background 300ms ease, transform 300ms ease",
                        }}
                    />
                ))}
            </div>

            {/* NEXT / START */}
            <div style={{ padding: "0 20px" }}>
                <button
                    className="tap"
                    onClick={next}
                    style={{
                        width: "100%",
                        height: 56,
                        borderRadius: 20,
                        border: "none",
                        background: COLORS.text,
                        color: COLORS.bg,
                        fontFamily: FONT,
                        fontWeight: 800,
                        fontSize: 16,
                        letterSpacing: "0.04em",
                        cursor: "pointer",
                    }}
                >
                    {index === last ? "START" : "NEXT"}
                </button>
            </div>
        </div>
    );
}