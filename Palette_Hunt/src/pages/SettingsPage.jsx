import { COLORS, PageHeader } from "./shared";

const ic = { width: 18, height: 18, viewBox: "0 0 24 24" };

const ThemeIcon = () => (
    <svg {...ic}>
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
    </svg>
);

const PinIcon = () => (
    <svg {...ic} fill="currentColor">
        <path
            fillRule="evenodd"
            d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"
        />
    </svg>
);

const CameraFilledIcon = () => (
    <svg {...ic} fill="currentColor">
        <path
            fillRule="evenodd"
            d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm9 1a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"
        />
    </svg>
);

const HelpIcon = () => (
    <svg {...ic}>
        <circle cx="12" cy="12" r="10" fill="currentColor" />
        <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="700" fill={COLORS.bg}>
            ?
        </text>
    </svg>
);

const ShieldIcon = () => (
    <svg {...ic}>
        <path d="M12 2l8 3v6c0 5-3.5 9.2-8 11-4.5-1.8-8-6-8-11V5z" fill="currentColor" />
        <circle cx="12" cy="8.5" r="1.2" fill={COLORS.bg} />
        <rect x="11" y="11" width="2" height="6" rx="1" fill={COLORS.bg} />
    </svg>
);

const DocIcon = () => (
    <svg {...ic}>
        <rect x="4" y="3" width="16" height="18" rx="3" fill="currentColor" />
        <rect x="8" y="8" width="8" height="1.8" rx="0.9" fill={COLORS.bg} />
        <rect x="8" y="12" width="8" height="1.8" rx="0.9" fill={COLORS.bg} />
    </svg>
);

const ChevronIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 6 15 12 9 18" />
    </svg>
);

const ExternalIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 4h6v6" />
        <path d="M20 4l-9 9" />
        <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
);

function Section({ title, children }) {
    return (
        <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 13, fontWeight: 700, margin: "0 0 8px 2px" }}>{title}</div>
            <div style={{ background: COLORS.card, borderRadius: 22, padding: 6 }}>
                {children}
            </div>
        </div>
    );
}

function Row({ icon, label, value, right, onClick }) {
    return (
        <button
            onClick={onClick}
            style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "8px 10px",
                border: "none",
                background: "transparent",
                textAlign: "left",
                cursor: "pointer",
                color: COLORS.text,
                fontSize: 13,
            }}
        >
            <span
                style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: COLORS.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {icon}
            </span>
            <span style={{ flex: 1 }}>{label}</span>
            {value && <span style={{ fontSize: 12 }}>{value}</span>}
            {right}
        </button>
    );
}

export default function SettingsPage({ theme, onThemeChange, onShowTutorial }) {
    const soon = (name) => () => console.log(`${name} coming soon`);

    return (
        <>
            <PageHeader title="Settings" />

            <Section title="表示設定">
                <Row icon={<ThemeIcon />} label="テーマ" value="ライト" onClick={soon("Theme")} />
            </Section>

            <Section title="プライバシー">
                <Row icon={<PinIcon />} label="位置情報" value="許可済み" onClick={soon("Location")} />
                <Row icon={<CameraFilledIcon />} label="カメラ" value="許可済み" onClick={soon("Camera")} />
            </Section>

            <Section title="サポート">
                <Row icon={<HelpIcon />} label="アプリの使い方" right={<ChevronIcon />} onClick={onShowTutorial} />
                <Row icon={<ShieldIcon />} label="プライバシーポリシー" right={<ExternalIcon />} onClick={soon("Privacy policy")} />
                <Row icon={<DocIcon />} label="利用規約" right={<ExternalIcon />} onClick={soon("Terms")} />
            </Section>
        </>
    );
}