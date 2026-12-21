import { useEffect, useRef, useState } from "react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

const DEFAULT_CENTER = { lat: 35.6812, lng: 139.7671 };

function circleSymbol(color, scale, fillOpacity = 1, strokeWeight = 3) {
    const validColor = /^#[\da-f]{3,8}$/i.test(color) ? color : "#8FA58E";
    return {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale,
        fillColor: validColor,
        fillOpacity,
        strokeColor: "#FFFFFF",
        strokeWeight,
    };
}

export default function MapTest({
    locateSignal = 0,
    savedPhotos = [],
    onPositionChange,
}) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const userHaloRef = useRef(null);
    const userMarkerRef = useRef(null);
    const positionRef = useRef(null);
    const photoMarkersRef = useRef([]);
    const [mapReady, setMapReady] = useState(false);
    const [mapError, setMapError] = useState(false);

    useEffect(() => {
        const mapElement = containerRef.current;
        let cancelled = false;
        let watchId;

        async function initializeMap() {
            const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
            if (!key) {
                setMapError(true);
                return;
            }

            try {
                setOptions({ key, v: "weekly" });
                const { Map } = await importLibrary("maps");
                if (cancelled || !mapElement) return;

                const map = new Map(mapElement, {
                    center: DEFAULT_CENTER,
                    zoom: 16,
                    minZoom: 3,
                    mapTypeId: "roadmap",
                    disableDefaultUI: true,
                    keyboardShortcuts: false,
                    clickableIcons: false,
                    gestureHandling: "greedy",
                    backgroundColor: "#F4EDE6",
                    styles: [
                        { featureType: "all", elementType: "geometry", stylers: [{ color: "#F4F0EA" }] },
                        { featureType: "all", elementType: "labels.text.fill", stylers: [{ color: "#79756F" }] },
                        { featureType: "all", elementType: "labels.text.stroke", stylers: [{ color: "#FAF8F4" }, { weight: 3 }] },
                        { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#FFFDF9" }, { saturation: -100 }] },
                        { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#E8E2D9" }, { saturation: -100 }] },
                        { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#EAE3D8" }] },
                        { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#DCD3C7" }] },
                        { featureType: "poi", elementType: "geometry.fill", stylers: [{ color: "#E9EDE4" }] },
                        { featureType: "poi", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
                        { featureType: "transit", stylers: [{ visibility: "off" }] },
                        { featureType: "water", elementType: "geometry.fill", stylers: [{ color: "#D9E5DF" }] },
                    ],
                });

                mapRef.current = map;
                setMapReady(true);

                watchId = navigator.geolocation?.watchPosition(
                    ({ coords }) => {
                        const position = { lat: coords.latitude, lng: coords.longitude };
                        positionRef.current = position;
                        onPositionChange?.(position);

                        if (!userMarkerRef.current) {
                            userHaloRef.current = new window.google.maps.Marker({
                                map,
                                position,
                                icon: circleSymbol("#30312F", 22, 0.12, 0),
                                clickable: false,
                                zIndex: 8,
                            });
                            userMarkerRef.current = new window.google.maps.Marker({
                                map,
                                position,
                                title: "Your location",
                                icon: circleSymbol("#30312F", 8),
                                clickable: false,
                                zIndex: 10,
                            });
                            map.setCenter(position);
                        } else {
                            userHaloRef.current?.setPosition(position);
                            userMarkerRef.current.setPosition(position);
                        }
                    },
                    (error) => console.warn("Location error:", error.message),
                    { enableHighAccuracy: true, maximumAge: 10000 }
                );
            } catch (error) {
                console.error("Google Maps could not be loaded.", error);
                if (!cancelled) setMapError(true);
            }
        }

        initializeMap();
        return () => {
            cancelled = true;
            if (watchId !== undefined) navigator.geolocation?.clearWatch(watchId);
            photoMarkersRef.current.forEach((marker) => marker.setMap(null));
            userHaloRef.current?.setMap(null);
            userMarkerRef.current?.setMap(null);
            mapRef.current = null;
            if (mapElement) mapElement.replaceChildren();
        };
    }, [onPositionChange]);

    useEffect(() => {
        if (!locateSignal || !mapRef.current || !positionRef.current) return;
        mapRef.current.panTo(positionRef.current);
        mapRef.current.setZoom(16);
    }, [locateSignal]);

    useEffect(() => {
        const map = mapRef.current;
        if (!mapReady || !map) return;

        photoMarkersRef.current.forEach((marker) => marker.setMap(null));
        photoMarkersRef.current = [];

        savedPhotos.forEach((photo, index) => {
            const latitude = photo.coordinates?.latitude;
            const longitude = photo.coordinates?.longitude;
            if (typeof latitude !== "number" || typeof longitude !== "number") return;

            photoMarkersRef.current.push(new window.google.maps.Marker({
                map,
                position: { lat: latitude, lng: longitude },
                title: photo.name || `Saved color ${index + 1}`,
                icon: circleSymbol(photo.color, 18),
                // Keep the location dot dark above the saved color circle.
                zIndex: 9,
            }));
        });
    }, [savedPhotos, mapReady]);

    return (
        <div className="google-map-screen">
            <div className="google-map-canvas" ref={containerRef} aria-label="Palette Hunt map" />
            {mapError && (
                <div className="google-map-error" role="alert">
                    Google Map could not load. Check the API key, Maps JavaScript API access, billing, and allowed website URLs.
                </div>
            )}
        </div>
    );
}
