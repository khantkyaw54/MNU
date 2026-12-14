// TEMPORÁRIO: cores de exemplo (apague TEST_COLORS quando o CameraTest salvar as cores reais)
export const TEST_COLORS = [
    "#B9A7C2", "#D4C4D8", "#A3AD94",
    "#DDAF95", "#E5CE9E", "#8FA8B2",
    "#BD8378", "#758463", "#E2D1BE",
    "#2F3A1E", "#C48A4A", "#4A5A64", "#EDE3D8", "#4A4F48",
];

// Todas as cores das fotos, sem repetir
export const getCollectionColors = (photos) =>
    Array.from(new Set(photos.flatMap((p) => p.colors || TEST_COLORS)));