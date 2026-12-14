import { useEffect, useRef, useState } from "react";
import { COLORS, PageHeader } from "./shared";

const MIN = 2;
const ROW_H = 62; // 52 da linha + 10 de espaço

function GripIcon() {
    return (
        <svg width="18" height="24" viewBox="0 0 18 24" fill="currentColor">
            <circle cx="5" cy="6" r="1.7" />
            <circle cx="13" cy="6" r="1.7" />
            <circle cx="5" cy="12" r="1.7" />
            <circle cx="13" cy="12" r="1.7" />
            <circle cx="5" cy="18" r="1.7" />
            <circle cx="13" cy="18" r="1.7" />
        </svg>
    );
}

function CloseIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="5" y1="5" x2="19" y2="19" />
            <line x1="19" y1="5" x2="5" y2="19" />
        </svg>
    );
}

export default function EditPalettePage({ initialColors, onSave }) {
    const [items, setItems] = useState(() =>
        initialColors.map((color, i) => ({ id: i, color }))
    );
    const [dragIndex, setDragIndex] = useState(null);
    const listRef = useRef(null);

    const remove = (id) => {
        if (items.length <= MIN) return;
        setItems(items.filter((it) => it.id !== id));
    };

    // Arrastar para reordenar
    useEffect(() => {
        if (dragIndex === null) return;

        const move = (e) => {
            const rect = listRef.current.getBoundingClientRect();
            const y = e.clientY - rect.top;
            const target = Math.max(
                0,
                Math.min(items.length - 1, Math.floor(y / ROW_H))
            );
            if (target !== dragIndex) {
                const next = [...items];
                const [moved] = next.splice(dragIndex, 1);
                next.splice(target, 0, moved);
                setItems(next);
                setDragIndex(target);
            }
        };
        const up = () => setDragIndex(null);

        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
        return () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", up);
        };
    }, [dragIndex, items]);

    const canRemove = items.length > MIN;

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

                <div
                    style={{
                        fontFamily: "'Jost', sans-serif",
                        fontSize: 18,
                        fontWeight: 800,
                        textTransform: "uppercase",
                        marginTop: 20,
                    }}
                >
                    Edit Palette
                </div>

                <div
                    style={{
                        display: "flex",
                        height: "28dvh",
                        maxHeight: 300,
                        minHeight: 120,
                        borderRadius: 18,
                        overflow: "hidden",
                        marginTop: 22,
                    }}
                >
                    {items.map((it) => (
                        <div key={it.id} style={{ flex: 1, background: it.color }} />
                    ))}
                </div>
            </div>

            {/* MEIO - só a lista rola */}
            <div
                style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: dragIndex === null ? "auto" : "hidden",
                    WebkitOverflowScrolling: "touch",
                    marginTop: 18,
                }}
            >
                <div ref={listRef}>
                    {items.map((it, i) => (
                        <div
                            key={it.id}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                height: 52,
                                marginBottom: ROW_H - 52,
                                gap: 14,
                                opacity: dragIndex === i ? 0.6 : 1,
                                transform: dragIndex === i ? "scale(1.02)" : "none",
                                transition: "transform 120ms ease, opacity 120ms ease",
                            }}
                        >
                            <div
                                onPointerDown={() => setDragIndex(i)}
                                style={{
                                    display: "flex",
                                    cursor: "grab",
                                    touchAction: "none",
                                    color: COLORS.text,
                                    padding: "8px 0",
                                }}
                            >
                                <GripIcon />
                            </div>

                            <div
                                style={{
                                    width: 52,
                                    height: 52,
                                    borderRadius: 10,
                                    background: it.color,
                                    flexShrink: 0,
                                }}
                            />

                            <span style={{ flex: 1, fontSize: 13, fontWeight: 700 }}>
                                {it.color.toUpperCase()}
                            </span>

                            <button
                                className="tap"
                                aria-label="Remove color"
                                onClick={() => remove(it.id)}
                                style={{
                                    border: "none",
                                    background: "transparent",
                                    color: COLORS.text,
                                    padding: 4,
                                    display: "flex",
                                    cursor: canRemove ? "pointer" : "default",
                                    opacity: canRemove ? 1 : 0.3,
                                }}
                            >
                                <CloseIcon />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* BAIXO - fixo */}
            <button
                className="tap"
                onClick={() => onSave(items.map((it) => it.color))}
                style={{
                    flexShrink: 0,
                    height: 56,
                    borderRadius: 28,
                    border: "none",
                    background: COLORS.text,
                    color: COLORS.bg,
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: "pointer",
                    margin: "14px 12px 0",
                }}
            >
                保存する
            </button>
        </div>
    );
}