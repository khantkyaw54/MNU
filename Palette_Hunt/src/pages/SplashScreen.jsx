import { useEffect, useState } from "react";
import { COLORS } from "./shared";

const FONT = "'Jost', 'Futura', 'Century Gothic', sans-serif";
const DOT_COLORS = ["#7FA9C9", "#263F4C", "#DBD097", "#D39B38", "#5C3F23"];

const MIN_TIME = 2200; // tempo mínimo na tela (ms)
const FADE_TIME = 500; // duração do fade de saída (ms)

export default function SplashScreen({ onFinish }) {
    const [closing, setClosing] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let fadeTimer;

        const minTime = new Promise((r) => setTimeout(r, MIN_TIME));

        // Espera a fonte carregar (no máximo 3 segundos) para o título não "piscar"
        const fontsReady = Promise.race([
            document.fonts ? document.fonts.ready : Promise.resolve(),
            new Promise((r) => setTimeout(r, 3000)),
        ]);

        Promise.all([minTime, fontsReady]).then(() => {
            if (cancelled) return;
            setClosing(true);
            fadeTimer = setTimeout(onFinish, FADE_TIME);
        });

        return () => {
            cancelled = true;
            clearTimeout(fadeTimer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div
            style={{
                position: "absolute",
                inset: 0,
                zIndex: 200,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: COLORS.bg,
                color: COLORS.text,
                opacity: closing ? 0 : 1,
                pointerEvents: closing ? "none" : "auto",
                transition: `opacity ${FADE_TIME}ms ease`,
            }}
        >
            <style>{`
        @keyframes splashBounce {
          0%   { transform: translateY(0) scale(1, 1);
                 animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1); }
          20%  { transform: translateY(-22px) scale(1, 1);
                 animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.3); }
          40%  { transform: translateY(0) scale(1.15, 0.85); }
          50%  { transform: translateY(0) scale(1, 1); }
          100% { transform: translateY(0) scale(1, 1); }
        }
        @keyframes splashFadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

            {/* Bolinhas pulando uma por uma */}
            <div style={{ display: "flex", gap: 6, marginBottom: 18, height: 40, alignItems: "flex-end" }}>
                {DOT_COLORS.map((c, i) => (
                    <div
                        key={i}
                        style={{
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            background: c,
                            transformOrigin: "center bottom",
                            animation: "splashBounce 1.4s 1",
                            animationDelay: `${0.3 + i * 0.14}s`,
                        }}
                    />
                ))}
            </div>

            {/* Título */}
            <h1
                style={{
                    margin: 0,
                    fontFamily: FONT,
                    fontWeight: 800,
                    fontSize: 46,
                    lineHeight: 1.05,
                    letterSpacing: "0.01em",
                    textAlign: "center",
                    animation: "splashFadeUp 700ms cubic-bezier(0.22, 1, 0.36, 1) both",
                }}
            >
                PALETTE
                <br />
                HUNT.
            </h1>
        </div>
    );
}