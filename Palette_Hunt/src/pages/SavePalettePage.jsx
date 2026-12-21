import { useState } from "react";
import { COLORS, PageHeader } from "./shared";

const labelStyle = { fontSize: 16, fontWeight: 700, marginBottom: 12 };

const formatDate = (d) =>
    `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;

export default function SavePalettePage({ colors, onSave }) {
    const [name, setName] = useState("");
    const [memo, setMemo] = useState("");
    const [today] = useState(() => new Date());

    return (
        <div
            style={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",           // esta página inteira rola
                WebkitOverflowScrolling: "touch",
            }}
        >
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
                Save Palette
            </div>

            {/* Paleta */}
            <div
                style={{
                    display: "flex",
                    height: "32dvh",
                    minHeight: 160,
                    maxHeight: 340,
                    borderRadius: 18,
                    overflow: "hidden",
                    marginTop: 22,
                }}
            >
                {colors.map((c, i) => (
                    <div key={i} style={{ flex: 1, background: c }} />
                ))}
            </div>

            {/* パレット名 */}
            <div style={{ ...labelStyle, marginTop: 28 }}>パレット名</div>
            <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={30}
                style={{
                    width: "100%",
                    boxSizing: "border-box",
                    height: 56,
                    borderRadius: 28,
                    border: `1px solid ${COLORS.text}`,
                    background: "transparent",
                    color: COLORS.text,
                    padding: "0 20px",
                    fontSize: 16,
                    fontFamily: "inherit",
                    outline: "none",
                }}
            />

            {/* メモ */}
            <div style={{ ...labelStyle, marginTop: 24 }}>メモ</div>
            <textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                style={{
                    width: "100%",
                    boxSizing: "border-box",
                    height: 110,
                    borderRadius: 24,
                    border: `1px solid ${COLORS.text}`,
                    background: "transparent",
                    color: COLORS.text,
                    padding: "14px 20px",
                    fontSize: 16,
                    fontFamily: "inherit",
                    outline: "none",
                    resize: "none",
                    display: "block",
                }}
            />

            {/* 作成日 */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 24,
                }}
            >
                <span style={{ fontSize: 16, fontWeight: 700 }}>作成日</span>
                <span style={{ fontSize: 16, fontWeight: 800 }}>{formatDate(today)}</span>
            </div>

            {/* 保存する */}
            <button
                className="tap"
                onClick={() =>
                    onSave({
                        name: name.trim(),
                        memo: memo.trim(),
                        createdAt: formatDate(today),
                    })
                }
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
                    margin: "28px 24px 20px",
                }}
            >
                保存する
            </button>
        </div>
    );
}