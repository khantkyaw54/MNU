import { COLORS, PageHeader } from "./shared";

const PREVIEW_COLORS = ["#7FA9C9", "#263F4C", "#DBD097", "#D39B38", "#5C3F23"];

function ChevronIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9,5 16,12 9,19" />
        </svg>
    );
}

function OptionCard({ title, description, onClick, index }) {
    return (
        <button
            className="tap"
            onClick={onClick}
            style={{
                display: "block",
                width: "100%",
                border: "none",
                textAlign: "left",
                background: COLORS.cardSoft,
                color: COLORS.text,
                borderRadius: 28,
                padding: 14,
                cursor: "pointer",
                font: "inherit",
                animation: "pageIn 450ms cubic-bezier(0.22,1,0.36,1) both",
                animationDelay: `${index * 80}ms`,
            }}
        >
            <div
                style={{
                    display: "flex",
                    height: 98,
                    borderRadius: 14,
                    overflow: "hidden",
                }}
            >
                {PREVIEW_COLORS.map((c, k) => (
                    <div key={k} style={{ flex: 1, background: c }} />
                ))}
            </div>

            <div style={{ padding: "12px 6px 4px" }}>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{title}</div>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: 10,
                    }}
                >
                    <span style={{ fontSize: 13 }}>{description}</span>
                    <ChevronIcon />
                </div>
            </div>
        </button>
    );
}

export default function CreatePalettePage({ onManual, onAuto }) {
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

            {/* MEIO - rola só se a tela for pequena */}
            <div
                style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: "auto",
                    WebkitOverflowScrolling: "touch",
                    display: "flex",
                    flexDirection: "column",
                    gap: 36,
                    paddingTop: 24,
                }}
            >
                <OptionCard
                    index={0}
                    title="自分でつくる"
                    description="集めた色から自由に選ぶ"
                    onClick={onManual}
                />
                <OptionCard
                    index={1}
                    title="自動でつくる"
                    description="集めた色から配色を提案する"
                    onClick={onAuto}
                />
            </div>
        </div>
    );
}