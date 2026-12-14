
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [35.6812, 139.7671];

const userIcon = L.divIcon({
    className: "",
    html: `
    <div style="
      width:72px;
      height:72px;
      border-radius:50%;
      background:rgba(0,0,0,0.08);
      display:flex;
      align-items:center;
      justify-content:center;">
      <div style="
        width:18px;
        height:18px;
        border-radius:50%;
        background:#333;
        border:2px solid #fff;">
      </div>
    </div>
  `,
    iconSize: [72, 72],
    iconAnchor: [36, 36],
});

export default function MapTest({
    locateSignal = 0,
    savedPhotos = [],
}) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const positionRef = useRef(null);
    const photoMarkersRef = useRef([]);

    useEffect(() => {
        const map = L.map(containerRef.current, {
            center: DEFAULT_CENTER,
            zoom: 17,
            zoomControl: false,
            attributionControl: false,
        });

        L.tileLayer(
            "https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png",
            {
                subdomains: "abcd",
                maxZoom: 20,
            }
        ).addTo(map);

        L.control
            .attribution({ position: "topright", prefix: false })
            .addAttribution("© OpenStreetMap contributors © CARTO")
            .addTo(map);

        mapRef.current = map;

        let firstFix = true;

        const watchId = navigator.geolocation?.watchPosition(
            (pos) => {
                const latlng = [
                    pos.coords.latitude,
                    pos.coords.longitude,
                ];

                positionRef.current = latlng;

                if (!markerRef.current) {
                    markerRef.current = L.marker(latlng, {
                        icon: userIcon,
                        interactive: false,
                    }).addTo(map);
                } else {
                    markerRef.current.setLatLng(latlng);
                }

                if (firstFix) {
                    map.setView(latlng, 17);
                    firstFix = false;
                }
            },
            (err) => console.warn("Location error:", err.message),
            { enableHighAccuracy: true }
        );

        return () => {
            if (watchId !== undefined) {
                navigator.geolocation.clearWatch(watchId);
            }

            map.remove();
            mapRef.current = null;
            markerRef.current = null;
            photoMarkersRef.current = [];
        };
    }, []);

    // Return to current position
    useEffect(() => {
        if (locateSignal === 0) return;

        if (mapRef.current && positionRef.current) {
            mapRef.current.flyTo(positionRef.current, 17);
        }
    }, [locateSignal]);

    // Display saved photo colors on the map
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        photoMarkersRef.current.forEach((marker) => {
            map.removeLayer(marker);
        });

        photoMarkersRef.current = [];

        savedPhotos.forEach((photo) => {
            if (!photo.coordinates) return;

            const { latitude, longitude } = photo.coordinates;

            if (
                typeof latitude !== "number" ||
                typeof longitude !== "number"
            ) return;

            const icon = L.divIcon({
                className: "",
                html: `
          <div style="
            width:28px;
            height:28px;
            border-radius:50%;
            background:${photo.color};
            border:3px solid white;
            box-shadow:0 2px 6px rgba(0,0,0,.3);
          "></div>
        `,
                iconSize: [34, 34],
                iconAnchor: [17, 17],
            });

            const marker = L.marker(
                [latitude, longitude],
                { icon }
            ).addTo(map);

            photoMarkersRef.current.push(marker);
        });
    }, [savedPhotos]);

    return (
        <div
            ref={containerRef}
            style={{
                width: "100%",
                height: "100%",
                position: "relative",
                zIndex: 0,
            }}
        />
    );
}
