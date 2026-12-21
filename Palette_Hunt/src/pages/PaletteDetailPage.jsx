import { useState } from "react";
import { COLORS, PageHeader } from "./shared";

// Converte qualquer cor (hex, hsl...) para #RRGGBB
const toHex = (c) => {
    try {
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.fillStyle = c;
        return ctx.fillStyle.toUpperCase();
    } catch {
        return String(c).toUpperCase();
    }
};

function CopyIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="11" height="11" rx="2.5" />
            <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
        </svg>
    );
}

function CheckIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="5,12.5 10,17.5 19,7" />
        </svg>
    );
}

export default function PaletteDetailPage({ palette, onExport }) {
    const [copied, setCopied] = useState(null);

    if (!palette) {
        return (
            <div style={{ flex: 1, minHeight: 0 }}>
                <PageHeader title="Palette Detail" />
            </div>
        );
    }

    const copy = async (hex, index) => {
        try {
            await navigator.clipboard.writeText(hex);
        } catch {
            // sem permissão para copiar: só mostra o aviso visual
        }
        setCopied(index);
        setTimeout(() => setCopied(null), 1500);
    };

    const date = palette.createdAt ? palette.createdAt.replace(/\//g, ".") : "";
    const info = `${date ? date + " / " : ""}${palette.colors.length} COLORS`;

    return (
        <div
            style={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",           // a página inteira rola
                WebkitOverflowScrolling: "touch",
            }}
        >
            <PageHeader title="Palette Detail" />

            {/* Paleta */}
            <div
                style={{
                    display: "flex",
                    height: "34dvh",
                    minHeight: 160,
                    maxHeight: 340,
                    borderRadius: 18,
                    overflow: "hidden",
                    marginTop: 22,
                }}
            >
                {palette.colors.map((c, i) => (
                    <div key={i} style={{ flex: 1, background: c }} />
                ))}
            </div>

            {/* Nome e informações */}
            <div style={{ fontSize: 28, fontWeight: 800, marginTop: 28 }}>
                {palette.title}
            </div>
            <div
                style={{
                    fontFamily: "'Jost', sans-serif",
                    fontSize: 16,
                    fontWeight: 600,
                    marginTop: 10,
                }}
            >
                {info}
            </div>

            {/* Lista de cores */}
            <div style={{ marginTop: 22 }}>
                {palette.colors.map((c, i) => {
                    const hex = toHex(c);
                    return (
                        <div
                            key={i}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 16,
                                padding: "6px 0",
                            }}
                        >
                            <div
                                style={{
                                    width: 50,
                                    height: 50,
                                    borderRadius: "50%",
                                    background: c,
                                    flexShrink: 0,
                                }}
                            />
                            <span style={{ flex: 1, fontSize: 13, fontWeight: 700 }}>{hex}</span>
                            <button
                                className="tap"
                                aria-label={`Copy ${hex}`}
                                onClick={() => copy(hex, i)}
                                style={{
                                    border: "none",
                                    background: "transparent",
                                    color: COLORS.text,
                                    padding: 6,
                                    display: "flex",
                                    cursor: "pointer",
                                }}
                            >
                                {copied === i ? <CheckIcon /> : <CopyIcon />}
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* 書き出し */}
            <button
                className="tap"
                onClick={onExport}
                style={{
                    display: "block",
                    width: "calc(100% - 48px)",
                    height: 56,
                    borderRadius: 28,
                    border: "none",
                    background: COLORS.text,
                    color: COLORS.bg,
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: "pointer",
                    margin: "22px 24px 20px",
                }}
            >
                書き出し
            </button>
        </div>
    );
}