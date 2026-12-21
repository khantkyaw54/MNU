import { useRef, useState } from "react";
import CameraTest from "./tests/CameraTest";
import MapTest from "./tests/MapTest";
import CollectionPage from "./pages/CollectionPage";
import PalettePage from "./pages/PalettePage";
import SettingsPage from "./pages/SettingsPage";
import Onboarding from "./pages/Onboarding";
import SplashScreen from "./pages/SplashScreen";
import { COLORS, EASE, THEMES } from "./pages/shared";
import CreatePalettePage from "./pages/CreatePalettePage";
import PickColorsPage from "./pages/PickColorsPage";
import AutoGeneratePage from "./pages/AutoGeneratePage";
import EditPalettePage from "./pages/EditPalettePage";
import SavePalettePage from "./pages/SavePalettePage";
import PaletteDetailPage from "./pages/PaletteDetailPage";
import ExportPalettePage from "./pages/ExportPalettePage";

const BUTTON_SIZE = 60;
const BUTTON_GAP = 85;
const DURATION = 450;

const circleStyle = {
  width: BUTTON_SIZE,
  height: BUTTON_SIZE,
  borderRadius: "50%",
  border: "none",
  background: "#fff",
  color: "#222",
  boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  cursor: "pointer",
};

const barButtonStyle = (active) => ({
  width: 44,
  height: 44,
  borderRadius: "50%",
  border: "none",
  background: active ? COLORS.active : "transparent",
  color: COLORS.text,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  cursor: "pointer",
  transition: "background 250ms ease, color 350ms ease",
});

