import { useEffect, useRef, useState } from "react";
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

// Desenha o cartão como imagem PNG (1080 x 1060)
async function renderPng(hexes, name, date) {
    try {
        await Promise.all([
            document.fonts.load("800 26px Jost"),
            document.fonts.load("600 24px Jost"),
        ]);
    } catch {
        // sem a fonte: usa a fonte padrão
    }

    const W = 1080;
    const H = 1060;
    const pad = 64;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const roundRect = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    };

    // Fundo
    ctx.fillStyle = "#FAF6EF";
    ctx.fillRect(0, 0, W, H);

    // Logo
    ctx.fillStyle = "#111";
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.font = "800 26px Jost, sans-serif";
    if ("letterSpacing" in ctx) ctx.letterSpacing = "10px";
    ctx.fillText("PALETTE HUNT.", pad, 120);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

    // Paleta
    const px = pad;
    const py = 160;
    const pw = W - pad * 2;
    const ph = 520;
    ctx.save();
    roundRect(px, py, pw, ph, 36);
    ctx.clip();
    const segW = pw / hexes.length;
    hexes.forEach((hex, i) => {
        ctx.fillStyle = hex;
        ctx.fillRect(px + Math.floor(i * segW), py, Math.ceil(segW) + 1, ph);
    });
    ctx.restore();

    // Códigos das cores
    ctx.fillStyle = "#111";
    ctx.textAlign = "center";
    ctx.font = "600 24px Jost, sans-serif";
    hexes.forEach((hex, i) => {
        ctx.fillText(hex, px + segW * i + segW / 2, 730);
    });

    // Nome
    ctx.textAlign = "left";
    ctx.font = "800 60px Jost, 'Hiragino Sans', 'Noto Sans JP', sans-serif";
    ctx.fillText(name, pad, 860, W - pad * 2);

    // Data
    if (date) {
        ctx.font = "800 40px Jost, sans-serif";
        ctx.fillText(date, pad, 980);
    }

    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

const iconProps = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
};

function ImageIcon() {
    return (
        <svg {...iconProps}>
            <rect x="3" y="3" width="18" height="18" rx="2.5" />
            <circle cx="8.5" cy="9" r="1.6" />
            <polyline points="21,16 15.5,10.5 6,20" />
        </svg>
    );
}

function CopyIcon() {
    return (
        <svg {...iconProps}>
            <rect x="9" y="9" width="11" height="11" rx="2.5" />
            <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
        </svg>
    );
}

function ShareIcon() {
    return (
        <svg {...iconProps}>
            <circle cx="18" cy="5" r="2.6" fill="currentColor" />
            <circle cx="6" cy="12" r="2.6" fill="currentColor" />
            <circle cx="18" cy="19" r="2.6" fill="currentColor" />
            <line x1="8.3" y1="10.8" x2="15.7" y2="6.2" />
            <line x1="8.3" y1="13.2" x2="15.7" y2="17.8" />
        </svg>
    );
}

const rowStyle = (last) => ({
    display: "flex",
    alignItems: "center",
    gap: 16,
    width: "100%",
    height: 62,
    padding: 0,
    border: "none",
    borderBottom: last ? "none" : `1px solid ${COLORS.text}`,
    background: "transparent",
    color: COLORS.text,
    font: "inherit",
    fontSize: 14,
    fontWeight: 700,
    textAlign: "left",
    cursor: "pointer",
});

