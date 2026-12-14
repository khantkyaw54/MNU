import { useState } from "react";
import { COLORS, PageHeader } from "./shared";

const TEST_COLORS = [
    "#B9A7C2", "#D4C4D8", "#A3AD94",
    "#DDAF95", "#E5CE9E", "#8FA8B2",
    "#BD8378", "#758463", "#E2D1BE",
    "#2F3A1E", "#C48A4A", "#4A5A64", "#EDE3D8", "#4A4F48",
];

const MAX = 5;
const MIN = 2;

function CheckIcon() {
    return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none"
            stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="7.5,12.5 10.5,15.5 16.5,9" />
        </svg>
    );
}

function PlusIcon() {
    return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    );
}

export default function PickColorsPage({ photos, onSave }) {
    const [selected, setSelected] = useState([]);

    // Todas as cores das fotos, sem repetir
const allColors = Array.from(
        new Set(photos.flatMap((p) => p.colors || TEST_COLORS))
    );

    // Ignora cores de fotos que foram apagadas
    const chosen = selected.filter((c) => allColors.includes(c));

    const toggle = (c) => {
        if (chosen.includes(c)) {
            setSelected(chosen.filter((x) => x !== c));
        } else if (chosen.length < MAX) {
            setSelected([...chosen, c]);
        }
    };

    const canSave = chosen.length >= MIN;

    return (
        <div
            style={{
                flex: 1,
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
            }}
        >
            {/* PARTE DE CIMA - fixa */}
            <div style={{ flexShrink: 0 }}>
                <PageHeader title="Create Palette" />
            </div>

            {allColors.length === 0 ? (
                <div
                    style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        textAlign: "center",
                        fontSize: 16,
                        fontWeight: 700,
                        paddingBottom: 40,
                    }}
                >
                    まずは写真とってください
                </div>
            ) : (
                <>
                    {/* FIXO: título, instrução e as 5 cores escolhidas */}
                    <div style={{ flexShrink: 0, paddingTop: 20 }}>
                        <div style={{ fontSize: 18, fontWeight: 700 }}>好きな色を選ぶ</div>
                        <div style={{ fontSize: 13, marginTop: 12 }}>
                            コレクションから2〜5色を選択してください。
                        </div>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(5, 1fr)",
                                gap: 10,
                                marginTop: 20,
                            }}
                        >
                            {Array.from({ length: MAX }).map((_, i) => {
                                const c = chosen[i];
                                return (
                                    <button
                                        key={i}
                                        className="tap"
                                        aria-label={c ? "Remove color" : "Empty slot"}
                                        onClick={() => c && toggle(c)}
                                        style={{
                                            aspectRatio: "1 / 1",
                                            borderRadius: 12,
                                            border: "none",
                                            padding: 0,
                                            background: c || "rgba(128,128,128,0.25)",
                                            color: COLORS.text,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            cursor: c ? "pointer" : "default",
                                        }}
                                    >
                                        {!c && <PlusIcon />}
                                    </button>
                                );
                            })}
                        </div>

                        <div
                            style={{
                                height: 1,
                                background: COLORS.text,
                                marginTop: 22,
                            }}
                        />

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginTop: 20,
                                marginBottom: 16,
                            }}
                        >
                            <div
                                style={{
                                    fontFamily: "'Jost', sans-serif",
                                    fontSize: 18,
                                    fontWeight: 800,
                                    textTransform: "uppercase",
                                }}
                            >
                                Your Collection
                            </div>

                            {canSave && (
                                <button
                                    className="tap"
                                    onClick={() => onSave(chosen)}
                                    style={{
                                        border: "none",
                                        borderRadius: 16,
                                        padding: "6px 14px",
                                        background: COLORS.text,
                                        color: COLORS.bg,
                                        fontSize: 12,
                                        fontWeight: 700,
                                        cursor: "pointer",
                                    }}
                                >
                                    保存
                                </button>
                            )}
                        </div>
                    </div>

                    {/* ROLA: só a lista de cores */}
                    <div
                        style={{
                            flex: 1,
                            minHeight: 0,
                            overflowY: "auto",
                            WebkitOverflowScrolling: "touch",
                        }}
                    >
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(3, 1fr)",
                                columnGap: 14,
                                rowGap: 22,
                            }}
                        >
                            {allColors.map((c) => {
                                const isOn = chosen.includes(c);
                                return (
                                    <button
                                        key={c}
                                        className="tap"
                                        onClick={() => toggle(c)}
                                        style={{
                                            border: "none",
                                            background: "transparent",
                                            padding: 0,
                                            cursor: "pointer",
                                            color: COLORS.text,
                                            font: "inherit",
                                        }}
                                    >
                                        <div
                                            style={{
                                                position: "relative",
                                                aspectRatio: "1 / 1",
                                                borderRadius: 14,
                                                background: c,
                                            }}
                                        >
                                            {isOn && (
                                                <div style={{ position: "absolute", top: 8, right: 8, display: "flex" }}>
                                                    <CheckIcon />
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ fontSize: 12, fontWeight: 700, marginTop: 8 }}>
                                            {c.toUpperCase()}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}