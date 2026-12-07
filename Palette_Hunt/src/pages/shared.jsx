export const COLORS = {
    bg: "#F4EDE6",
    card: "#FFFFFF",
    cardSoft: "#F9F4EE",
    tabs: "#ECE5DE",
    text: "#1A1A1A",
    muted: "#8A817A",
};

export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const TITLE_FONT = "'Jost', 'Futura', 'Century Gothic', sans-serif";

export const titleStyle = {
    fontFamily: TITLE_FONT,
    fontWeight: 800,
    fontSize: 24,
    letterSpacing: "0.01em",
    textTransform: "uppercase",
    margin: 0,
    color: COLORS.text,
};

export function PageHeader({ title, right }) {
    return (
        <div
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
            }}
        >
            <h1 style={titleStyle}>{title}</h1>
            {right}
        </div>
    );
}

// Abas "すべて / お気に入り" com a pílula branca deslizando
export function Tabs({ value, onChange, options }) {
    const index = Math.max(
        0,
        options.findIndex((o) => o.value === value)
    );

    return (
        <div
            style={{
                position: "relative",
                display: "flex",
                height: 40,
                borderRadius: 20,
                background: COLORS.tabs,
                marginBottom: 18,
            }}
        >
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: `${100 / options.length}%`,
                    height: "100%",
                    borderRadius: 20,
                    background: "#fff",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                    transform: `translateX(${index * 100}%)`,
                    transition: `transform 350ms ${EASE}`,
                }}
            />
            {options.map((o) => (
                <button
                    key={o.value}
                    onClick={() => onChange(o.value)}
                    style={{
                        position: "relative",
                        flex: 1,
                        border: "none",
                        background: "transparent",
                        fontSize: 12,
                        fontWeight: 700,
                        color: COLORS.text,
                        cursor: "pointer",
                    }}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

export function HeartIcon({ filled, size = 18 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={filled ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
                transform: filled ? "scale(1.12)" : "scale(1)",
                transition: "transform 250ms ease",
            }}
        >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
        </svg>
    );
}