const svgProps = {
  width: 26,
  height: 26,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function MenuIcon() {
  return (
    <svg {...svgProps}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  );
}

function MenuOpenIcon() {
  return (
    <svg {...svgProps}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="10" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg {...svgProps}>
      <path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function LocateIcon() {
  return (
    <svg {...svgProps}>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <line x1="12" y1="1" x2="12" y2="4" />
      <line x1="12" y1="20" x2="12" y2="23" />
      <line x1="1" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="23" y2="12" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg {...svgProps}>
      <polygon points="3,6 9,4 15,6 21,4 21,18 15,20 9,18 3,20" />
      <line x1="9" y1="4" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="20" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg {...svgProps}>
      <rect x="4" y="3" width="16" height="5" rx="1.5" />
      <rect x="4" y="10" width="16" height="5" rx="1.5" />
      <line x1="4" y1="19" x2="20" y2="19" />
    </svg>
  );
}

function PaletteIcon() {
  return (
    <svg {...svgProps}>
      <path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1" fill="currentColor" />
      <circle cx="10" cy="7.5" r="1" fill="currentColor" />
      <circle cx="14.5" cy="7.5" r="1" fill="currentColor" />
    </svg>
  );
}

// Paletas de exemplo (do Figma)
const INITIAL_PALETTES = [
  { id: 1, title: "パレットタイトル", favorite: false, colors: ["#7FA9C9", "#263F4C", "#DBD097", "#D39B38", "#5C3F23"] },
  { id: 2, title: "パレットタイトル", favorite: false, colors: ["#2F3A1E", "#C48A4A", "#4A5A64", "#EDE3D8", "#4A4F48"] },
  { id: 3, title: "パレットタイトル", favorite: false, colors: ["#D9847F", "#F2C9B8", "#8FA58E", "#4B5D67", "#2B2B33"] },
];

const randomColor = () =>
  `hsl(${Math.floor(Math.random() * 360)} ${30 + Math.random() * 30}% ${35 + Math.random() * 40}%)`;

const THEME_KEY = "palette-hunt-theme";
const ONBOARDING_KEY = "palette-hunt-onboarded";

export default function App() {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState(null); // null = mapa | "collection" | "palette" | "settings"
  const [leaving, setLeaving] = useState(false);
  const leaveTimer = useRef(null);

  // Tema: "light" (ライト) ou "dark" (ブラック), salvo no aparelho
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const changeTheme = (value) => {
    setTheme(value);
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch {
      // sem armazenamento: o tema só vale nesta sessão
    }
  };

  // Onboarding: aparece só na primeira vez (ou quando reaberto nas Settings)
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return localStorage.getItem(ONBOARDING_KEY) !== "done";
    } catch {
      return true;
    }
  });

  const finishOnboarding = () => {
    setShowOnboarding(false);
    try {
      localStorage.setItem(ONBOARDING_KEY, "done");
    } catch {
      // sem armazenamento: vai aparecer de novo na próxima vez
    }
  };

  const [locateSignal, setLocateSignal] = useState(0);
  const [photos, setPhotos] = useState([]);
  const [favoritePhotoIds, setFavoritePhotoIds] = useState([]);
  const [palettes, setPalettes] = useState(INITIAL_PALETTES);
  const [draftColors, setDraftColors] = useState([]);
  const [detailId, setDetailId] = useState(null);

  const savePhoto = (photo) => {
    setPhotos((prev) => [photo, ...prev]);
    setCameraOpen(false);
  };

  const deletePhotos = (ids) => {
    setPhotos((prev) => prev.filter((photo) => !ids.includes(photo.id)));
    setFavoritePhotoIds((prev) => prev.filter((id) => !ids.includes(id)));
  };

  const toggleFavoritePhoto = (id) => {
    setFavoritePhotoIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleFavoritePalette = (id) => {
    setPalettes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p))
    );
  };

  const renamePalette = (id, title) => {
    setPalettes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, title } : p))
    );
  };

  const addPalette = (colors, info = {}) => {
    setPalettes((prev) => [
      {
        id: Date.now(),
        title: info.name || "パレットタイトル",
        memo: info.memo || "",
        createdAt: info.createdAt || "",
        favorite: false,
        colors: colors || Array.from({ length: 5 }, randomColor),
      },
      ...prev,
    ]);
  };

  // Navegação
  const openPage = (name) => {
    clearTimeout(leaveTimer.current);
    setLeaving(false);
    setMenuOpen(true);
    setPage(name);
  };

  const goMap = () => {
    setMenuOpen(false);
    if (!page) return;
    setLeaving(true);
    leaveTimer.current = setTimeout(() => {
      setPage(null);
      setLeaving(false);
    }, 280);
  };

  // Animação dos 3 círculos
  const circleWrapStyle = (index) => ({
    opacity: menuOpen ? 0 : 1,
    transform: menuOpen
      ? "translateY(12px) scale(0.5)"
      : "translateY(0) scale(1)",
    pointerEvents: menuOpen ? "none" : "auto",
    transition: `transform ${DURATION}ms ${EASE}, opacity ${DURATION * 0.6}ms ease`,
    transitionDelay: `${menuOpen ? index * 30 : 150 + index * 50}ms`,
  });

  // Animação da barra
  const barStyle = {
    display: "flex",
    justifyContent: "space-around",
    alignItems: "center",
    width: "calc(100% - 32px)",
    maxWidth: 420,
    height: 56,
    borderRadius: 28,
    background: COLORS.bar,
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
    transformOrigin: "center bottom",
    opacity: menuOpen ? 1 : 0,
    transform: menuOpen
      ? "scale(1, 1) translateY(0)"
      : "scale(0.45, 0.6) translateY(10px)",
    pointerEvents: menuOpen ? "auto" : "none",
    transition: `transform ${DURATION}ms ${EASE}, opacity ${DURATION * 0.5}ms ease, background 350ms ease`,
    transitionDelay: menuOpen ? "100ms" : "0ms",
  };

  const barItemStyle = (index) => ({
    opacity: menuOpen ? 1 : 0,
    transform: menuOpen
      ? "translateY(0) scale(1)"
      : "translateY(10px) scale(0.6)",
    transition: `transform ${DURATION}ms ${EASE}, opacity ${DURATION * 0.6}ms ease`,
    transitionDelay: menuOpen ? `${220 + index * 45}ms` : "0ms",
  });

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        ...THEMES[theme], // aplica as variáveis de cor do tema
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Jost:wght@600;800&display=swap');
        .tap { transition: transform 120ms ease; }
        .tap:active { transform: scale(0.88); }
        @keyframes pageIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pageOut {
          from { opacity: 1; transform: translateY(0); }
          to   { opacity: 0; transform: translateY(16px); }
        }
      `}</style>

      {/* Mapa */}
      <div style={{ position: "absolute", inset: 0 }}>
        <MapTest locateSignal={locateSignal} savedPhotos={photos} />
      </div>

      {/* Páginas */}
      {page && (
        <div
          key={page}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 20,
            background: COLORS.bg,
            color: COLORS.text,
            transition: "background 350ms ease, color 350ms ease",
            // Collection: topo fixo e só o meio rola. Outras páginas: rolam normalmente.
            overflowY: page === "settings" ? "auto" : "hidden",
            display: page === "settings" ? "block" : "flex",
            flexDirection: "column",
            WebkitOverflowScrolling: "touch",
            boxSizing: "border-box",
            padding:
              "calc(28px + env(safe-area-inset-top)) 20px calc(130px + env(safe-area-inset-bottom))",
            animation: leaving
              ? "pageOut 280ms ease forwards"
              : `pageIn 420ms ${EASE} both`,
          }}
        >
          {page === "collection" && (
            <CollectionPage
              photos={photos}
              favoriteIds={favoritePhotoIds}
              onToggleFavorite={toggleFavoritePhoto}
            />
          )}
          {page === "palette" && (
            <PalettePage
              palettes={palettes}
              onToggleFavorite={toggleFavoritePalette}
              onAdd={() => openPage("create")}
              onOpen={(id) => {
                setDetailId(id);
                openPage("detail");
              }}
            />
          )}
          {page === "settings" && (
            <SettingsPage
              theme={theme}
              onThemeChange={changeTheme}
              onShowTutorial={() => setShowOnboarding(true)}
            />
          )}
          {page === "create" && (
            <CreatePalettePage
              onManual={() => openPage("manual")}
              onAuto={() => openPage("auto")}
            />
          )}
          {page === "manual" && (
            <PickColorsPage
              photos={photos}
              onSave={(colors) => {
                setDraftColors(colors);
                openPage("edit");
              }}
            />
          )}
          {page === "auto" && (
            <AutoGeneratePage
              photos={photos}
              onUse={(colors) => {
                setDraftColors(colors);
                openPage("edit");
              }}
            />
          )}
          {page === "edit" && (
            <EditPalettePage
              initialColors={draftColors}
              onSave={(colors) => {
                setDraftColors(colors);
                openPage("save");
              }}
            />
          )}
          {page === "save" && (
            <SavePalettePage
              colors={draftColors}
              onSave={(info) => {
                addPalette(draftColors, info);
                openPage("palette");
              }}
            />
          )}
          {page === "detail" && (
            <PaletteDetailPage
              palette={palettes.find((p) => p.id === detailId)}
              onExport={() => openPage("export")}
              onRename={(title) => renamePalette(detailId, title)}
            />
          )}
          {page === "export" && (
            <ExportPalettePage
              palette={palettes.find((p) => p.id === detailId)}
              onClose={() => openPage("detail")}
            />
          )}
        </div>
      )}

      {/* Câmera */}
      {cameraOpen && (
        <div style={{ position: "absolute", inset: 0, zIndex: 40 }}>
          <CameraTest
            onClose={() => setCameraOpen(false)}
            onSave={savePhoto}
            onDelete={deletePhotos}
            photos={photos}
          />
        </div>
      )}

      {/* Botões / barra de baixo */}
      {!cameraOpen && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 30,
            paddingBottom: "calc(24px + env(safe-area-inset-bottom))",
          }}
        >
          <div
            style={{
              position: "relative",
              height: BUTTON_SIZE,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {/* 3 botões redondos */}
            <div style={{ display: "flex", alignItems: "center", gap: BUTTON_GAP }}>
              <div style={circleWrapStyle(0)}>
                <button
                  className="tap"
                  style={circleStyle}
                  aria-label="Menu"
                  onClick={() => setMenuOpen(true)}
                >
                  <MenuIcon />
                </button>
              </div>

              <div style={circleWrapStyle(1)}>
                <button
                  className="tap"
                  style={circleStyle}
                  aria-label="Camera"
                  onClick={() => setCameraOpen(true)}
                >
                  <CameraIcon />
                </button>
              </div>

              <div style={circleWrapStyle(2)}>
                <button
                  className="tap"
                  style={circleStyle}
                  aria-label="My location"
                  onClick={() => setLocateSignal((n) => n + 1)}
                >
                  <LocateIcon />
                </button>
              </div>
            </div>

            {/* Barra com 5 ícones */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                pointerEvents: "none",
              }}
            >
              <div style={barStyle}>
                <div style={barItemStyle(0)}>
                  <button
                    className="tap"
                    style={barButtonStyle(page === null)}
                    aria-label="Map"
                    onClick={goMap}
                  >
                    <MapIcon />
                  </button>
                </div>

                <div style={barItemStyle(1)}>
                  <button
                    className="tap"
                    style={barButtonStyle(page === "collection")}
                    aria-label="Collection"
                    onClick={() => openPage("collection")}
                  >
                    <LayersIcon />
                  </button>
                </div>

                <div style={barItemStyle(2)}>
                  <button
                    className="tap"
                    style={barButtonStyle(false)}
                    aria-label="Camera"
                    onClick={() => setCameraOpen(true)}
                  >
                    <CameraIcon />
                  </button>
                </div>

                <div style={barItemStyle(3)}>
                  <button
                    className="tap"
                    style={barButtonStyle(["palette", "create", "manual", "auto", "edit", "save", "detail", "export"].includes(page))} aria-label="Palette"
                    onClick={() => openPage("palette")}
                  >
                    <PaletteIcon />
                  </button>
                </div>

                <div style={barItemStyle(4)}>
                  <button
                    className="tap"
                    style={barButtonStyle(page === "settings")}
                    aria-label="Settings"
                    onClick={() => openPage("settings")}
                  >
                    <MenuOpenIcon />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Onboarding (por cima de tudo) */}
      {showOnboarding && <Onboarding onFinish={finishOnboarding} />}
      {/* Tela de carregamento (por cima de tudo, toda vez que abre) */}
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
    </div>
  );
}