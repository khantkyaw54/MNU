import { useState } from "react";
import { COLORS, PageHeader, Tabs, HeartIcon } from "./shared";

function PlusIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    );
}

export default function PalettePage({ palettes, onToggleFavorite, onAdd, onOpen }) {
    const [tab, setTab] = useState("all");

    const list = tab === "fav" ? palettes.filter((p) => p.favorite) : palettes;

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
                <PageHeader
                    title="Palette"
                    right={
                        <button
                            className="tap"
                            aria-label="Add palette"
                            onClick={onAdd}
                            style={{
                                border: "none",
                                background: "transparent",
                                color: COLORS.text,
                                padding: 4,
                                cursor: "pointer",
                                display: "flex",
                            }}
                        >
                            <PlusIcon />
                        </button>
                    }
                />

                <Tabs
                    value={tab}
                    onChange={setTab}
                    options={[
                        { value: "all", label: "すべて" },
                        { value: "fav", label: "お気に入り" },
                    ]}
                />
            </div>

            {/* MEIO - só isso rola */}
            <div
                style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: "auto",
                    WebkitOverflowScrolling: "touch",
                }}
            >
                {list.length === 0 ? (
                    <p style={{ textAlign: "center", color: COLORS.muted, fontSize: 13, marginTop: 60 }}>
                        お気に入りはまだありません
                    </p>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {list.map((p, i) => (
                            <div
                                key={p.id}
                                onClick={() => onOpen(p.id)}
                                style={{
                                    background: COLORS.cardSoft,
                                    borderRadius: 22,
                                    padding: 10,
                                    cursor: "pointer",
                                    animation: "pageIn 450ms cubic-bezier(0.22,1,0.36,1) both",
                                    animationDelay: `${Math.min(i, 6) * 60}ms`,
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        height: 76,
                                        borderRadius: 12,
                                        overflow: "hidden",
                                    }}
                                >
                                    {p.colors.map((c, k) => (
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
                                    <span style={{ fontSize: 11, fontWeight: 700 }}>{p.title}</span>
                                    <button
                                        className="tap"
                                        aria-label="Favorite"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleFavorite(p.id);
                                        }}
                                        style={{
                                            border: "none",
                                            background: "transparent",
                                            color: COLORS.text,
                                            padding: 2,
                                            cursor: "pointer",
                                            display: "flex",
                                        }}
                                    >
                                        <HeartIcon filled={p.favorite} size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}