export default function ExportPalettePage({ palette, onClose }) {
    const [message, setMessage] = useState("");
    const blobRef = useRef(null);

    const hexes = palette ? palette.colors.map(toHex) : [];
    const date = palette && palette.createdAt ? palette.createdAt.replace(/\//g, ".") : "";
    const name = palette ? palette.title : "";

    const flash = (text) => {
        setMessage(text);
        setTimeout(() => setMessage(""), 2000);
    };

    // Já deixa a imagem pronta (o compartilhamento precisa ser rápido após o toque)
    useEffect(() => {
        if (!palette) return;
        let alive = true;
        renderPng(hexes, name, date).then((blob) => {
            if (alive) blobRef.current = blob;
        });
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const getBlob = async () => blobRef.current || (await renderPng(hexes, name, date));

    const fileName = `${(name || "palette").replace(/[\\/:*?"<>|]/g, "_")}.png`;

    const saveImage = async () => {
        try {
            const blob = await getBlob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            flash("画像を保存しました");
        } catch {
            flash("保存できませんでした");
        }
    };

    const copyCodes = async () => {
        try {
            await navigator.clipboard.writeText(hexes.join("\n"));
            flash("コピーしました");
        } catch {
            flash("コピーできませんでした");
        }
    };

    const share = async () => {
        const text = `${name}\n${hexes.join(" ")}`;
        try {
            const blob = await getBlob();
            const file = new File([blob], fileName, { type: "image/png" });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file], title: name, text });
            } else if (navigator.share) {
                await navigator.share({ title: name, text });
            } else {
                flash("このブラウザでは共有できません");
            }
        } catch (e) {
            if (e && e.name !== "AbortError") flash("共有できませんでした");
        }
    };

    if (!palette) {
        return (
            <div style={{ flex: 1, minHeight: 0 }}>
                <PageHeader title="Export Palette" />
            </div>
        );
    }

    return (
        <div
            style={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",           // a página inteira rola
                WebkitOverflowScrolling: "touch",
            }}
        >
            <PageHeader title="Export Palette" />

            {/* Cartão que será exportado */}
            <div
                style={{
                    background: COLORS.cardSoft,
                    borderRadius: 28,
                    padding: 24,
                    marginTop: 22,
                }}
            >
                <div
                    style={{
                        fontFamily: "'Jost', sans-serif",
                        fontSize: 12,
                        fontWeight: 800,
                        letterSpacing: "0.4em",
                    }}
                >
                    PALETTE HUNT.
                </div>

                <div
                    style={{
                        display: "flex",
                        height: 130,
                        borderRadius: 14,
                        overflow: "hidden",
                        marginTop: 18,
                    }}
                >
                    {palette.colors.map((c, i) => (
                        <div key={i} style={{ flex: 1, background: c }} />
                    ))}
                </div>

                <div style={{ display: "flex", marginTop: 8 }}>
                    {hexes.map((h, i) => (
                        <div
                            key={i}
                            style={{
                                flex: 1,
                                textAlign: "center",
                                fontFamily: "'Jost', sans-serif",
                                fontSize: 10,
                                fontWeight: 600,
                            }}
                        >
                            {h}
                        </div>
                    ))}
                </div>

                <div style={{ fontSize: 20, fontWeight: 800, marginTop: 26 }}>{name}</div>

                {date && (
                    <div
                        style={{
                            fontFamily: "'Jost', sans-serif",
                            fontSize: 14,
                            fontWeight: 800,
                            marginTop: 26,
                        }}
                    >
                        {date}
                    </div>
                )}
            </div>

            {/* Ações */}
            <div
                style={{
                    background: COLORS.cardSoft,
                    borderRadius: 24,
                    padding: "2px 20px",
                    marginTop: 24,
                }}
            >
                <button className="tap" onClick={saveImage} style={rowStyle(false)}>
                    <ImageIcon />
                    <span style={{ flex: 1 }}>画像として保存</span>
                    <span>PNG</span>
                </button>
                <button className="tap" onClick={copyCodes} style={rowStyle(false)}>
                    <CopyIcon />
                    <span style={{ flex: 1 }}>カラーコードをコピー</span>
                </button>
                <button className="tap" onClick={share} style={rowStyle(true)}>
                    <ShareIcon />
                    <span style={{ flex: 1 }}>SNSにシェア</span>
                </button>
            </div>

            {/* Aviso curto */}
            <div
                style={{
                    height: 20,
                    marginTop: 10,
                    textAlign: "center",
                    fontSize: 12,
                    fontWeight: 700,
                }}
            >
                {message}
            </div>

            {/* 閉じる */}
            <button
                className="tap"
                onClick={onClose}
                style={{
                    display: "block",
                    width: "calc(100% - 48px)",
                    height: 56,
                    borderRadius: 28,
                    border: `1px solid ${COLORS.text}`,
                    background: "transparent",
                    color: COLORS.text,
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: "pointer",
                    margin: "10px 24px 20px",
                }}
            >
                閉じる
            </button>
        </div>
    );
}