import { useState } from "react";
import { COLORS, PageHeader, Tabs, HeartIcon } from "./shared";

const DEFAULT_COLORS = ["#2F3A1E", "#C48A4A", "#4A5A64", "#EDE3D8", "#4A4F48"];

const getSrc = (p) => p.src || p.url || p.dataUrl || p.image || p.photo || "";

export default function CollectionPage({ photos, favoriteIds, onToggleFavorite }) {
    const [tab, setTab] = useState("all");

    const list =
        tab === "fav" ? photos.filter((p) => favoriteIds.includes(p.id)) : photos;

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
                <PageHeader title="Collection" />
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
                        {tab === "fav" ? "お気に入りはまだありません" : "まだ写真がありません"}
                    </p>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        {list.map((photo, i) => {
                            const fav = favoriteIds.includes(photo.id);
                            const colors = photo.colors || DEFAULT_COLORS;

                            return (
                                <div
                                    key={photo.id}
                                    style={{
                                        position: "relative",
                                        borderRadius: 22,
                                        overflow: "hidden",
                                        aspectRatio: "4 / 5",
                                        background: "#d9d2cb",
                                        animation: "pageIn 450ms cubic-bezier(0.22,1,0.36,1) both",
                                        animationDelay: `${Math.min(i, 5) * 60}ms`,
                                    }}
                                >
                                    <img
                                        src={getSrc(photo)}
                                        alt=""
                                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                                    />

                                    <button
                                        className="tap"
                                        aria-label="Favorite"
                                        onClick={() => onToggleFavorite(photo.id)}
                                        style={{
                                            position: "absolute",
                                            top: 12,
                                            right: 12,
                                            width: 36,
                                            height: 36,
                                            borderRadius: "50%",
                                            border: "none",
                                            background: "rgba(255,255,255,0.25)",
                                            backdropFilter: "blur(8px)",
                                            WebkitBackdropFilter: "blur(8px)",
                                            color: "#fff",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            padding: 0,
                                            cursor: "pointer",
                                        }}
                                    >
                                        <HeartIcon filled={fav} />
                                    </button>

                                    <div
                                        style={{
                                            position: "absolute",
                                            left: 12,
                                            right: 12,
                                            bottom: 12,
                                            padding: 10,
                                            borderRadius: 18,
                                            display: "flex",
                                            justifyContent: "space-between",
                                            background: "rgba(255,255,255,0.18)",
                                            border: "1px solid rgba(255,255,255,0.25)",
                                            backdropFilter: "blur(10px)",
                                            WebkitBackdropFilter: "blur(10px)",
                                        }}
                                    >
                                        {colors.map((c, k) => (
                                            <div
                                                key={k}
                                                style={{ width: 28, height: 28, borderRadius: 6, background: c }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}