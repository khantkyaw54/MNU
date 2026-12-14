import { useState } from "react";
import { COLORS, PageHeader } from "./shared";
import { getCollectionColors } from "./collectionColors";

const MAX = 5;
const MIN = 2;

const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

const stepButton = (disabled) => ({
    border: "none",
    background: "transparent",
    color: COLORS.text,
    fontSize: 22,
    fontWeight: 700,
    width: 32,
    height: 32,
    padding: 0,
    cursor: disabled ? "default" : "pointer",
    opacity: disabled ? 0.3 : 1,
});

export default function AutoGeneratePage({ photos, onUse }) {
    const pool = getCollectionColors(photos);
    const max = Math.min(MAX, pool.length);
    const min = Math.min(MIN, max);

    const [colors, setColors] = useState(() => shuffle(pool).slice(0, max));

    const generate = () => setColors(shuffle(pool).slice(0, colors.length));

    const minus = () => {
        if (colors.length > min) setColors(colors.slice(0, -1));
    };

    const plus = () => {
        const unused = pool.filter((c) => !colors.includes(c));
        if (colors.length < max && unused.length > 0) {
            const pick = unused[Math.floor(Math.random() * unused.length)];
            setColors([...colors, pick]);
        }
    };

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

            {pool.length === 0 ? (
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
                    <div style={{ flexShrink: 0, paddingTop: 20 }}>
                        <div
                            style={{
                                fontFamily: "'Jost', sans-serif",
                                fontSize: 18,
                                fontWeight: 800,
                                textTransform: "uppercase",
                            }}
                        >
                            Auto Generate
                        </div>
                        <div style={{ fontSize: 13, marginTop: 12 }}>
                            集めた色から、新しい組み合わせ。
                        </div>
                    </div>

                    {/* Paleta grande (ocupa o espaço que sobra) */}
                    <div
                        style={{
                            flex: 1,
                            minHeight: 120,
                            maxHeight: 400,
                            display: "flex",
                            borderRadius: 18,
                            overflow: "hidden",
                            marginTop: 22,
                        }}
                    >
                        {colors.map((c, i) => (
                            <div
                                key={i}
                                style={{
                                    flex: 1,
                                    background: c,
                                    transition: "background 350ms ease",
                                }}
                            />
                        ))}
                    </div>

                    {/* Quantidade de cores */}
                    <div
                        style={{
                            flexShrink: 0,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginTop: 18,
                        }}
                    >
                        <span style={{ fontSize: 14 }}>カラー数</span>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                background: COLORS.active,
                                borderRadius: 24,
                                padding: "4px 10px",
                            }}
                        >
                            <button
                                className="tap"
                                aria-label="Less colors"
                                onClick={minus}
                                style={stepButton(colors.length <= min)}
                            >
                                −
                            </button>
                            <span
                                style={{
                                    minWidth: 18,
                                    textAlign: "center",
                                    fontSize: 16,
                                    fontWeight: 800,
                                }}
                            >
                                {colors.length}
                            </span>
                            <button
                                className="tap"
                                aria-label="More colors"
                                onClick={plus}
                                style={stepButton(colors.length >= max)}
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {/* Botões */}
                    <div
                        style={{
                            flexShrink: 0,
                            display: "flex",
                            flexDirection: "column",
                            gap: 14,
                            margin: "28px 32px 0",
                        }}
                    >
                        <button
                            className="tap"
                            onClick={generate}
                            style={{
                                height: 56,
                                borderRadius: 28,
                                border: `1px solid ${COLORS.text}`,
                                background: "transparent",
                                color: COLORS.text,
                                fontSize: 16,
                                fontWeight: 700,
                                cursor: "pointer",
                            }}
                        >
                            別の組み合わせを生成
                        </button>

                        <button
                            className="tap"
                            onClick={() => onUse(colors)}
                            style={{
                                height: 56,
                                borderRadius: 28,
                                border: "none",
                                background: COLORS.text,
                                color: COLORS.bg,
                                fontSize: 16,
                                fontWeight: 700,
                                cursor: "pointer",
                            }}
                        >
                            このパレットを使う
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}